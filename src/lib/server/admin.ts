"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { restaurant } from "@content/restaurant";
import { checkStaffBooking, isRetention, isStatus, nextStatuses, type StaffRefusal } from "../admin";
import { hashToken, newToken } from "../ticket";
import { tashkentClock, toInstant } from "../time";
import { allowed, endSession, signInWith } from "./auth";
import { db } from "./db";

// Эти функции может вызвать кто угодно, отправив запрос на сайт.
// Поэтому каждая начинается с проверки прав, а потом проверяет присланные данные.

/** session — вход закончился, server — не получилось, остальное — причина отказа. */
type Done<Reason extends string = never> = { ok: true } | { ok: false; reason: Reason | "session" | "server" };

const isId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v);
const isTableId = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0 && (v as number) < 1000;

function failed(what: string, e: unknown) {
  // Имена и телефоны в журнал не пишем.
  console.error(`${what}:`, e instanceof Error ? e.message : e);
  return { ok: false, reason: "server" } as const;
}

export type SignInState = { problem: "wrong" | "limit" | "server" | null; login: string };

export async function signIn(_: SignInState, form: FormData): Promise<SignInState> {
  const text = (name: string) => String(form.get(name) ?? "");
  const login = text("login").trim().toLowerCase().slice(0, 64);
  const code = text("code").replace(/\s/g, "");
  let result: Awaited<ReturnType<typeof signInWith>>;
  try {
    const password = text("password");
    result = password.length > 200 ? "wrong" : await signInWith(login, password, code);
  } catch (e) {
    failed("Вход не проверен", e);
    return { problem: "server", login };
  }
  if (result !== "ok") return { problem: result, login };
  redirect("/admin");
}

export async function signOut() {
  await endSession();
}

/** Сотрудник открыл бронь: метка «Новый» и звук пропадают у всех. */
export async function openBooking(id: string): Promise<Done> {
  try {
    if (!(await allowed())) return { ok: false, reason: "session" };
    if (!isId(id)) return { ok: false, reason: "server" };
    const { error } = await db().from("bookings").update({ seen_at: new Date().toISOString() }).eq("id", id).is("seen_at", null);
    return error ? failed("Бронь не отмечена", error.message) : { ok: true };
  } catch (e) {
    return failed("Бронь не отмечена", e);
  }
}

export async function changeStatus(id: string, from: string, to: string): Promise<Done<"changed" | "taken">> {
  try {
    if (!(await allowed())) return { ok: false, reason: "session" };
    if (!isId(id) || !isStatus(from) || !isStatus(to) || !nextStatuses[from].includes(to)) return { ok: false, reason: "server" };
    const { data, error } = await db().rpc("set_booking_status", { p_id: id, p_from: from, p_to: to });
    if (error) return failed("Статус не изменён", error.message);
    return data === "ok" ? { ok: true } : { ok: false, reason: data === "taken" ? "taken" : "changed" };
  } catch (e) {
    return failed("Статус не изменён", e);
  }
}

export async function addBooking(input: unknown): Promise<Done<StaffRefusal>> {
  try {
    if (!(await allowed())) return { ok: false, reason: "session" };
    const checked = checkStaffBooking(input, restaurant.hours, tashkentClock(Date.now()));
    if (!checked.ok) return checked;
    const b = checked.value;
    const { data, error } = await db().rpc("add_booking", {
      p_table: b.table,
      p_starts_at: toInstant(b.date, b.time).toISOString(),
      p_guests: b.guests,
      p_name: b.name,
      p_phone: b.phone,
      p_comment: b.comment,
      p_link_hash: hashToken(newToken()),
    });
    if (error) return failed("Бронь не записана", error.message);
    if (data === "ok") return { ok: true };
    const reasons: Record<string, StaffRefusal> = { taken: "taken", seats: "seats", past: "past", closed: "closed", no_table: "table" };
    return reasons[data as string] ? { ok: false, reason: reasons[data as string] } : failed("Бронь не записана", data);
  } catch (e) {
    return failed("Бронь не записана", e);
  }
}

/** Закрывает или открывает стол и меняет число мест. Если это заденет будущие брони, сначала предупреждает. */
export async function saveTable(id: number, change: { seats?: number; closed?: boolean }, sure: boolean): Promise<Done | { ok: false; reason: "bookings"; dates: string[] }> {
  try {
    if (!(await allowed())) return { ok: false, reason: "session" };
    const { seats, closed } = change ?? {};
    const seatsOk = seats === undefined || (Number.isInteger(seats) && seats >= 1 && seats <= 12);
    const closedOk = closed === undefined || typeof closed === "boolean";
    if (!isTableId(id) || !seatsOk || !closedOk || (seats === undefined && closed === undefined)) return { ok: false, reason: "server" };

    if (sure !== true && (closed || seats !== undefined)) {
      let affected = db().from("bookings").select("starts_at").eq("table_id", id).in("status", ["new", "confirmed"]).gt("ends_at", new Date().toISOString()).order("starts_at").limit(20);
      if (!closed) affected = affected.gt("guests", seats!);
      const { data, error } = await affected;
      if (error) return failed("Стол не изменён", error.message);
      if (data.length) return { ok: false, reason: "bookings", dates: [...new Set(data.map((b) => tashkentClock(Date.parse(b.starts_at)).date))] };
    }

    const { error } = await db().from("dining_tables").update({ ...(seats !== undefined && { seats }), ...(closed !== undefined && { closed }), updated_at: new Date().toISOString() }).eq("id", id);
    if (error) return failed("Стол не изменён", error.message);
    updateTag("tables");
    return { ok: true };
  } catch (e) {
    return failed("Стол не изменён", e);
  }
}

/** Срок хранения броней. Менять может только владелец. */
export async function saveRetention(days: number): Promise<Done> {
  try {
    if (!(await allowed("owner"))) return { ok: false, reason: "session" };
    if (!isRetention(days)) return { ok: false, reason: "server" };
    const { error } = await db().from("settings").update({ retention_days: days }).eq("id", true);
    if (error) return failed("Срок хранения не изменён", error.message);
    updateTag("settings");
    refresh();
    return { ok: true };
  } catch (e) {
    return failed("Срок хранения не изменён", e);
  }
}
