"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import type { Lang } from "@content/types";
import type { Dictionary } from "@/i18n/ru";
import { CartCount, type Prices } from "./CartCount";

const icons = {
  home: <path d="M4 20V11.5C4 9 8.5 8 12 4c3.5 4 8 5 8 7.5V20h-5.5v-5h-5v5z" />,
  menu: <path d="M7 3v7m-2.5-7v4.5a2.5 2.5 0 0 0 5 0V3M7 10v11M17 21v-7m0 0c-2 0-2.5-2-2.5-5s1-6 2.5-6z" />,
  booking: <path d="M4 9.5h16M6 9.5V20m12-10.5V20M12 9.5V5m-3 0h6" />,
  cart: <path d="M5 8h14l-1.2 12H6.2zM9 8V7a3 3 0 0 1 6 0v1" />,
  more: <path d="M4 7h16M4 12h16M4 17h16" />,
};

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const item = "flex min-h-17 flex-col items-center justify-center gap-1 text-xs transition-colors duration-300";

/** Нижняя панель для телефона: всё главное под большим пальцем. */
export function BottomBar({ lang, nav, prices }: { lang: Lang; nav: Dictionary["nav"]; prices: Prices }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const current = usePathname().split("/")[2] ?? "home";
  const tabs = ["home", "menu", "booking", "cart"] as const;
  const inSheet = ["events", "about", "contacts", "privacy"] as const;
  const close = () => sheet.current?.close();

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {tabs.map((id) => (
            <Link
              key={id}
              href={id === "home" ? `/${lang}` : `/${lang}/${id}`}
              aria-current={current === id ? "page" : undefined}
              className={`${item} ${current === id ? "text-gold-light" : "text-mist"}`}
            >
              <span className="relative">
                <Icon>{icons[id]}</Icon>
                {id === "cart" && <CartCount prices={prices} className="absolute -top-1.5 left-4" />}
              </span>
              {nav[id]}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => sheet.current?.showModal()}
            className={`${item} ${inSheet.some((id) => id === current) ? "text-gold-light" : "text-mist"}`}
          >
            <Icon>{icons.more}</Icon>
            {nav.more}
          </button>
        </div>
      </nav>

      <dialog
        ref={sheet}
        aria-label={nav.more}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="sheet m-0 mt-auto w-full max-w-none border-t border-gold/40 bg-night text-ivory lg:hidden"
      >
        <div className="px-5 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <ul>
            {inSheet.map((id) => (
              <li key={id} className="border-b border-line">
                <Link href={`/${lang}/${id}`} onClick={close} className="flex min-h-15 items-center font-display text-2xl">
                  {nav[id]}
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" onClick={close} className="mt-4 min-h-12 w-full text-gold-light">
            {nav.close}
          </button>
        </div>
      </dialog>
    </>
  );
}
