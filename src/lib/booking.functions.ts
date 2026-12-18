import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { SECTIONS } from "@/components/esplendor-data";
import { MAX_DAYS_AHEAD, SLOTS, addDays, isClosed, nowInSalon, toMinutes } from "./schedule";
import { cleanupExpired, isUniqueViolation, q } from "./db.server";
import { notifyAdminDevices } from "./push.server";

const DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");

type SlotInfo = { time: string; available: boolean };

async function slotsFor(date: string): Promise<{ closed: boolean; slots: SlotInfo[] }> {
  const now = nowInSalon();
  if (date < now.date || date > addDays(now.date, MAX_DAYS_AHEAD) || isClosed(date)) {
    return { closed: true, slots: [] };
  }
  const rows = await q<{ t: string }>(
    `SELECT to_char(start_time, 'HH24:MI') AS t FROM appointments
     WHERE appointment_date = $1::date AND status <> 'cancelado'`,
    [date],
  );
  const taken = new Set(rows.map((r) => r.t));
  return {
    closed: false,
    slots: SLOTS.map((time) => ({
      time,
      available: !taken.has(time) && (date > now.date || toMinutes(time) > now.minutes),
    })),
  };
}

/** Horários livres mais próximos do pedido: primeiro no mesmo dia, depois nos dias seguintes. */
async function suggest(date: string, time: string): Promise<{ date: string; time: string }[]> {
  const out: { date: string; time: string }[] = [];
  const same = await slotsFor(date);
  const target = toMinutes(time);
  same.slots
    .filter((s) => s.available)
    .sort((a, b) => Math.abs(toMinutes(a.time) - target) - Math.abs(toMinutes(b.time) - target))
    .slice(0, 3)
    .forEach((s) => out.push({ date, time: s.time }));
  for (let i = 1; out.length < 3 && i <= 14; i++) {
    const d = addDays(date, i);
    const day = await slotsFor(d);
    const free = day.slots.filter((s) => s.available);
    if (!free.length) continue;
    const best = [...free].sort(
      (a, b) => Math.abs(toMinutes(a.time) - target) - Math.abs(toMinutes(b.time) - target),
    )[0];
    if (best) out.push({ date: d, time: best.time });
  }
  return out;
}

export const getAvailability = createServerFn({ method: "GET" })
  .validator(z.object({ date: DATE }))
  .handler(async ({ data }) => {
    const res = await slotsFor(data.date);
    return { date: data.date, ...res };
  });

const SECTION_NAMES = SECTIONS.map((s) => s.name) as [string, ...string[]];

const BookingInput = z.object({
  name: z.string().trim().min(2, "Indique o seu nome").max(120),
  phone: z
    .string()
    .trim()
    .min(6, "Indique um telefone válido")
    .max(30)
    .regex(/^[+\d\s()-]+$/, "Indique um telefone válido"),
  email: z.string().trim().max(160).email("Email inválido").optional().or(z.literal("")),
  services: z.array(z.enum(SECTION_NAMES)).min(1, "Escolha pelo menos uma secção").max(8),
  date: DATE,
  time: z.string().refine((t) => SLOTS.includes(t), "Horário inválido"),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type BookingResult =
  | { ok: true; id: string; date: string; time: string }
  | {
      ok: false;
      reason: "taken" | "closed" | "past";
      message: string;
      suggestions: { date: string; time: string }[];
    };

export const createAppointment = createServerFn({ method: "POST" })
  .validator(BookingInput)
  .handler(async ({ data }): Promise<BookingResult> => {
    const now = nowInSalon();
    await cleanupExpired(now.date);

    if (data.date < now.date || (data.date === now.date && toMinutes(data.time) <= now.minutes)) {
      return {
        ok: false,
        reason: "past",
        message: "Esse horário já passou. Escolha outro, por favor.",
        suggestions: await suggest(data.date < now.date ? now.date : data.date, data.time),
      };
    }
    if (isClosed(data.date) || data.date > addDays(now.date, MAX_DAYS_AHEAD)) {
      return {
        ok: false,
        reason: "closed",
        message: "O salão não recebe visitas nesse dia.",
        suggestions: await suggest(data.date, data.time),
      };
    }

    try {
      const rows = await q<{ id: string }>(
        `INSERT INTO appointments (client_name, phone, email, services, appointment_date, start_time, notes)
         VALUES ($1, $2, $3, $4::text[], $5::date, $6::time, $7)
         RETURNING id`,
        [
          data.name,
          data.phone,
          data.email || null,
          data.services,
          data.date,
          data.time,
          data.notes || null,
        ],
      );
      const id = rows[0]?.id;
      if (!id) throw new Error("insert returned no id");
      await notifyAdminDevices();
      return { ok: true, id, date: data.date, time: data.time };
    } catch (e) {
      if (isUniqueViolation(e)) {
        return {
          ok: false,
          reason: "taken",
          message: `Já existe uma visita marcada para as ${data.time} nesse dia.`,
          suggestions: await suggest(data.date, data.time),
        };
      }
      console.error("createAppointment failed", e);
      throw new Error("Não foi possível guardar o agendamento. Tente novamente.");
    }
  });
