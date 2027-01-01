import type { Lang } from "@content/types";
import { weekday } from "../lib/time.ts";

const currency: Record<Lang, string> = { ru: "сум", uz: "soʻm", en: "UZS" };

/** 95000 → «95 000 сум» */
export function price(value: number, lang: Lang): string {
  const digits = String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return `${digits}\u00a0${currency[lang]}`;
}

/** 21 стол, 22 стола, 25 столов */
export function tableCount(count: number, lang: Lang): string {
  if (lang === "uz") return `${count} ta stol`;
  if (lang === "en") return `${count} ${count === 1 ? "table" : "tables"}`;
  const form = new Intl.PluralRules("ru").select(count);
  return `${count} ${form === "one" ? "стол" : form === "few" ? "стола" : "столов"}`;
}

/** 91 день, 92 дня, 90 дней */
export function dayCount(count: number, lang: Lang): string {
  if (lang === "uz") return `${count} kun`;
  if (lang === "en") return `${count} ${count === 1 ? "day" : "days"}`;
  const form = new Intl.PluralRules("ru").select(count);
  return `${count} ${form === "one" ? "день" : form === "few" ? "дня" : "дней"}`;
}

const weekdays: Record<Lang, string[]> = {
  ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
  uz: ["Yak", "Du", "Se", "Chor", "Pay", "Ju", "Shan"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};
const months: Record<Lang, string[]> = {
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

/** «2027-01-02» → { weekday: "Сб", day: 2, month: "января" } */
export function dateParts(date: string, lang: Lang) {
  const [, m, d] = date.split("-").map(Number);
  return { weekday: weekdays[lang][weekday(date)], day: d, month: months[lang][m - 1] };
}

/** 19.01.2027 */
export const numericDate = (date: string) => date.split("-").reverse().join(".");

/** Вт, 19.01.2027: так даты показывает панель. */
export const panelDate = (date: string) => `${weekdays.ru[weekday(date)]}, ${numericDate(date)}`;

/** Сб, 2 января · Shan, 2-yanvar · Sat, 2 January */
export function longDate(date: string, lang: Lang): string {
  const p = dateParts(date, lang);
  return `${p.weekday}, ${p.day}${lang === "uz" ? "-" : " "}${p.month}`;
}
