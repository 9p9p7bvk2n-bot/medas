"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { langs, type Lang } from "@content/types";

const short: Record<Lang, string> = { ru: "РУ", uz: "OʻZ", en: "EN" };
const full: Record<Lang, string> = { ru: "Русский", uz: "Oʻzbekcha", en: "English" };

function remember(lang: Lang) {
  document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax`;
}

type Props = { lang: Lang; label: string };

export function LangSwitch(props: Props) {
  return (
    <Suspense fallback={<Links {...props} rest="" />}>
      <CurrentLinks {...props} />
    </Suspense>
  );
}

/** Переключает язык, оставляя гостя на той же странице. */
function CurrentLinks(props: Props) {
  return <Links {...props} rest={usePathname().split("/").slice(2).join("/")} />;
}

function Links({ lang, label, rest }: Props & { rest: string }) {
  return (
    <nav aria-label={label} className="-mr-2.5 flex text-sm">
      {langs.map((code) => (
        <Link
          key={code}
          href={`/${code}${rest ? `/${rest}` : ""}`}
          hrefLang={code}
          lang={code}
          title={full[code]}
          aria-current={code === lang ? "true" : undefined}
          onClick={() => remember(code)}
          className={`flex min-h-11 min-w-11 items-center justify-center px-2 transition-colors duration-300 ${
            code === lang ? "text-gold-light underline decoration-gold underline-offset-8" : "text-ivory/80 hover:text-gold-light"
          }`}
        >
          {short[code]}
        </Link>
      ))}
    </nav>
  );
}
