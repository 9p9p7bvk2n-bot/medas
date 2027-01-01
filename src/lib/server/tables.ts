import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { tables as fromFile, type Table } from "@content/tables";
import { db } from "./db";

/** Столы из базы: номера, места и закрытые. Где стол стоит, написано в content/tables.ts. Обновляются раз в минуту и сразу после правки в панели. Если база не ответила, берём список из content. */
export async function getTables(): Promise<Table[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("tables");
  try {
    const { data, error } = await db().from("dining_tables").select("id, floor, seats, closed").eq("active", true).order("id");
    if (error) throw new Error(error.message);
    if (data.length) return data as Table[];
  } catch (e) {
    console.error("Столы не загрузились из базы:", e instanceof Error ? e.message : e);
  }
  return fromFile;
}
