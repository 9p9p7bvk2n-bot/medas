import { langs, type Lang } from "@content/types";
import { en } from "./en";
import { ru, type Dictionary } from "./ru";
import { uz } from "./uz";

export const defaultLang: Lang = "ru";
export const sections = ["menu", "booking", "cart", "events", "about", "contacts", "privacy"] as const;
export type Section = (typeof sections)[number];

/** Разделы, которые ещё не сделаны. */
export const soonSections = sections.filter((s) => s !== "menu" && s !== "cart");

const dictionaries: Record<Lang, Dictionary> = { ru, uz, en };

export function isLang(value: string | undefined): value is Lang {
  return (langs as readonly string[]).includes(value ?? "");
}

export function dict(lang: Lang): Dictionary {
  return dictionaries[lang];
}
