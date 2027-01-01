"use client";

import { summarize } from "@/lib/cart";
import { useCart } from "@/lib/useCart";

export type Prices = Record<string, number>;

/** Золотой кружок с числом порций. Пустую корзину не отмечает. */
export function CartCount({ prices, className = "" }: { prices: Prices; className?: string }) {
  const { count } = summarize(useCart() ?? {}, prices);
  if (!count) return null;
  return (
    <span className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-medium text-ink tabular-nums ${className}`}>
      {count}
    </span>
  );
}
