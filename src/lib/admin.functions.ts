import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, getCookie, getRequestIP, setCookie } from "@tanstack/react-start/server";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { nowInSalon } from "./schedule";
import { cleanupExpired, q } from "./db.server";
import { adminFromToken, alertSummary, tokenHash, type AdminAlert } from "./admin.server";

const COOKIE = "esp_admin";
const SESSION_HOURS = 12;
const REMEMBER_HOURS = 30 * 24;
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
  return adminFromToken(getCookie(COOKIE));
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
  .validator(
    z.object({
      email: z.string().trim().max(160),
      password: z.string().max(200),
      remember: z.boolean().optional(),
    }),
  )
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
    const hours = data.remember ? REMEMBER_HOURS : SESSION_HOURS;
    await q(
      `INSERT INTO admin_sessions (token_hash, email, expires_at)
       VALUES ($1, $2, now() + ($3 || ' hours')::interval)`,
      [tokenHash(token), cfg.email, String(hours)],
    );
    setCookie(COOKIE, token, {
      httpOnly: true,
      secure: process.env["NODE_ENV"] === "production",
      sameSite: "lax",
      path: "/",
      maxAge: hours * 3600,
    });
    return { ok: true as const };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const token = getCookie(COOKIE);
  if (token) {
    const h = tokenHash(token);
    // Este dispositivo deixa de receber notificações ao sair.
    await q(`DELETE FROM push_subscriptions WHERE session_hash = $1`, [h]);
    await q(`DELETE FROM admin_sessions WHERE token_hash = $1`, [h]);
  }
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

/** Avisos de pedidos pendentes para quem já tem sessão admin neste dispositivo. */
export const getAdminAlert = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminAlert> => {
    if (!(await currentAdmin())) return { admin: false };
    return alertSummary();
  },
);

/** Marca leve de alterações: o painel consulta-a a cada poucos segundos (tempo real). */
export const getAppointmentsStamp = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const rows = await q<{ stamp: string }>(
    `SELECT count(*)::text || ':' ||
            coalesce(extract(epoch FROM max(greatest(created_at, updated_at, coalesce(seen_at, created_at))))::text, '0')
            AS stamp
     FROM appointments`,
  );
  return { stamp: rows[0]?.stamp ?? "0" };
});

export const getPushPublicKey = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { getVapid } = await import("./push.server");
  return { publicKey: (await getVapid()).publicKey };
});

export const savePushSubscription = createServerFn({ method: "POST" })
  .validator(
    z.object({
      endpoint: z.string().url().max(1000).startsWith("https://"),
      p256dh: z.string().max(200).optional(),
      auth: z.string().max(100).optional(),
      userAgent: z.string().max(300).optional(),
    }),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const token = getCookie(COOKIE)!;
    await q(
      `INSERT INTO push_subscriptions (endpoint, p256dh, auth, session_hash, user_agent)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (endpoint) DO UPDATE
         SET p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth,
             session_hash = EXCLUDED.session_hash, user_agent = EXCLUDED.user_agent`,
      [
        data.endpoint,
        data.p256dh ?? null,
        data.auth ?? null,
        tokenHash(token),
        data.userAgent ?? null,
      ],
    );
    return { ok: true };
  });

export const removePushSubscription = createServerFn({ method: "POST" })
  .validator(z.object({ endpoint: z.string().max(1000) }))
  .handler(async ({ data }) => {
    await requireAdmin();
    await q(`DELETE FROM push_subscriptions WHERE endpoint = $1`, [data.endpoint]);
    return { ok: true };
  });
