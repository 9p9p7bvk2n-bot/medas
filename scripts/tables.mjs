// Отправляет список столов из content/tables.ts в базу. Запуск: npm run tables
// Нужно, только если столов стало больше или меньше. Переставить стол на схеме можно без этого.
// Число мест у столов, которые уже есть в базе, не трогает: его меняют в панели.
// Чтобы вернуть число мест из файла: npm run tables -- --seats
import { createClient } from "@supabase/supabase-js";
import { floors, places, tables } from "../content/tables.ts";

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error("В файле .env нет SUPABASE_URL или SUPABASE_SECRET_KEY.");
  process.exit(1);
}
const bad = tables.find((t) => !Number.isInteger(t.seats) || t.seats < 1 || t.seats > 12);
if (bad) {
  console.error(`Стол ${bad.id}: число мест должно быть от 1 до 12, сейчас ${bad.seats}.`);
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const vip = new Map(floors.map((f) => [f.id, f.vip]));
const updated_at = new Date().toISOString();
const known = await db.from("dining_tables").select("id, seats");
if (known.error) {
  console.error("Столы не прочитаны из базы:", known.error.message);
  process.exit(1);
}
const inBase = new Map(process.argv.includes("--seats") ? [] : known.data.map((t) => [t.id, t.seats]));
const rows = tables.map((t) => ({ id: t.id, floor: t.floor, vip: vip.get(t.floor), seats: inBase.get(t.id) ?? t.seats, x: places[t.id].x, y: places[t.id].y, active: true, updated_at }));

const saved = await db.from("dining_tables").upsert(rows);
if (saved.error) {
  console.error("База не приняла столы:", saved.error.message);
  process.exit(1);
}
// Столы, которых больше нет в файле, не удаляем, а выключаем: на них могут быть брони.
const off = await db.from("dining_tables").update({ active: false, updated_at }).not("id", "in", `(${rows.map((r) => r.id).join(",")})`).eq("active", true).select("id");
if (off.error) {
  console.error("Не получилось выключить лишние столы:", off.error.message);
  process.exit(1);
}
console.log(`В базе ${rows.length} столов, мест ${rows.reduce((sum, r) => sum + r.seats, 0)}, выключено ${off.data.length}.`);
