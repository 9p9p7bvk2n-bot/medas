import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { restaurant } from "@content/restaurant";
import { floors, hall } from "@content/tables";
import { BookingForm } from "@/components/BookingForm";
import { Example } from "@/components/Example";
import { dict, isLang } from "@/i18n";
import { getTables } from "@/lib/server/tables";

export async function generateMetadata({ params }: PageProps<"/[lang]/booking">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dict(lang).home.book } : {};
}

export default async function BookingPage({ params }: PageProps<"/[lang]/booking">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dict(lang);
  const { open, close, example } = restaurant.hours;
  return (
    <div className="wrap pt-24 pb-20 lg:pt-36">
      <h1 className="text-[clamp(2.75rem,12vw,5.5rem)] leading-[0.98] text-gold-light">{t.home.book}</h1>
      <p className="mt-5 mb-10 max-w-[34rem] text-mist">{t.booking.intro}</p>
      <BookingForm
        lang={lang}
        t={{ ...t.booking, hall: t.hall.label }}
        tables={await getTables()}
        floors={floors}
        hours={{ open, close }}
        notes={{
          hours: example && <p className="mt-3 text-base text-mist">{t.home.hours}: {open}–{close} <Example show t={t} className="ml-1" /></p>,
          hall: <Example show={hall.example} t={t} />,
        }}
      />
    </div>
  );
}
