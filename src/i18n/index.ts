import { langs, type Lang } from "@content/types";
import { en } from "./en";
import { ru, type Dictionary } from "./ru";
import { uz } from "./uz";

export const defaultLang: Lang = "ru";
const dictionaries: Record<Lang, Dictionary> = { ru, uz, en };

export function isLang(value: string | undefined): value is Lang {
  return (langs as readonly string[]).includes(value ?? "");
}

export function dict(lang: Lang): Dictionary {
  return dictionaries[lang];
}

/** Подставляет значения: fill("Стол {n}", { n: 5 }) */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key) => String(values[key] ?? whole));
}
