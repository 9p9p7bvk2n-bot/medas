"use client";

import Link from "next/link";
import type { Lang } from "@content/types";
import { dishCount, price } from "@/i18n/format";
import { summarize } from "@/lib/cart";
import { useCart } from "@/lib/useCart";
import type { Prices } from "./CartCount";

/** Полоса над нижней панелью: что уже выбрано и на какую сумму. */
export function CartBar({ lang, prices, label }: { lang: Lang; prices: Prices; label: string }) {
  const { count, total } = summarize(useCart() ?? {}, prices);
  if (!count) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 px-5 pb-3 lg:bottom-4">
      <Link
        href={`/${lang}/cart`}
        className="rise pointer-events-auto mx-auto flex min-h-14 max-w-md items-center justify-between gap-4 rounded-sm bg-gold px-5 font-medium text-ink shadow-[0_8px_30px_rgb(4_8_7/0.6)] transition-colors duration-300 hover:bg-gold-light"
      >
        <span>
          {label}: {dishCount(count, lang)}
        </span>
        <span className="tabular-nums">{price(total, lang)}</span>
      </Link>
    </div>
  );
}
