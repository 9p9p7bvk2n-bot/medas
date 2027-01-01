import type { Lang } from "@content/types";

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
