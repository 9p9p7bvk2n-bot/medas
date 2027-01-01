import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { retention } from "../admin";
import { db } from "./db";

/** Срок хранения броней. Один и тот же для очистки базы, панели и политики конфиденциальности. */
export async function getRetentionDays(): Promise<number> {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");
  try {
    const { data, error } = await db().from("settings").select("retention_days").single<{ retention_days: number }>();
    if (error) throw new Error(error.message);
    return data.retention_days;
  } catch (e) {
    console.error("Срок хранения не загрузился из базы:", e instanceof Error ? e.message : e);
    return retention.standard;
  }
}

/** Когда база последний раз удаляла старые брони. */
export async function getPurgedAt(): Promise<string | null> {
  const { data, error } = await db().from("settings").select("purged_at").single<{ purged_at: string | null }>();
  if (error) throw new Error(error.message);
  return data.purged_at;
}
