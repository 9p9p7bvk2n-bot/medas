import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { places } from "@content/places";
import { restaurant } from "@content/restaurant";
import { ButtonLink } from "@/components/Button";
import { Example } from "@/components/Example";
import { dict, fill, isLang } from "@/i18n";
import { tableCount } from "@/i18n/format";
import { getTables } from "@/lib/server/tables";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dict(lang).nav.about } : {};
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dict(lang);
  const { about } = restaurant;
  const tables = await getTables();
  const count = (floor?: number) => tableCount(tables.filter((x) => !floor || x.floor === floor).length, lang);

  return (
    <div className="pt-24 pb-20 lg:pt-36">
      <div className="wrap">
        <h1 className="text-[clamp(2.75rem,12vw,5.5rem)] leading-[0.98] text-gold-light">{t.nav.about}</h1>
        <p className="mt-6 max-w-[38rem] text-xl leading-relaxed">{about.text[lang]}</p>
        <Example show={about.example} t={t} className="mt-4" />
      </div>

      <figure className="wrap mt-12">
        <Image src={places.hall.photo} alt="" placeholder="blur" sizes="(min-width: 76rem) 71rem, 100vw" className="aspect-4/3 w-full object-cover lg:aspect-21/9" />
        {places.hall.example && (
          <figcaption className="mt-3">
            <Example show t={t} />
          </figcaption>
        )}
      </figure>

      <div className="wrap mt-14 grid gap-10 lg:grid-cols-3 lg:gap-14">
        {about.parts.map((part) => (
          <section key={part.title.ru} className="border-t border-line pt-6">
            <h2 className="text-3xl">{part.title[lang]}</h2>
            <p className="mt-3 text-mist">{part.text[lang]}</p>
            <Example show={about.example} t={t} className="mt-3" />
          </section>
        ))}
        <section className="border-t border-line pt-6">
          <h2 className="text-3xl">{t.about.hallTitle}</h2>
          <p className="mt-3 text-mist">{fill(t.about.hallText, { tables: count(), first: count(1), second: count(2) })}</p>
        </section>
      </div>

      <div className="wrap mt-12 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={`/${lang}/booking`}>{t.home.book}</ButtonLink>
        <ButtonLink href={`/${lang}/menu`} kind="line">
          {t.home.seeMenu}
        </ButtonLink>
      </div>
    </div>
  );
}
