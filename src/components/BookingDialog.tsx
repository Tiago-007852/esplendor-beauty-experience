import { useEffect, useState } from "react";
import { SECTIONS, buildWhatsAppLink } from "./esplendor-data";
import emblem from "@/assets/brand/esplendor-emblema.png";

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
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (open) {
      setStep(1);
      setChosen(initial ? [initial] : []);
    }
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  if (!open) return null;
  const toggle = (n: string) =>
    setChosen((c) => (c.includes(n) ? c.filter((x) => x !== n) : [...c, n]));
  const field =
    "w-full border border-input bg-background/60 px-4 py-3 text-foreground outline-hidden focus:border-primary";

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
            <p className="text-xs uppercase tracking-[0.3em] text-primary">Passo {step} de 2</p>
            <h2 className="mt-2 font-display text-3xl">
              {step === 1 ? "Que secção deseja?" : "Os seus dados"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="text-2xl text-muted-foreground hover:text-primary"
          >
            ×
          </button>
        </div>

        {step === 1 ? (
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
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-primary">{chosen.join(" · ")}</p>
            <label className="block text-sm">
              Nome
              <input
                className={`${field} mt-1`}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm">
                Data
                <input
                  type="date"
                  className={`${field} mt-1`}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <label className="block text-sm">
                Hora
                <input
                  type="time"
                  className={`${field} mt-1`}
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </label>
            </div>
            <label className="block text-sm">
              Observações
              <textarea
                rows={2}
                className={`${field} mt-1`}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(1)}
                className="border border-border px-5 py-4 text-sm uppercase tracking-[0.2em] hover:border-primary"
              >
                Voltar
              </button>
              <a
                href={buildWhatsAppLink({ sections: chosen, name, date, time, note })}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold flex-1 bg-gold py-4 text-center text-sm font-medium uppercase tracking-[0.2em] text-primary-foreground"
              >
                Finalizar no WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
