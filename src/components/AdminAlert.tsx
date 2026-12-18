import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { getAdminAlert } from "@/lib/admin.functions";

const DISMISS_KEY = "esp_admin_alert_dismissed";

/**
 * Aviso discreto no site para quem já tem sessão admin neste dispositivo:
 * "Tem N pedidos pendentes". Visitantes normais não veem nada.
 */
export function AdminAlert() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const onAdmin = pathname.startsWith("/admin");
  const qc = useQueryClient();
  const [dismissed, setDismissed] = useState<string | null>(null);
  // Só dispositivos onde o admin já entrou fazem a verificação (visitantes não).
  const [knownDevice, setKnownDevice] = useState(false);

  useEffect(() => {
    setDismissed(sessionStorage.getItem(DISMISS_KEY));
    setKnownDevice(localStorage.getItem("esp_admin_device") === "1");
    if (!("serviceWorker" in navigator)) return;
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "esplendor-booking")
        void qc.invalidateQueries({ queryKey: ["admin-alert"] });
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => navigator.serviceWorker.removeEventListener("message", onMsg);
  }, [qc]);

  const alert = useQuery({
    queryKey: ["admin-alert"],
    queryFn: () => getAdminAlert(),
    enabled: knownDevice && !onAdmin,
    refetchInterval: 20000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  useEffect(() => {
    if (alert.data && !alert.data.admin) {
      localStorage.removeItem("esp_admin_device");
      setKnownDevice(false);
    }
  }, [alert.data]);

  const d = alert.data;
  if (onAdmin || !d || !d.admin || d.pending < 1) return null;
  const key = `${d.pending}:${d.latest?.name ?? ""}:${d.latest?.date ?? ""}:${d.latest?.time ?? ""}`;
  if (dismissed === key) return null;

  return (
    <div
      role="status"
      className="fixed bottom-5 left-5 z-[60] flex max-w-[calc(100vw-2.5rem)] items-center gap-3 border border-primary bg-card/95 px-4 py-3 text-sm shadow-[0_20px_60px_-10px_oklch(0.78_0.12_82/0.5)] backdrop-blur-md animate-in fade-in slide-in-from-bottom-4"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center border border-primary/60 text-primary">
        <Bell className="h-4 w-4" />
        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-medium text-primary-foreground">
          {d.pending}
        </span>
      </span>
      <Link to="/admin" className="min-w-0 hover:text-primary">
        <span className="block font-medium">
          {d.pending === 1 ? "Tem 1 pedido pendente" : `Tem ${d.pending} pedidos pendentes`}
        </span>
        {d.latest && (
          <span className="block truncate text-xs text-muted-foreground">
            Último: {d.latest.name} · {d.latest.date.split("-").reverse().join("/")} às{" "}
            {d.latest.time} — abrir painel
          </span>
        )}
      </Link>
      <button
        onClick={() => {
          sessionStorage.setItem(DISMISS_KEY, key);
          setDismissed(key);
        }}
        aria-label="Fechar aviso"
        className="text-muted-foreground hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
