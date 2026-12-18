/**
 * Web Push (notificações no dispositivo) sem bibliotecas externas: usa só Web Crypto,
 * por isso funciona em qualquer runtime. As notificações vão sem conteúdo (sem dados do
 * cliente); o service worker pede o resumo ao servidor com o cookie da sessão admin.
 * As chaves VAPID são geradas automaticamente e guardadas na base de dados.
 */
import { q } from "./db.server";

const enc = new TextEncoder();

function b64url(bytes: Uint8Array | ArrayBuffer | string): string {
  const u8 =
    typeof bytes === "string"
      ? enc.encode(bytes)
      : bytes instanceof Uint8Array
        ? bytes
        : new Uint8Array(bytes);
  let s = "";
  for (const b of u8) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

type Vapid = { publicKey: string; privateJwk: JsonWebKey };
let vapidCache: Promise<Vapid> | null = null;

async function loadVapid(): Promise<Vapid> {
  const read = async () =>
    (await q<{ value: string }>(`SELECT value FROM app_settings WHERE key = 'vapid'`))[0]?.value;
  let raw = await read();
  if (!raw) {
    const kp = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
      "sign",
      "verify",
    ])) as CryptoKeyPair;
    const privateJwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
    const publicKey = b64url(await crypto.subtle.exportKey("raw", kp.publicKey));
    await q(
      `INSERT INTO app_settings (key, value) VALUES ('vapid', $1) ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify({ publicKey, privateJwk })],
    );
    raw = await read();
  }
  return JSON.parse(raw!) as Vapid;
}

export function getVapid() {
  if (!vapidCache)
    vapidCache = loadVapid().catch((e) => {
      vapidCache = null;
      throw e;
    });
  return vapidCache;
}

async function vapidAuth(endpoint: string): Promise<string> {
  const { publicKey, privateJwk } = await getVapid();
  const key = await crypto.subtle.importKey(
    "jwk",
    privateJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const header = b64url(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const payload = b64url(
    JSON.stringify({
      aud: new URL(endpoint).origin,
      exp: Math.floor(Date.now() / 1000) + 12 * 3600,
      sub: "mailto:esplendorslb@gmail.com",
    }),
  );
  const sig = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    enc.encode(`${header}.${payload}`),
  );
  return `vapid t=${header}.${payload}.${b64url(sig)}, k=${publicKey}`;
}

export async function sendPush(endpoint: string): Promise<number> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: await vapidAuth(endpoint),
      TTL: "86400",
      Urgency: "high",
      "Content-Length": "0",
    },
  });
  return res.status;
}

/** Avisa todos os dispositivos do admin. Nunca lança erro: o agendamento já foi guardado. */
export async function notifyAdminDevices(): Promise<void> {
  try {
    const subs = await q<{ endpoint: string }>(`SELECT endpoint FROM push_subscriptions`);
    if (!subs.length) return;
    const timeout = new Promise<void>((r) => setTimeout(r, 4000));
    const work = Promise.allSettled(
      subs.map(async ({ endpoint }) => {
        const status = await sendPush(endpoint);
        if (status === 404 || status === 410) {
          await q(`DELETE FROM push_subscriptions WHERE endpoint = $1`, [endpoint]);
        } else if (status >= 200 && status < 300) {
          await q(`UPDATE push_subscriptions SET last_success_at = now() WHERE endpoint = $1`, [
            endpoint,
          ]);
        } else {
          console.warn("push falhou", status);
        }
      }),
    );
    await Promise.race([work, timeout]);
  } catch (e) {
    console.error("notifyAdminDevices", e);
  }
}
