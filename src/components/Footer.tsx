import Link from "next/link";
import type { Lang } from "@content/types";
import { restaurant } from "@content/restaurant";
import type { Dictionary } from "@/i18n/ru";

export function Footer({ lang, t }: { lang: Lang; t: Dictionary }) {
  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-6 text-sm text-mist">
        <p>
          {restaurant.name[lang]}, {restaurant.city[lang]}
        </p>
        <Link href={`/${lang}/privacy`} className="flex min-h-11 items-center underline decoration-line underline-offset-4 hover:text-gold-light">
          {t.nav.privacy}
        </Link>
      </div>
    </footer>
  );
}
