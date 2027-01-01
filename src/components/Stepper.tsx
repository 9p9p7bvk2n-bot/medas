"use client";

import { useRef } from "react";
import { maxPerDish } from "@/lib/cart";
import { setQuantity, useCart } from "@/lib/useCart";
import type { Dictionary } from "@/i18n/ru";

const round = "flex size-12 items-center justify-center text-2xl text-gold-light transition-colors duration-300 hover:bg-gold/15 disabled:opacity-35";

/** Кнопка «В корзину», которая после нажатия превращается в «− 1 +». */
export function Stepper({ id, name, t }: { id: string; name: string; t: Dictionary["menu"] }) {
  const quantity = useCart()?.[id] ?? 0;
  const box = useRef<HTMLDivElement>(null);

  function change(next: number) {
    setQuantity(id, next);
    // Кнопка сменилась, поэтому возвращаем фокус для клавиатуры и экранного диктора.
    if (quantity === 0 || next === 0) {
      requestAnimationFrame(() => box.current?.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true }));
    }
  }

  return (
    <div ref={box} className="w-36 shrink-0">
      {quantity === 0 ? (
        <button
          type="button"
          data-focus
          onClick={() => change(1)}
          aria-label={`${t.add}: ${name}`}
          className="min-h-12 w-full rounded-sm border border-gold/60 font-medium text-gold-light transition-colors duration-300 hover:bg-gold hover:text-ink"
        >
          {t.add}
        </button>
      ) : (
        <div role="group" aria-label={name} className="flex items-center justify-between overflow-hidden rounded-sm border border-gold bg-night">
          <button type="button" onClick={() => change(quantity - 1)} aria-label={`${t.less}: ${name}`} className={round}>
            −
          </button>
          <output className="text-lg tabular-nums">{quantity}</output>
          <button
            type="button"
            data-focus
            onClick={() => change(quantity + 1)}
            disabled={quantity >= maxPerDish}
            aria-label={`${t.more}: ${name}`}
            className={round}
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}
