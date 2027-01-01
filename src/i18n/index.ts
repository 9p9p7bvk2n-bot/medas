import { langs, type Lang } from "@content/types";
import { en } from "./en";
import { ru, type Dictionary } from "./ru";
import { uz } from "./uz";

export const defaultLang: Lang = "ru";
export const sections = ["menu", "booking", "cart", "events", "about", "contacts", "privacy"] as const;
export type Section = (typeof sections)[number];

const dictionaries: Record<Lang, Dictionary> = { ru, uz, en };

export function isLang(value: string | undefined): value is Lang {
  return (langs as readonly string[]).includes(value ?? "");
}

export function dict(lang: Lang): Dictionary {
  return dictionaries[lang];
}

/** 95000 → «95 000 сум» */
export function price(value: number, lang: Lang): string {
  const digits = String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return `${digits}\u00a0${dictionaries[lang].currency}`;
}
