"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@content/types";
import type { Dictionary } from "@/i18n/ru";

// Все значки в одном стиле: тонкая линия 1,3, круглые концы и одна маленькая деталь внутри.
const icons = {
  home: <path d="M4.5 20V11.6C4.5 8.8 8.9 8 12 3.8c3.1 4.2 7.5 5 7.5 7.8V20zM9.7 20v-4.1c0-1.3 1.3-1.7 2.3-2.8 1 1.1 2.3 1.5 2.3 2.8V20" />,
  menu: <path d="M12 6.7C10 5.2 7.2 4.7 3.8 5v13.3c3.4-.3 6.2.2 8.2 1.7 2-1.5 4.8-2 8.2-1.7V5C16.8 4.7 14 5.2 12 6.7zM12 6.7V20M6.7 9.1c1-.1 1.8.1 2.6.4M6.7 12.3c1-.1 1.8.1 2.6.4M17.3 9.1c-1-.1-1.8.1-2.6.4" />,
  contacts: <path d="M12 21c4.2-4.7 6.8-7.9 6.8-11.2a6.8 6.8 0 0 0-13.6 0C5.2 13.1 7.8 16.3 12 21zM12 12.3a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  more: <path d="M4.5 7.5h15M4.5 12h15M4.5 16.5h9" />,
};

/** Клош, крышка для блюда. При нажатии крышка приоткрывается, и под ней на миг блестит звезда из узора зала. */
function Cloche({ lifts }: { lifts: number }) {
  return (
    <>
      <g key={lifts} className={lifts ? "lift" : undefined}>
        <path d="M4.5 16.2a7.5 7.5 0 0 1 15 0zM12 8.7V7.6M12 7.6a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6zM7.7 14a4.5 4.5 0 0 1 2.7-2.8" />
      </g>
      <path key={`star${lifts}`} d="M15.8 12L16.3 13.8L18 12.9L17.1 14.6L18.9 15.1L17.1 15.6L18 17.3L16.3 16.4L15.8 18.2L15.3 16.4L13.6 17.3L14.5 15.6L12.7 15.1L14.5 14.6L13.6 12.9L15.3 13.8z" fill="currentColor" stroke="none" className={lifts ? "gleam" : "opacity-0"} />
      <path d="M2.8 18.8h18.4" />
    </>
  );
}

function Icon({ children, size = "size-6" }: { children: ReactNode; size?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={size} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const item = "relative flex min-h-17 flex-col items-center justify-end gap-1 pb-3 text-xs transition-colors duration-300";
/** Открытый раздел отмечен не только цветом, но и чертой под названием. */
const here = "after:absolute after:bottom-1.5 after:h-0.5 after:w-5 after:rounded-full after:bg-gold-light";

type Props = { lang: Lang; nav: Dictionary["nav"] };

/** Нижняя панель для телефона: всё главное под большим пальцем. */
export function BottomBar(props: Props) {
  // Пока адрес страницы неизвестен (личная ссылка на бронь), показываем ту же панель без отметки раздела.
  return (
    <Suspense fallback={<Bar {...props} />}>
      <CurrentBar {...props} />
    </Suspense>
  );
}

function CurrentBar(props: Props) {
  return <Bar {...props} current={usePathname().split("/")[2] ?? "home"} />;
}

function Bar({ lang, nav, current }: Props & { current?: string }) {
  const sheet = useRef<HTMLDialogElement>(null);
  // Сколько раз нажали «Бронь»: каждое нажатие один раз приподнимает крышку.
  const [lifts, setLifts] = useState(0);
  const tabs = ["home", "menu", "booking", "contacts"] as const;
  const inSheet = ["about", "privacy"] as const;
  const close = () => sheet.current?.close();

  return (
    <>
      {/* Фон сплошной, без прозрачности: только такой Safari на айфоне дотягивает до низа экрана, за свои кнопки. */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink pb-[env(safe-area-inset-bottom)] after:absolute after:inset-x-0 after:top-full after:h-40 after:bg-ink lg:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {tabs.map((id) => (
            <Link
              key={id}
              href={id === "home" ? `/${lang}` : `/${lang}/${id}`}
              aria-current={current === id ? "page" : undefined}
              onClick={id === "booking" ? () => setLifts(lifts + 1) : undefined}
              className={`${item} ${current === id ? `${here} text-gold-light` : "text-mist"}`}
            >
              {id === "booking" ? (
                // Главное действие: круглая золотая кнопка над панелью. На странице брони вокруг неё появляется кольцо.
                <span className={`-mt-9 flex size-15 items-center justify-center rounded-full bg-gold text-ink transition-shadow duration-300 ${current === id ? "shadow-[0_0_0_3px_var(--color-ink),0_0_0_5px_var(--color-gold-light),0_0_30px_4px_rgb(236_212_163/0.45)]" : "shadow-[0_0_0_4px_var(--color-ink),0_0_24px_2px_rgb(236_212_163/0.32)]"}`}>
                  <Icon size="size-8">
                    <Cloche lifts={lifts} />
                  </Icon>
                </span>
              ) : (
                <Icon>{icons[id]}</Icon>
              )}
              {nav[id]}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => sheet.current?.showModal()}
            className={`${item} ${inSheet.some((id) => id === current) ? `${here} text-gold-light` : "text-mist"}`}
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
