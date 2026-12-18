import { useEffect, useState } from "react";
import { SECTIONS, WHATSAPP } from "./esplendor-data";
import { createAppointment, getAvailability } from "@/lib/booking.functions";
import { MAX_DAYS_AHEAD, addDays, formatDateLong, isClosed, nowInSalon } from "@/lib/schedule";
import emblem from "@/assets/brand/esplendor-emblema.png";

type Slot = { time: string; available: boolean };
type Suggestion = { date: string; time: string };

function nextOpenDays(from: string, n: number): string[] {
  const out: string[] = [];
  for (let i = 0; out.length < n && i < 30; i++) {
    const d = addDays(from, i);
    if (!isClosed(d)) out.push(d);
  }
  return out;
}

const shortDay = (d: string) =>
  new Intl.DateTimeFormat("pt-PT", { weekday: "short", day: "numeric", timeZone: "UTC" })
    .format(new Date(`${d}T12:00:00Z`))
    .replace(".", "");

export function BookingDialog({
  open,
  initial,
  onClose,
}: {
  open: boolean;
  initial: string | null;
  onClose: () => void;
}) {
  const [step, setStep] = useState(1);
  const [chosen, setChosen] = useState<string[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [closed, setClosed] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [done, setDone] = useState<{ date: string; time: string } | null>(null);

  const today = nowInSalon().date;
  const quickDays = nextOpenDays(today, 7);

  useEffect(() => {
    if (open) {
      setStep(1);
      setChosen(initial ? [initial] : []);
      setDate("");
      setTime("");
      setSlots(null);
      setError(null);
      setNotice(null);
      setSuggestions([]);
      setDone(null);
    }
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  async function loadSlots(d: string, keepTime?: string) {
    setLoadingSlots(true);
    setError(null);
    try {
      const res = await getAvailability({ data: { date: d } });
      setClosed(res.closed);
      setSlots(res.slots);
      const want = keepTime ?? time;
      const ok = res.slots.find((s) => s.time === want && s.available);
      if (!ok) {
        // Recomenda automaticamente o primeiro horário livre do dia
        const first = res.slots.find((s) => s.available);
        setTime(keepTime && first ? first.time : "");
      } else setTime(want);
    } catch {
      setError("Não foi possível ver os horários. Verifique a ligação e tente de novo.");
      setSlots(null);
    } finally {
      setLoadingSlots(false);
    }
  }

  function pickDate(d: string) {
    if (!d) return;
    setDate(d);
    setNotice(null);
    setSuggestions([]);
    void loadSlots(d);
  }

  function applySuggestion(s: Suggestion) {
    setDate(s.date);
    setTime(s.time);
    setNotice(null);
    setSuggestions([]);
    void loadSlots(s.date, s.time);
  }

  async function submit() {
    setSending(true);
    setError(null);
    try {
      const res = await createAppointment({
        data: { name, phone, email, services: chosen, date, time, notes: note },
      });
      if (res.ok) {
        setDone({ date: res.date, time: res.time });
        setStep(4);
      } else {
        const s = res.suggestions[0];
        if (s) {
          applySuggestion(s);
          setNotice(
            `${res.message} Escolhemos para si o horário livre mais próximo: ${formatDateLong(s.date)}, às ${s.time}.`,
          );
          setSuggestions(res.suggestions);
        } else {
          setNotice(`${res.message} Escolha outro dia, por favor.`);
        }
        setStep(2);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      setError(
        msg && msg.length < 140
          ? msg
          : "Não foi possível enviar o pedido. Tente novamente dentro de instantes.",
      );
    } finally {
      setSending(false);
    }
  }

  if (!open) return null;
  const toggle = (n: string) =>
    setChosen((c) => (c.includes(n) ? c.filter((x) => x !== n) : [...c, n]));
  const field =
    "w-full border border-input bg-background/60 px-4 py-3 text-foreground outline-hidden focus:border-primary";
  const titles = [
    "Que secção deseja?",
    "Escolha o dia e a hora",
    "Os seus dados",
    "Pedido recebido",
  ];
  const phoneOk = /^[+\d\s()-]{6,30}$/.test(phone.trim());
  const emailOk = !email.trim() || /^\S+@\S+\.\S+$/.test(email.trim());
  const canSend = name.trim().length >= 2 && phoneOk && emailOk && !sending;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/85 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Agendar visita"
        className="gold-frame max-h-[92vh] w-full max-w-xl overflow-y-auto border border-border bg-card p-6 shadow-[0_30px_80px_-20px_oklch(0.78_0.12_82/0.35)] animate-in fade-in slide-in-from-bottom-6 duration-500 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <img src={emblem} alt="" className="mb-3 h-10 w-auto" />
            {step < 4 && (
              <p className="text-xs uppercase tracking-[0.3em] text-primary">Passo {step} de 3</p>
            )}
            <h2 className="mt-2 font-display text-3xl">{titles[step - 1]}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="text-2xl text-muted-foreground hover:text-primary"
          >
            ×
          </button>
        </div>

        {step === 1 && (
          <>
            <p className="mb-4 text-sm text-muted-foreground">Pode escolher mais do que uma.</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SECTIONS.map((s) => {
                const on = chosen.includes(s.name);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggle(s.name)}
                    aria-pressed={on}
                    className={`border px-4 py-3 text-left transition ${on ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/60"}`}
                  >
                    <span className="font-display text-lg">{s.name}</span>
                  </button>
                );
              })}
            </div>
            <button
              disabled={!chosen.length}
              onClick={() => setStep(2)}
              className="btn-gold mt-6 w-full bg-gold py-4 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground disabled:opacity-40"
            >
              Continuar
            </button>
          </>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <p className="text-sm text-primary">{chosen.join(" · ")}</p>
            {notice && (
              <div className="border border-primary/50 bg-primary/10 p-4 text-sm" role="status">
                {notice}
                {suggestions.length > 1 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <button
                        key={`${s.date}${s.time}`}
                        onClick={() => applySuggestion(s)}
                        className="border border-primary/60 px-3 py-1.5 text-xs hover:bg-primary/20"
                      >
                        {shortDay(s.date)} · {s.time}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div>
              <p className="mb-2 text-sm">Dia</p>
              <div className="flex flex-wrap gap-2">
                {quickDays.map((d) => (
                  <button
                    key={d}
                    onClick={() => pickDate(d)}
                    aria-pressed={date === d}
                    className={`border px-3 py-2 text-sm capitalize transition ${date === d ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/60"}`}
                  >
                    {d === today ? "Hoje" : shortDay(d)}
                  </button>
                ))}
              </div>
              <label className="mt-3 block text-xs text-muted-foreground">
                Ou escolha outra data
                <input
                  type="date"
                  min={today}
                  max={addDays(today, MAX_DAYS_AHEAD)}
                  className={`${field} mt-1`}
                  value={date}
                  onChange={(e) => pickDate(e.target.value)}
                />
              </label>
            </div>

            {date && (
              <div>
                <p className="mb-2 text-sm first-letter:uppercase">{formatDateLong(date)}</p>
                {loadingSlots ? (
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="h-11 animate-pulse bg-muted/40" />
                    ))}
                  </div>
                ) : closed ? (
                  <p className="text-sm text-muted-foreground">
                    Não recebemos visitas neste dia. Escolha outro, por favor.
                  </p>
                ) : slots && slots.every((s) => !s.available) ? (
                  <p className="text-sm text-muted-foreground">
                    Este dia já está completo. Escolha outro dia, por favor.
                  </p>
                ) : slots ? (
                  <div className="grid grid-cols-4 gap-2">
                    {slots.map((s) => (
                      <button
                        key={s.time}
                        disabled={!s.available}
                        onClick={() => setTime(s.time)}
                        aria-pressed={time === s.time}
                        title={s.available ? undefined : "Ocupado"}
                        className={`h-11 border text-sm transition disabled:cursor-not-allowed disabled:border-border/40 disabled:text-muted-foreground/40 disabled:line-through ${time === s.time ? "border-primary bg-gold text-primary-foreground" : "border-border hover:border-primary/60"}`}
                      >
                        {s.time}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(1)}
                className="border border-border px-5 py-4 text-sm uppercase tracking-[0.2em] hover:border-primary"
              >
                Voltar
              </button>
              <button
                disabled={!date || !time || loadingSlots}
                onClick={() => setStep(3)}
                className="btn-gold flex-1 bg-gold py-4 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground disabled:opacity-40"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (canSend) void submit();
            }}
          >
            <p className="text-sm text-primary first-letter:uppercase">
              {formatDateLong(date)} · {time} — {chosen.join(" · ")}
            </p>
            <label className="block text-sm">
              Nome
              <input
                required
                autoComplete="name"
                className={`${field} mt-1`}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                Telefone / WhatsApp
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="9XX XXX XXX"
                  className={`${field} mt-1`}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
              <label className="block text-sm">
                Email <span className="text-muted-foreground">(opcional)</span>
                <input
                  type="email"
                  autoComplete="email"
                  className={`${field} mt-1`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            </div>
            <label className="block text-sm">
              Observações <span className="text-muted-foreground">(opcional)</span>
              <textarea
                rows={2}
                maxLength={1000}
                className={`${field} mt-1`}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="border border-border px-5 py-4 text-sm uppercase tracking-[0.2em] hover:border-primary"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={!canSend}
                className="btn-gold flex-1 bg-gold py-4 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground disabled:opacity-40"
              >
                {sending ? "A enviar…" : "Confirmar agendamento"}
              </button>
            </div>
          </form>
        )}

        {step === 4 && done && (
          <div className="space-y-5 text-center">
            <p className="font-display text-2xl text-gold first-letter:uppercase">
              {formatDateLong(done.date)} · {done.time}
            </p>
            <p className="text-muted-foreground">
              Obrigado, {name.trim().split(" ")[0]}! O seu pedido de visita foi registado. A equipa
              Esplendor vai confirmar consigo pelo telefone {phone.trim()}.
            </p>
            <p className="text-sm text-muted-foreground">
              Alguma dúvida?{" "}
              <a
                href={`https://wa.me/${WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline-offset-4 hover:underline"
              >
                Fale connosco no WhatsApp
              </a>
              .
            </p>
            <button
              onClick={onClose}
              className="btn-gold w-full bg-gold py-4 text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground"
            >
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
