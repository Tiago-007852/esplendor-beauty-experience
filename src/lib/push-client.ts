import { getPushPublicKey, removePushSubscription, savePushSubscription } from "./admin.functions";

export type PushState = "unsupported" | "ios-install" | "denied" | "off" | "on";

export function pushSupported() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

function isIosBrowserTab() {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  return ios && !standalone;
}

function keyToBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export async function registerSW() {
  if (!("serviceWorker" in navigator)) return null;
  return navigator.serviceWorker.register("/sw.js", { scope: "/" });
}

export async function getPushState(): Promise<PushState> {
  if (!pushSupported()) return isIosBrowserTab() ? "ios-install" : "unsupported";
  if (Notification.permission === "denied") return "denied";
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  return sub && Notification.permission === "granted" ? "on" : "off";
}

async function sendToServer(sub: PushSubscription) {
  const json = sub.toJSON();
  await savePushSubscription({
    data: {
      endpoint: sub.endpoint,
      p256dh: json.keys?.["p256dh"],
      auth: json.keys?.["auth"],
      userAgent: navigator.userAgent.slice(0, 300),
    },
  });
}

let pending: Promise<PushState> | null = null;

/** Pede permissão (se preciso) e liga as notificações neste dispositivo. */
export function enablePush(): Promise<PushState> {
  // Evita duas subscrições em paralelo (cada uma criaria um endereço diferente).
  if (!pending) pending = doEnable().finally(() => (pending = null));
  return pending;
}

async function doEnable(): Promise<PushState> {
  if (!pushSupported()) return getPushState();
  const perm =
    Notification.permission === "default"
      ? await Notification.requestPermission()
      : Notification.permission;
  if (perm !== "granted") return perm === "denied" ? "denied" : "off";
  const reg = (await registerSW())!;
  await navigator.serviceWorker.ready;
  const { publicKey } = await getPushPublicKey();
  let sub = await reg.pushManager.getSubscription();
  // Se a subscrição for de outra chave, recria-a.
  const current = sub?.options.applicationServerKey;
  if (sub && current) {
    const a = new Uint8Array(current);
    const b = keyToBytes(publicKey);
    if (a.length !== b.length || a.some((x, i) => x !== b[i])) {
      await sub.unsubscribe();
      sub = null;
    }
  }
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyToBytes(publicKey),
    });
  }
  await sendToServer(sub);
  return "on";
}

/** Mantém a subscrição sincronizada quando a permissão já foi dada antes. */
export async function syncPush() {
  if (!pushSupported() || Notification.permission !== "granted") return getPushState();
  try {
    return await enablePush();
  } catch {
    return getPushState();
  }
}

export async function disablePush(): Promise<PushState> {
  if (pending) await pending.catch(() => null);
  const reg = await navigator.serviceWorker?.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  if (sub) {
    try {
      await removePushSubscription({ data: { endpoint: sub.endpoint } });
    } catch {
      /* a sessão pode já ter terminado */
    }
    await sub.unsubscribe();
  }
  return getPushState();
}
