import { createHash } from "node:crypto";
import { nowInSalon } from "./schedule";
import { q } from "./db.server";

export const ADMIN_COOKIE = "esp_admin";

export const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function adminFromToken(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  const rows = await q<{ email: string }>(
    `SELECT email FROM admin_sessions WHERE token_hash = $1 AND expires_at > now()`,
    [tokenHash(token)],
  );
  return rows[0]?.email ?? null;
}

export type AdminAlert =
  | { admin: false }
  | {
      admin: true;
      pending: number;
      unseen: number;
      latest: { name: string; date: string; time: string } | null;
    };

/** Resumo para avisos fora do painel (só com sessão admin válida). */
export async function alertSummary(): Promise<AdminAlert> {
  const today = nowInSalon().date;
  const counts = await q<{ pending: number; unseen: number }>(
    `SELECT count(*) FILTER (WHERE status = 'pendente')::int AS pending,
            count(*) FILTER (WHERE seen_at IS NULL AND status <> 'cancelado')::int AS unseen
     FROM appointments WHERE appointment_date >= $1::date`,
    [today],
  );
  const latest = await q<{ name: string; date: string; time: string }>(
    `SELECT client_name AS name, to_char(appointment_date, 'YYYY-MM-DD') AS date,
            to_char(start_time, 'HH24:MI') AS time
     FROM appointments
     WHERE appointment_date >= $1::date AND status = 'pendente'
     ORDER BY created_at DESC LIMIT 1`,
    [today],
  );
  return {
    admin: true,
    pending: counts[0]?.pending ?? 0,
    unseen: counts[0]?.unseen ?? 0,
    latest: latest[0] ?? null,
  };
}
