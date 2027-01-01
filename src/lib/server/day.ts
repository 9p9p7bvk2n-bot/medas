import "server-only";
import type { AdminBooking, AdminDay, AdminTable, Status } from "../admin";
import { isDate, tashkentClock, toInstant } from "../time";
import { db } from "./db";

const columns = "id, table_id, starts_at, guests, name, phone, comment, status, source, cancelled_by, seen_at, created_at";
type Row = {
  id: string; table_id: number; starts_at: string; guests: number; name: string; phone: string; comment: string;
  status: Status; source: "site" | "staff"; cancelled_by: "guest" | "staff" | null; seen_at: string | null; created_at: string;
};

function toBooking(r: Row): AdminBooking {
  const at = tashkentClock(Date.parse(r.starts_at));
  return {
    id: r.id, table: r.table_id, date: at.date, start: at.minutes, guests: r.guests, name: r.name, phone: r.phone, comment: r.comment,
    status: r.status, source: r.source, cancelledBy: r.cancelled_by, seen: r.seen_at !== null, created: tashkentClock(Date.parse(r.created_at)),
  };
}

/** Всё для панели на один день. Здесь имена и телефоны, поэтому вызывать только после проверки прав. */
export async function loadDay(asked: unknown): Promise<AdminDay> {
  const now = new Date();
  const clock = tashkentClock(now.getTime());
  const shown = isDate(asked) ? asked : clock.date;
  const [day, fresh, tables] = await Promise.all([
    db().from("bookings").select(columns).gte("starts_at", toInstant(shown, 0).toISOString()).lt("starts_at", toInstant(shown, 24 * 60).toISOString()).order("starts_at").order("table_id"),
    db().from("bookings").select(columns).eq("status", "new").is("seen_at", null).gt("ends_at", now.toISOString()).order("created_at").limit(50),
    db().from("dining_tables").select("id, floor, seats, x, y, closed").eq("active", true).order("id"),
  ]);
  const error = day.error ?? fresh.error ?? tables.error;
  if (error) throw new Error(error.message);
  return { ...clock, shown, bookings: (day.data as Row[]).map(toBooking), fresh: (fresh.data as Row[]).map(toBooking), tables: tables.data as AdminTable[] };
}
