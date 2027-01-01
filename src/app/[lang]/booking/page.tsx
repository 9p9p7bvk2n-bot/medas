import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hall } from "@/components/Hall";
import { dict, isLang } from "@/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/booking">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dict(lang).home.book } : {};
}

/** Пока только схема зала. Выбор даты и стола появится вместе с базой данных. */
export default async function BookingPage({ params }: PageProps<"/[lang]/booking">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dict(lang);
  return (
    <div className="wrap grid grid-cols-1 items-start gap-8 pt-24 pb-20 lg:grid-cols-2 lg:gap-20 lg:pt-36">
      <div>
        <h1 className="text-[clamp(2.75rem,12vw,5.5rem)] leading-[0.98] text-gold-light">{t.home.book}</h1>
        <p className="mt-6 max-w-[34rem] border-l-2 border-garnet pl-4 text-garnet">{t.booking.soon}</p>
      </div>
      <Hall lang={lang} t={t} />
    </div>
  );
}
