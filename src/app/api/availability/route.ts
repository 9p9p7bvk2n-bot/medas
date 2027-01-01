import type { NextRequest } from "next/server";
import { restaurant } from "@content/restaurant";
import { holding } from "@/lib/admin";
import { bookingMinutes, firstDay, isBookableDay, type Day } from "@/lib/booking";
import { db, keyFor } from "@/lib/server/db";
import { issueTicket } from "@/lib/ticket";
import { tashkentClock, toInstant } from "@/lib/time";

/** Какие столы заняты в выбранный день. Отдаёт только номера столов и время, без имён и телефонов. */
export async function GET(request: NextRequest) {
  const asked = request.nextUrl.searchParams.get("date");
  const now = Date.now();
  const clock = tashkentClock(now);
  const shown = isBookableDay(asked, clock) ? asked : firstDay(restaurant.hours, clock);
  const noStore = { headers: { "Cache-Control": "no-store" } };
  try {
    const midnight = toInstant(shown, 0);
    const { data, error } = await db()
      .from("bookings")
      .select("table_id, starts_at")
      .in("status", holding)
      .gt("starts_at", toInstant(shown, -bookingMinutes).toISOString())
      .lt("starts_at", toInstant(shown, 26 * 60).toISOString());
    if (error) throw new Error(error.message);
    const day: Day = {
      ...clock,
      shown,
      busy: data.map((b) => [b.table_id, Math.round((Date.parse(b.starts_at) - midnight.getTime()) / 60_000)]),
      ticket: issueTicket(keyFor("ticket"), now),
    };
    return Response.json(day, noStore);
  } catch (e) {
    console.error("Занятость столов не загрузилась:", e instanceof Error ? e.message : e);
    return Response.json({ error: true }, { status: 503, ...noStore });
  }
}
