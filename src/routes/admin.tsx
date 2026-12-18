import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  BellRing,
  CalendarDays,
  Check,
  Clock,
  LogOut,
  MessageCircle,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  adminLogin,
  adminLogout,
  deleteAppointment,
  getAdminSession,
  getAppointmentsStamp,
  listAppointments,
  markAppointmentsSeen,
  updateAppointmentStatus,
  type AdminAppointment,
} from "@/lib/admin.functions";
import { STATUS_LABEL, addDays, formatDateLong } from "@/lib/schedule";
import logo from "@/assets/brand/esplendor-logo.png";
import {
  disablePush,
  enablePush,
  getPushState,
  registerSW,
  syncPush,
  type PushState,
} from "@/lib/push-client";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel administrativo – Esplendor" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const session = useQuery({
    queryKey: ["admin-session"],
    queryFn: () => getAdminSession(),
    staleTime: Infinity,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      {session.isPending ? (
        <div className="flex min-h-screen items-center justify-center text-muted-foreground">
          A carregar…
        </div>
      ) : session.data?.email ? (
        <Dashboard email={session.data.email} />
      ) : (
        <Login />
      )}
    </div>
  );
}

function Login() {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const field =
    "mt-1 w-full border border-input bg-background/60 px-4 py-3 text-foreground outline-hidden focus:border-primary";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await adminLogin({ data: { email, password, remember } });
      if (res.ok) {
        localStorage.setItem("esp_admin_device", "1");
        await qc.invalidateQueries({ queryKey: ["admin-session"] });
      } else setError(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <form
        onSubmit={submit}
        className="gold-frame w-full max-w-sm border border-border bg-card p-8 shadow-[0_30px_80px_-20px_oklch(0.78_0.12_82/0.35)]"
      >
        <img src={logo} alt="Esplendor – Salão de Beleza" className="mx-auto h-20 w-auto" />
        <p className="mt-6 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-primary">
          <ShieldCheck className="h-4 w-4" /> Área reservada
        </p>
        <label className="mt-6 block text-sm">
          Email
          <input
            type="email"
            autoComplete="username"
            required
            className={field}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="mt-4 block text-sm">
          Palavra-passe
          <input
            type="password"
            autoComplete="current-password"
            required
            className={field}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 accent-[oklch(0.78_0.12_82)]"
          />
          Manter sessão neste dispositivo (30 dias)
        </label>
        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
        <button
          disabled={busy}
          className="btn-gold mt-6 w-full bg-gold py-4 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground disabled:opacity-50"
        >
          {busy ? "A entrar…" : "Entrar"}
        </button>
        <Link
          to="/"
          className="mt-5 block text-center text-xs text-muted-foreground hover:text-primary"
        >
          ← Voltar ao site
        </Link>
      </form>
    </div>
  );
}

type Filter = "ativas" | "hoje" | "pendente" | "confirmado" | "concluido" | "cancelado";

const isActive = (a: AdminAppointment) => a.status === "pendente" || a.status === "confirmado";

const MOVED_TO: Partial<Record<AdminAppointment["status"], string>> = {
  confirmado: "Visita confirmada.",
  concluido: "Visita concluída — movida para «Concluídas».",
  cancelado: "Visita cancelada — o horário ficou livre.",
  pendente: "Visita reativada.",
};

function beep() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18);
      o.stop(ctx.currentTime + i * 0.18 + 0.32);
    });
  } catch {
    /* sem som */
  }
}

function Dashboard({ email }: { email: string }) {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("ativas");
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const known = useRef<Set<string> | null>(null);

  const list = useQuery({
    queryKey: ["admin-appointments"],
    queryFn: () => listAppointments(),
    refetchInterval: 30000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    retry: (n, err) => !(err instanceof Error && err.message.includes("UNAUTHORIZED")) && n < 2,
  });

  useEffect(() => {
    if (list.error instanceof Error && list.error.message.includes("UNAUTHORIZED")) {
      void qc.invalidateQueries({ queryKey: ["admin-session"] });
    }
  }, [list.error, qc]);

  // Tempo real: verifica a cada 3 s se algo mudou e só então recarrega a lista.
  const stamp = useQuery({
    queryKey: ["admin-stamp"],
    queryFn: () => getAppointmentsStamp(),
    refetchInterval: 3000,
    // Com o separador escondido não consulta (poupa a base de dados); as notificações
    // do dispositivo e o regresso ao separador atualizam logo a lista.
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: false,
  });
  const lastStamp = useRef<string | null>(null);
  useEffect(() => {
    const s = stamp.data?.stamp;
    if (!s) return;
    if (lastStamp.current !== null && lastStamp.current !== s) {
      void qc.invalidateQueries({ queryKey: ["admin-appointments"] });
    }
    lastStamp.current = s;
  }, [stamp.data, qc]);

  // Notificações no dispositivo (mesmo com o painel fechado)
  const [push, setPush] = useState<PushState | null>(null);
  useEffect(() => {
    localStorage.setItem("esp_admin_device", "1");
    void registerSW()
      ?.then(() => syncPush())
      .then(() => getPushState())
      .then(setPush)
      .catch(() => getPushState().then(setPush));
    if (!("serviceWorker" in navigator)) return;
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "esplendor-booking")
        void qc.invalidateQueries({ queryKey: ["admin-appointments"] });
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => navigator.serviceWorker.removeEventListener("message", onMsg);
  }, [qc]);

  async function togglePush() {
    try {
      if (push === "on") {
        setPush(await disablePush());
        setToast("Notificações desligadas neste dispositivo.");
        return;
      }
      if (push === "ios-install") {
        setToast(
          "No iPhone: toque em Partilhar → «Adicionar ao ecrã principal», abra o painel a partir do ícone e ative aqui.",
        );
        return;
      }
      if (push === "unsupported") {
        setToast("Este navegador não suporta notificações. Experimente o Chrome, Edge ou Firefox.");
        return;
      }
      const s = await enablePush();
      setPush(s);
      setToast(
        s === "on"
          ? "Notificações ativas: este dispositivo avisa cada novo pedido, mesmo com o painel fechado."
          : s === "denied"
            ? "As notificações estão bloqueadas. Permita-as nas definições do navegador para este site."
            : "As notificações não foram ativadas.",
      );
    } catch {
      setToast("Não foi possível ativar as notificações neste dispositivo.");
    }
  }

  // Notificação de novos agendamentos
  useEffect(() => {
    const items = list.data?.appointments;
    if (!items) return;
    const ids = new Set(items.map((a) => a.id));
    if (known.current) {
      const fresh = items.filter((a) => !known.current!.has(a.id) && !a.seen);
      if (fresh.length) {
        const a = fresh[0]!;
        const text =
          fresh.length === 1
            ? `Nova visita: ${a.name} — ${formatDateLong(a.date)}, ${a.time}`
            : `${fresh.length} novas visitas agendadas`;
        setToast(text);
        beep();
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Esplendor – novo agendamento", { body: text, icon: "/favicon.ico" });
        }
      }
    }
    known.current = ids;
  }, [list.data]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 8000);
    return () => clearTimeout(t);
  }, [toast]);

  const today = list.data?.today ?? "";
  const items = useMemo(() => list.data?.appointments ?? [], [list.data]);
  const unseen = items.filter((a) => !a.seen);

  const shown = useMemo(() => {
    const term = search.trim().toLowerCase();
    const digits = term.replace(/\D/g, "");
    return items.filter((a) => {
      const inFilter =
        filter === "ativas"
          ? isActive(a)
          : filter === "hoje"
            ? a.date === today && isActive(a)
            : a.status === filter;
      if (!inFilter) return false;
      if (!term) return true;
      return (
        a.name.toLowerCase().includes(term) ||
        a.services.some((s) => s.toLowerCase().includes(term)) ||
        (a.email ?? "").toLowerCase().includes(term) ||
        (digits.length >= 3 && a.phone.replace(/\D/g, "").includes(digits))
      );
    });
  }, [items, filter, today, search]);

  const counts = useMemo(
    () => ({
      ativas: items.filter(isActive).length,
      hoje: items.filter((a) => a.date === today && isActive(a)).length,
      pendente: items.filter((a) => a.status === "pendente").length,
      confirmado: items.filter((a) => a.status === "confirmado").length,
      concluido: items.filter((a) => a.status === "concluido").length,
      cancelado: items.filter((a) => a.status === "cancelado").length,
    }),
    [items, today],
  );

  const groups = useMemo(() => {
    const m = new Map<string, AdminAppointment[]>();
    for (const a of shown) m.set(a.date, [...(m.get(a.date) ?? []), a]);
    return [...m.entries()];
  }, [shown]);

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-appointments"] });

  type ListData = Awaited<ReturnType<typeof listAppointments>>;
  const patchLocal = (fn: (list: AdminAppointment[]) => AdminAppointment[]) => {
    const prev = qc.getQueryData<ListData>(["admin-appointments"]);
    if (prev)
      qc.setQueryData<ListData>(["admin-appointments"], {
        ...prev,
        appointments: fn(prev.appointments),
      });
    return prev;
  };

  async function setStatus(a: AdminAppointment, status: AdminAppointment["status"]) {
    if (
      status === "cancelado" &&
      !confirm(`Cancelar a visita de ${a.name} (${a.time})? O horário fica livre.`)
    )
      return;
    setBusyId(a.id);
    await qc.cancelQueries({ queryKey: ["admin-appointments"] });
    // Atualiza já no ecrã: a visita sai da lista atual e vai para a secção certa.
    const prev = patchLocal((list) =>
      list.map((x) => (x.id === a.id ? { ...x, status, seen: true } : x)),
    );
    try {
      const res = await updateAppointmentStatus({ data: { id: a.id, status } });
      if (!res.ok) {
        if (prev) qc.setQueryData(["admin-appointments"], prev);
        setToast(res.message);
      } else {
        setToast(MOVED_TO[status] ?? null);
      }
    } catch {
      if (prev) qc.setQueryData(["admin-appointments"], prev);
      setToast("Não foi possível guardar. Verifique a ligação e tente de novo.");
    } finally {
      setBusyId(null);
      await refresh();
    }
  }
  async function remove(a: AdminAppointment) {
    if (!confirm(`Apagar a visita de ${a.name} (${a.time})?`)) return;
    setBusyId(a.id);
    await qc.cancelQueries({ queryKey: ["admin-appointments"] });
    const prev = patchLocal((list) => list.filter((x) => x.id !== a.id));
    try {
      await deleteAppointment({ data: { id: a.id } });
      setToast("Visita apagada.");
    } catch {
      if (prev) qc.setQueryData(["admin-appointments"], prev);
      setToast("Não foi possível apagar. Tente de novo.");
    } finally {
      setBusyId(null);
      await refresh();
    }
  }
  async function markAllSeen() {
    await markAppointmentsSeen({ data: { ids: unseen.map((a) => a.id) } });
    await refresh();
  }
  async function logout() {
    try {
      await disablePush();
    } catch {
      /* continua */
    }
    await adminLogout();
    localStorage.removeItem("esp_admin_device");
    await qc.invalidateQueries({ queryKey: ["admin-session"] });
  }

  const dayLabel = (d: string) =>
    d === today ? "Hoje" : d === addDays(today, 1) ? "Amanhã" : formatDateLong(d);

  const stats: { label: string; value: number; filter?: Filter }[] = [
    { label: "Próximas visitas", value: counts.ativas, filter: "ativas" },
    { label: "Hoje", value: counts.hoje, filter: "hoje" },
    { label: "Por confirmar", value: counts.pendente, filter: "pendente" },
    { label: "Concluídas", value: counts.concluido, filter: "concluido" },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo} alt="Esplendor" className="h-10 w-auto" />
            <span className="hidden text-xs uppercase tracking-[0.3em] text-primary sm:inline">
              Painel
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={markAllSeen}
              disabled={!unseen.length}
              className="relative flex h-10 w-10 items-center justify-center border border-border hover:border-primary disabled:opacity-60"
              aria-label={`${unseen.length} novos agendamentos — marcar como vistos`}
              title="Marcar todos como vistos"
            >
              <Bell className="h-4 w-4" />
              {unseen.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-medium text-primary-foreground">
                  {unseen.length}
                </span>
              )}
            </button>
            {push && (
              <button
                onClick={togglePush}
                className={`flex h-10 items-center gap-2 border px-3 text-xs uppercase tracking-[0.15em] hover:border-primary ${push === "on" ? "border-primary/70 text-primary" : "border-border"}`}
                aria-label={push === "on" ? "Desligar notificações" : "Ativar notificações"}
                title={
                  push === "on"
                    ? "Notificações ativas neste dispositivo — clique para desligar"
                    : "Receber aviso de novos pedidos neste dispositivo"
                }
              >
                {push === "on" ? <BellRing className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                <span className="hidden md:inline">
                  {push === "on" ? "Alertas ativos" : "Ativar alertas"}
                </span>
              </button>
            )}
            <button
              onClick={() => refresh()}
              className="flex h-10 w-10 items-center justify-center border border-border hover:border-primary"
              aria-label="Atualizar"
            >
              <RefreshCw className={`h-4 w-4 ${list.isFetching ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={logout}
              aria-label="Sair"
              className="flex h-10 items-center gap-2 border border-border px-3 text-xs uppercase tracking-[0.2em] hover:border-primary"
            >
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <h1 className="font-display text-4xl text-gold">Agendamentos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {email} · em tempo real. Visitas de dias passados são apagadas sozinhas.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((s) => (
            <button
              key={s.label}
              onClick={() => s.filter && setFilter(s.filter)}
              className={`border bg-card p-4 text-left transition hover:border-primary/60 ${filter === s.filter ? "border-primary/70" : "border-border"}`}
            >
              <p className="font-display text-3xl text-gold">{s.value}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {s.label}
              </p>
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["ativas", "Ativas"],
                ["hoje", "Hoje"],
                ["pendente", "Por confirmar"],
                ["confirmado", "Confirmadas"],
                ["concluido", "Concluídas"],
                ["cancelado", "Canceladas"],
              ] as [Filter, string][]
            ).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                aria-pressed={filter === k}
                className={`flex items-center gap-2 border px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${filter === k ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/60"}`}
              >
                {l}
                <span className="font-sans text-[10px] tracking-normal text-muted-foreground">
                  {counts[k]}
                </span>
              </button>
            ))}
          </div>
          <label className="relative block lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Procurar nome, telefone…"
              aria-label="Procurar agendamentos"
              className="w-full border border-border bg-background/60 py-2 pl-9 pr-3 text-sm outline-hidden focus:border-primary"
            />
          </label>
        </div>

        {list.isPending ? (
          <div className="mt-8 space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 animate-pulse border border-border bg-card" />
            ))}
          </div>
        ) : list.isError && !list.data ? (
          <div className="mt-8 border border-destructive/50 p-6 text-sm">
            Não foi possível carregar os agendamentos.{" "}
            <button onClick={() => refresh()} className="text-primary underline">
              Tentar de novo
            </button>
          </div>
        ) : groups.length === 0 ? (
          <div className="mt-8 border border-dashed border-border p-10 text-center text-muted-foreground">
            <CalendarDays className="mx-auto mb-3 h-8 w-8 text-primary" />
            {search.trim()
              ? "Nenhuma visita corresponde à pesquisa."
              : filter === "ativas"
                ? "Não há visitas por atender. Os novos pedidos do site aparecem aqui."
                : filter === "concluido"
                  ? "Ainda não há visitas concluídas. Ao marcar uma visita como concluída, ela passa para aqui."
                  : "Nenhuma visita neste filtro."}
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {groups.map(([d, list]) => (
              <section key={d}>
                <h2 className="mb-3 flex items-baseline gap-3 font-display text-2xl first-letter:uppercase">
                  <span className="first-letter:uppercase">{dayLabel(d)}</span>
                  {d === today || d === addDays(today, 1) ? (
                    <span className="text-sm text-muted-foreground">{formatDateLong(d)}</span>
                  ) : null}
                  <span className="text-sm text-muted-foreground">· {list.length}</span>
                </h2>
                <div className="space-y-3">
                  {list.map((a) => (
                    <Card
                      key={a.id}
                      a={a}
                      busy={busyId === a.id}
                      onStatus={setStatus}
                      onDelete={remove}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 border border-primary bg-card px-5 py-4 text-sm shadow-[0_20px_60px_-10px_oklch(0.78_0.12_82/0.5)] animate-in fade-in slide-in-from-bottom-4"
        >
          <Bell className="h-4 w-4 shrink-0 text-primary" />
          {toast}
          <button
            onClick={() => setToast(null)}
            aria-label="Fechar"
            className="text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}

const STATUS_STYLE: Record<string, string> = {
  pendente: "border-amber-400/60 text-amber-300",
  confirmado: "border-emerald-400/60 text-emerald-300",
  concluido: "border-sky-400/60 text-sky-300",
  cancelado: "border-border text-muted-foreground line-through",
};

function Card({
  a,
  busy,
  onStatus,
  onDelete,
}: {
  a: AdminAppointment;
  busy: boolean;
  onStatus: (a: AdminAppointment, s: AdminAppointment["status"]) => void;
  onDelete: (a: AdminAppointment) => void;
}) {
  const wa = a.phone.replace(/\D/g, "");
  const waNumber = wa.length === 9 ? `244${wa}` : wa;
  return (
    <article
      className={`relative border bg-card p-5 transition ${!a.seen ? "border-primary shadow-[0_0_0_1px_oklch(0.78_0.12_82/0.4)]" : "border-border"} ${a.status === "cancelado" ? "opacity-60" : ""} ${busy ? "pointer-events-none opacity-60" : ""}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex w-20 shrink-0 items-center gap-2 font-display text-3xl text-gold">
          <Clock className="h-4 w-4 text-primary" />
          {a.time}
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 font-display text-xl">
            {a.name}
            {!a.seen && (
              <span className="bg-gold px-2 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-primary-foreground">
                Nova
              </span>
            )}
          </p>
          <p className="mt-1 text-sm text-primary">{a.services.join(" · ")}</p>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            <a
              href={`tel:${a.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-1.5 hover:text-primary"
            >
              <Phone className="h-3.5 w-3.5" /> {a.phone}
            </a>
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-primary"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
            {a.email && (
              <a href={`mailto:${a.email}`} className="hover:text-primary">
                {a.email}
              </a>
            )}
          </div>
          {a.notes && <p className="mt-3 border-l-2 border-primary/50 pl-3 text-sm">{a.notes}</p>}
          <p className="mt-3 text-xs text-muted-foreground">
            Pedido feito a {a.createdAt.split("T")[0]!.split("-").reverse().join("/")} às{" "}
            {a.createdAt.split("T")[1] ?? ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <span
            className={`border px-2.5 py-1 text-[11px] uppercase tracking-[0.15em] ${STATUS_STYLE[a.status]}`}
          >
            {STATUS_LABEL[a.status]}
          </span>
          <div className="flex gap-1.5">
            {a.status !== "confirmado" && a.status !== "concluido" && (
              <button
                onClick={() => onStatus(a, "confirmado")}
                className="flex h-9 items-center gap-1 border border-border px-2.5 text-xs hover:border-emerald-400"
                title="Confirmar"
              >
                <Check className="h-3.5 w-3.5" /> Confirmar
              </button>
            )}
            {(a.status === "confirmado" || a.status === "pendente") && (
              <button
                onClick={() => onStatus(a, "concluido")}
                className="flex h-9 items-center gap-1 border border-border px-2.5 text-xs hover:border-sky-400"
                title="Marcar como concluída"
              >
                <Check className="h-3.5 w-3.5" /> Concluída
              </button>
            )}
            {a.status === "concluido" ? (
              <button
                onClick={() => onStatus(a, "confirmado")}
                className="flex h-9 items-center gap-1 border border-border px-2.5 text-xs hover:border-primary"
                title="Voltar a pôr nas visitas ativas"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reabrir
              </button>
            ) : a.status !== "cancelado" ? (
              <button
                onClick={() => onStatus(a, "cancelado")}
                className="flex h-9 items-center gap-1 border border-border px-2.5 text-xs hover:border-destructive"
                title="Cancelar e libertar o horário"
              >
                <X className="h-3.5 w-3.5" /> Cancelar
              </button>
            ) : (
              <button
                onClick={() => onStatus(a, "pendente")}
                className="flex h-9 items-center gap-1 border border-border px-2.5 text-xs hover:border-primary"
              >
                Reativar
              </button>
            )}
            <button
              onClick={() => onDelete(a)}
              className="flex h-9 w-9 items-center justify-center border border-border hover:border-destructive"
              aria-label="Apagar"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
