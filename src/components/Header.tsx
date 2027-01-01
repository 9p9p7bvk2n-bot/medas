import Link from "next/link";
import type { Lang } from "@content/types";
import { restaurant } from "@content/restaurant";
import type { Dictionary } from "@/i18n/ru";
import { CartCount, type Prices } from "./CartCount";
import { LangSwitch } from "./LangSwitch";

export function Header({ lang, t, prices }: { lang: Lang; t: Dictionary; prices: Prices }) {
  const links = (["menu", "events", "about", "contacts", "cart"] as const).map((id) => ({ id, label: t.nav[id] }));
  return (
    <header className="absolute inset-x-0 top-0 z-20 bg-linear-to-b from-ink/90 via-ink/60 to-transparent lg:pb-8">
      <div className="wrap flex h-16 items-center justify-between gap-6 lg:h-20">
        <Link href={`/${lang}`} className="flex min-h-11 items-center font-display text-2xl text-gold-light">
          {restaurant.name[lang]}
        </Link>
        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <Link key={l.id} href={`/${lang}/${l.id}`} className="py-2 text-ivory/90 transition-colors duration-300 hover:text-gold-light">
              {l.label}
              {l.id === "cart" && <CartCount prices={prices} className="ml-2" />}
            </Link>
          ))}
          <Link href={`/${lang}/booking`} className="rounded-sm border border-gold/60 bg-ink/80 px-5 py-2 text-gold-light transition-colors duration-300 hover:bg-gold hover:text-ink">
            {t.home.book}
          </Link>
        </nav>
        <LangSwitch lang={lang} label={t.nav.language} />
      </div>
    </header>
  );
}
