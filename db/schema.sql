-- Esplendor – Salão de Beleza: esquema da base de dados (Neon / PostgreSQL)
-- A aplicação também cria estas tabelas automaticamente no primeiro acesso.

-- Agendamentos feitos pelo site
CREATE TABLE IF NOT EXISTS appointments (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name      text NOT NULL CHECK (char_length(client_name) BETWEEN 2 AND 120),
  phone            text NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 30),
  email            text CHECK (email IS NULL OR char_length(email) <= 160),
  services         text[] NOT NULL CHECK (cardinality(services) BETWEEN 1 AND 8),
  appointment_date date NOT NULL,
  start_time       time NOT NULL,
  notes            text CHECK (notes IS NULL OR char_length(notes) <= 1000),
  status           text NOT NULL DEFAULT 'pendente'
                   CHECK (status IN ('pendente', 'confirmado', 'concluido', 'cancelado')),
  seen_at          timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- Nunca duas visitas ativas no mesmo dia e hora (uma visita cancelada liberta o horário)
CREATE UNIQUE INDEX IF NOT EXISTS appointments_slot_unique
  ON appointments (appointment_date, start_time)
  WHERE status <> 'cancelado';

CREATE INDEX IF NOT EXISTS appointments_date_idx
  ON appointments (appointment_date, start_time);

-- Sessões do painel administrativo (guarda-se só o hash do token)
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash text PRIMARY KEY,
  email      text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Tentativas de login falhadas, para travar ataques de força bruta
CREATE TABLE IF NOT EXISTS login_attempts (
  id           bigserial PRIMARY KEY,
  ip           text NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_attempts_ip_idx ON login_attempts (ip, attempted_at);
