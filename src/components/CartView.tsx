"use client";

import Image, { type StaticImageData } from "next/image";
import type { Lang } from "@content/types";
import { price } from "@/i18n/format";
import type { Dictionary } from "@/i18n/ru";
import { summarize } from "@/lib/cart";
import { setQuantity, useCart } from "@/lib/useCart";
import { ButtonLink } from "./Button";
import { Stepper } from "./Stepper";

export type CartDish = { id: string; name: string; price: number; photo: StaticImageData };

export function CartView({ lang, dishes, t, menuLabel }: {
  lang: Lang;
  dishes: CartDish[];
  t: Pick<Dictionary, "menu" | "cart">;
  menuLabel: string;
}) {
  const cart = useCart();
  // Пока корзина не прочитана, оставляем место пустым: иначе мелькнёт «пусто».
  if (!cart) return <div className="min-h-[50svh]" />;

  const byId = new Map(dishes.map((d) => [d.id, d]));
  const lines = Object.keys(cart).flatMap((id) => byId.get(id) ?? []);
  const { total } = summarize(cart, Object.fromEntries(dishes.map((d) => [d.id, d.price])));

  if (!lines.length) {
    return (
      <div className="min-h-[50svh] pt-8">
        <p className="font-display text-3xl text-gold-light">{t.cart.empty}</p>
        <p className="mt-3 max-w-[34rem] text-mist">{t.cart.emptyText}</p>
        <ButtonLink href={`/${lang}/menu`} className="mt-8">
          {menuLabel}
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
      <ul className="border-t border-line">
        {lines.map((d) => (
          <li key={d.id} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
            <div className="relative aspect-square overflow-hidden bg-night">
              <Image src={d.photo} alt="" fill sizes="8rem" className="object-cover" />
            </div>
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-2xl leading-tight">{d.name}</h2>
                <button
                  type="button"
                  onClick={() => setQuantity(d.id, 0)}
                  aria-label={`${t.cart.remove}: ${d.name}`}
                  className="-mt-2 -mr-3 flex size-11 shrink-0 items-center justify-center text-mist transition-colors duration-300 hover:text-gold-light"
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <p className="text-sm text-mist">
                {price(d.price, lang)} {t.cart.each}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stepper id={d.id} name={d.name} t={t.menu} />
                <p className="text-gold-light tabular-nums">{price(d.price * cart[d.id], lang)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <section className="border border-line bg-night p-6 lg:sticky lg:top-8">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span>{t.cart.total}</span>
          <output className="font-display text-3xl text-gold-light tabular-nums">{price(total, lang)}</output>
        </p>
        <p className="mt-3 text-base leading-snug text-mist">{t.cart.deliveryNote}</p>
        <button type="button" disabled aria-describedby="checkout-soon" className="mt-6 min-h-13 w-full rounded-sm bg-gold font-medium text-ink opacity-45">
          {t.cart.checkout}
        </button>
        <p id="checkout-soon" className="mt-3 text-base leading-snug text-garnet">
          {t.cart.checkoutSoon}
        </p>
      </section>
    </div>
  );
}
