"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { restaurant } from "@content/restaurant";
import { checkBooking, type BookResult, type Refusal } from "../booking";
import { checkTicket, fingerprint, hashToken, isToken, newToken } from "../ticket";
import { tashkentClock, toInstant } from "../time";
import { db, keyFor } from "./db";

/** Гость отменяет свою бронь. Право на это даёт только личная ссылка. */
export async function cancelBooking(token: string): Promise<"ok" | "late" | "server"> {
  try {
    if (!(await headers()).get("origin") || typeof token !== "string" || !isToken(token)) return "server";
    const { data, error } = await db().rpc("cancel_own_booking", { p_link_hash: hashToken(token) });
    if (error) throw new Error(error.message);
    refresh();
    return data === "ok" || data === "late" ? data : "server";
  } catch (e) {
    console.error("Бронь не отменена:", e instanceof Error ? e.message : e);
    return "server";
  }
}

const answers: Record<string, Refusal> = { taken: "taken", seats: "seats", past: "past", limit: "limit", no_table: "table" };

/** Принимает бронь. Всё, что прислал телефон, проверяется здесь заново. */
export async function book(input: unknown): Promise<BookResult> {
  const no = (reason: Refusal): BookResult => ({ ok: false, reason });
  try {
    const head = await headers();
    // Браузер всегда сообщает, с какого сайта отправлена форма. Чужой сайт отклоняет Next.js, пустое значение — мы.
    if (!head.get("origin")) return no("server");

    const now = Date.now();
    const checked = checkBooking(input, restaurant.hours, tashkentClock(now));
    if (!checked.ok) return checked;

    const { website, ticket } = input as Record<string, unknown>;
    // Поле website скрыто от людей. Если оно заполнено, форму отправил робот.
    if (website) return no("limit");
    const pass = checkTicket(ticket, keyFor("ticket"), now);
    if (pass !== "ok") return no(pass === "expired" ? "expired" : "limit");

    const b = checked.value;
    const token = newToken();
    // На Vercel этот заголовок ставит сам хостинг, гость подделать его не может.
    const ip = head.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const { data, error } = await db().rpc("create_booking", {
      p_table: b.table,
      p_starts_at: toInstant(b.date, b.time).toISOString(),
      p_guests: b.guests,
      p_name: b.name,
      p_phone: b.phone,
      p_comment: b.comment,
      p_lang: b.lang,
      p_link_hash: hashToken(token),
      p_client: fingerprint(keyFor("client"), ip),
    });
    if (error) {
      // Имя и телефон в журнал не пишем.
      console.error("Бронь не записана:", error.code, error.message);
      return no("server");
    }
    return data === "ok" ? { ok: true, token } : no(answers[data as string] ?? "server");
  } catch (e) {
    console.error("Бронь не записана:", e instanceof Error ? e.message : e);
    return no("server");
  }
}
