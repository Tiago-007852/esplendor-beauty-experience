// Regras de agenda partilhadas entre o site e o servidor.
// Ajuste aqui o horário do salão.
export const TIMEZONE = "Africa/Luanda";
export const OPEN_HOUR = 8; // primeira visita às 08:00
export const LAST_HOUR = 18; // última visita às 18:00
export const CLOSED_WEEKDAYS = [0]; // 0 = domingo
export const MAX_DAYS_AHEAD = 90;

export const SLOTS: string[] = Array.from(
  { length: LAST_HOUR - OPEN_HOUR + 1 },
  (_, i) => `${String(OPEN_HOUR + i).padStart(2, "0")}:00`,
);

export const STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente",
  confirmado: "Confirmada",
  concluido: "Concluída",
  cancelado: "Cancelada",
};

/** Data e hora atuais em Luanda: { date: "YYYY-MM-DD", minutes: minutos desde 00:00 } */
export function nowInSalon(d = new Date()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return {
    date: `${g("year")}-${g("month")}-${g("day")}`,
    minutes: Number(g("hour")) * 60 + Number(g("minute")),
  };
}

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function weekday(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

export function isClosed(date: string): boolean {
  return CLOSED_WEEKDAYS.includes(weekday(date));
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

export function formatDateLong(date: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}
