import type { Lang } from "@content/types";

const currency: Record<Lang, string> = { ru: "сум", uz: "soʻm", en: "UZS" };

/** 95000 → «95 000 сум» */
export function price(value: number, lang: Lang): string {
  const digits = String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return `${digits}\u00a0${currency[lang]}`;
}

/** 1 блюдо, 2 блюда, 5 блюд */
export function dishCount(count: number, lang: Lang): string {
  if (lang === "uz") return `${count} ta taom`;
  if (lang === "en") return `${count} ${count === 1 ? "dish" : "dishes"}`;
  const form = new Intl.PluralRules("ru").select(count);
  return `${count} ${form === "one" ? "блюдо" : form === "few" ? "блюда" : "блюд"}`;
}
