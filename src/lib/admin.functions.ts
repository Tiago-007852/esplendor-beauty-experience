import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, getCookie, getRequestIP, setCookie } from "@tanstack/react-start/server";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { nowInSalon } from "./schedule";
import { cleanupExpired, q } from "./db.server";

const COOKIE = "esp_admin";
const SESSION_HOURS = 12;
const MAX_FAILS = 5;

const sha256 = (s: string) => createHash("sha256").update(s).digest();

function safeEqual(a: string, b: string) {
  return timingSafeEqual(sha256(a), sha256(b));
}

function adminConfig() {
  const email = (process.env["ADMIN_EMAIL"] || "esplendorslb@gmail.com").trim().toLowerCase();
  const password = process.env["ADMIN_PASSWORD"] || "";
  if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD não está configurada (mínimo 12 caracteres).");
  }
  return { email, password };
}

async function currentAdmin(): Promise<string | null> {
  const token = getCookie(COOKIE);
  if (!token) return null;
  const rows = await q<{ email: string }>(
    `SELECT email FROM admin_sessions WHERE token_hash = $1 AND expires_at > now()`,
    [sha256(token).toString("hex")],
  );
  return rows[0]?.email ?? null;
}

async function requireAdmin() {
  const email = await currentAdmin();
  if (!email) throw new Error("UNAUTHORIZED");
  return email;
}

export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  return { email: await currentAdmin() };
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.string().trim().max(160), password: z.string().max(200) }))
  .handler(async ({ data }) => {
    const cfg = adminConfig();
    const ip = getRequestIP({ xForwardedFor: true }) || "desconhecido";
    const fails = await q<{ n: number }>(
      `SELECT count(*)::int AS n FROM login_attempts WHERE ip = $1 AND attempted_at > now() - interval '15 minutes'`,
      [ip],
    );
    if ((fails[0]?.n ?? 0) >= MAX_FAILS) {
      return { ok: false as const, message: "Demasiadas tentativas. Aguarde 15 minutos." };
    }
    const okEmail = safeEqual(data.email.toLowerCase(), cfg.email);
    const okPass = safeEqual(data.password, cfg.password);
    if (!okEmail || !okPass) {
      await q(`INSERT INTO login_attempts (ip) VALUES ($1)`, [ip]);
      return { ok: false as const, message: "Email ou palavra-passe incorretos." };
    }
    await q(`DELETE FROM login_attempts WHERE ip = $1`, [ip]);
    const token = randomBytes(32).toString("base64url");
    await q(
      `INSERT INTO admin_sessions (token_hash, email, expires_at)
       VALUES ($1, $2, now() + ($3 || ' hours')::interval)`,
      [sha256(token).toString("hex"), cfg.email, String(SESSION_HOURS)],
    );
    setCookie(COOKIE, token, {
      httpOnly: true,
      secure: process.env["NODE_ENV"] === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_HOURS * 3600,
    });
    return { ok: true as const };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const token = getCookie(COOKIE);
  if (token)
    await q(`DELETE FROM admin_sessions WHERE token_hash = $1`, [sha256(token).toString("hex")]);
  deleteCookie(COOKIE, { path: "/" });
  return { ok: true };
});

export type AdminAppointment = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  services: string[];
  date: string;
  time: string;
  notes: string | null;
  status: "pendente" | "confirmado" | "concluido" | "cancelado";
  seen: boolean;
  createdAt: string;
};

export const listAppointments = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const today = nowInSalon().date;
  await cleanupExpired(today);
  const rows = await q<AdminAppointment>(
    `SELECT id::text, client_name AS name, phone, email, services,
            to_char(appointment_date, 'YYYY-MM-DD') AS date,
            to_char(start_time, 'HH24:MI') AS time,
            notes, status, (seen_at IS NOT NULL) AS seen,
            to_char(created_at AT TIME ZONE 'Africa/Luanda', 'YYYY-MM-DD"T"HH24:MI') AS "createdAt"
     FROM appointments
     WHERE appointment_date >= $1::date
     ORDER BY appointment_date, start_time`,
    [today],
  );
  return { today, appointments: rows };
});

export const updateAppointmentStatus = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().uuid(),
      status: z.enum(["pendente", "confirmado", "concluido", "cancelado"]),
    }),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    try {
      await q(
        `UPDATE appointments SET status = $2, seen_at = COALESCE(seen_at, now()), updated_at = now() WHERE id = $1::uuid`,
        [data.id, data.status],
      );
    } catch (e) {
      if (e && typeof e === "object" && (e as { code?: string }).code === "23505") {
        return { ok: false as const, message: "Esse horário já foi ocupado por outra visita." };
      }
      throw e;
    }
    return { ok: true as const };
  });

export const markAppointmentsSeen = createServerFn({ method: "POST" })
  .validator(z.object({ ids: z.array(z.string().uuid()).max(500) }))
  .handler(async ({ data }) => {
    await requireAdmin();
    if (data.ids.length)
      await q(
        `UPDATE appointments SET seen_at = now() WHERE id = ANY($1::uuid[]) AND seen_at IS NULL`,
        [data.ids],
      );
    return { ok: true };
  });

export const deleteAppointment = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    await q(`DELETE FROM appointments WHERE id = $1::uuid`, [data.id]);
    return { ok: true };
  });
