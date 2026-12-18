import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;
let schemaReady: Promise<void> | null = null;

function getClient() {
  const url = process.env["DATABASE_URL"];
  if (!url) throw new Error("DATABASE_URL não está configurada");
  if (!client) client = neon(url);
  return client;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS appointments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name text NOT NULL CHECK (char_length(client_name) BETWEEN 2 AND 120),
    phone text NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 30),
    email text CHECK (email IS NULL OR char_length(email) <= 160),
    services text[] NOT NULL CHECK (cardinality(services) BETWEEN 1 AND 8),
    appointment_date date NOT NULL,
    start_time time NOT NULL,
    notes text CHECK (notes IS NULL OR char_length(notes) <= 1000),
    status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','confirmado','concluido','cancelado')),
    seen_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS appointments_slot_unique ON appointments (appointment_date, start_time) WHERE status <> 'cancelado'`,
  `CREATE INDEX IF NOT EXISTS appointments_date_idx ON appointments (appointment_date, start_time)`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash text PRIMARY KEY,
    email text NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
    id bigserial PRIMARY KEY,
    ip text NOT NULL,
    attempted_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS login_attempts_ip_idx ON login_attempts (ip, attempted_at)`,
  `CREATE TABLE IF NOT EXISTS push_subscriptions (
    endpoint text PRIMARY KEY CHECK (char_length(endpoint) <= 1000),
    p256dh text,
    auth text,
    session_hash text,
    user_agent text,
    created_at timestamptz NOT NULL DEFAULT now(),
    last_success_at timestamptz
  )`,
  `CREATE TABLE IF NOT EXISTS app_settings (
    key text PRIMARY KEY,
    value text NOT NULL
  )`,
];

/** Executa uma query parametrizada ($1, $2…), garantindo que o esquema existe. */
export async function q<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const sql = getClient();
  if (!schemaReady) {
    schemaReady = (async () => {
      for (const s of SCHEMA) await sql.query(s);
    })().catch((e) => {
      schemaReady = null;
      throw e;
    });
  }
  await schemaReady;
  return (await sql.query(text, params)) as T[];
}

/** Apaga agendamentos cujo dia já passou e sessões/tentativas expiradas. */
export async function cleanupExpired(today: string) {
  await q(`DELETE FROM appointments WHERE appointment_date < $1::date`, [today]);
  await q(`DELETE FROM admin_sessions WHERE expires_at < now()`);
  await q(`DELETE FROM login_attempts WHERE attempted_at < now() - interval '1 day'`);
}

export function isUniqueViolation(e: unknown): boolean {
  return !!e && typeof e === "object" && "code" in e && (e as { code?: string }).code === "23505";
}
