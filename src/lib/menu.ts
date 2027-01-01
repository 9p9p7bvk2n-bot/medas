import { dishes } from "@content/menu";

/** Цены всех блюд: код → сумы. Позже список придёт из базы. */
export function priceList(): Record<string, number> {
  return Object.fromEntries(dishes.map((d) => [d.id, d.price]));
}
