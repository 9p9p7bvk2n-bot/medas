import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentProps } from "react";
import { dishes } from "@content/menu";
import { places } from "@content/places";
import { restaurant } from "@content/restaurant";
import { tables } from "@content/tables";
import { Arch } from "@/components/Arch";
import { ButtonLink, TextLink } from "@/components/Button";
import { Example } from "@/components/Example";
import { FloorPlan } from "@/components/FloorPlan";
import { dict, isLang } from "@/i18n";
import { price } from "@/i18n/format";

/** Метка «Пример» отдельной строкой под данными. */
function Note(props: ComponentProps<typeof Example>) {
  return props.show ? (
    <span className="mt-1 block">
      <Example {...props} />
    </span>
  ) : null;
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dict(lang);
  const { address, phone, hours, about } = restaurant;
  const to = (section: string) => `/${lang}/${section}`;

  return (
    <>
      <section className="relative isolate flex min-h-[calc(100svh-6.5rem)] flex-col justify-end overflow-hidden lg:min-h-[calc(100svh-2.5rem)]">
        <Image
          src={places.hero.photo}
          alt=""
          fill
          preload
          fetchPriority="high"
          placeholder="blur"
          sizes="100vw"
          className="settle -z-20 object-cover object-[50%_42%] lg:object-[50%_58%]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/60 via-35% to-ink/5" />
        <div className="wrap pt-28 pb-8 lg:pb-16">
          <Example show={places.hero.example} t={t} className="rise" />
          <h1 className="rise mt-3 -ml-[0.04em] text-[clamp(5rem,26vw,13rem)] leading-[0.86] text-gold-light">
            {restaurant.name[lang]}
          </h1>
          <p className="rise mt-4 text-lg text-ivory" style={{ animationDelay: "0.15s" }}>
            {t.home.lead}
          </p>
          <div className="rise mt-6 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "0.3s" }}>
            <ButtonLink href={to("booking")}>{t.home.book}</ButtonLink>
            <ButtonLink href={to("menu")} kind="line">
              {t.home.seeMenu}
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="wrap grid items-center gap-10 py-20 lg:grid-cols-2 lg:gap-20 lg:py-32">
        <Arch className="reveal mx-auto aspect-[4/5] w-full max-w-md">
          <Image src={places.hall.photo} alt="" fill sizes="(width >= 64rem) 28rem, 100vw" className="object-cover object-[62%_50%]" />
          <Example show={places.hall.example} t={t} className="absolute bottom-4 left-4" />
        </Arch>
        <div className="reveal">
          <h2 className="h-section">{t.home.aboutTitle}</h2>
          <p className="mt-6 max-w-[34rem] text-mist">{about.text[lang]}</p>
          <Example show={about.example} t={t} className="mt-4" />
          <p className="mt-4">
            <TextLink href={to("about")}>{t.home.aboutLink}</TextLink>
          </p>
        </div>
      </section>

      <section className="py-4 lg:py-12">
        <div className="wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 className="h-section">{t.home.menuTitle}</h2>
          <TextLink href={to("menu")}>{t.home.menuLink}</TextLink>
        </div>
        <ul className="no-scrollbar mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 md:scroll-px-10 md:px-10 lg:mx-auto lg:grid lg:max-w-[76rem] lg:grid-cols-5 lg:gap-5">
          {dishes
            .filter((d) => d.onHome)
            .sort((a, b) => a.onHome! - b.onHome!)
            .map((d) => (
              <li key={d.id} className="w-[74vw] max-w-72 shrink-0 snap-start lg:w-auto">
                <Link href={`${to("menu")}#${d.id}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-night">
                  <Image src={d.photo} alt={d.name[lang]} fill sizes="(width >= 64rem) 15rem, 74vw" className="object-cover transition-transform duration-700 ease-calm group-hover:scale-[1.03]" />
                  <Example show={d.example} t={t} className="absolute top-3 left-3" />
                </div>
                <h3 className="mt-4 text-2xl leading-tight">{d.name[lang]}</h3>
                <p className="mt-1 text-base leading-snug text-mist">{d.about[lang]}</p>
                <p className="mt-2 text-gold-light">{price(d.price, lang)}</p>
                </Link>
              </li>
            ))}
        </ul>
      </section>

      <section className="wrap grid items-center gap-10 py-20 lg:grid-cols-2 lg:gap-20 lg:py-32">
        <div className="reveal">
          <h2 className="h-section">{t.home.hallTitle}</h2>
          <p className="mt-5 max-w-[34rem] text-mist">{t.home.hallText}</p>
          <div className="mt-8 hidden lg:block">
            <ButtonLink href={to("booking")}>{t.home.hallLink}</ButtonLink>
          </div>
        </div>
        <div className="reveal">
          <FloorPlan lang={lang} label={t.home.hallAlt} className="mx-auto w-full max-w-md" />
          <p className="mx-auto mt-3 max-w-md">
            <Example show={tables.some((x) => x.example)} t={t} />
          </p>
          <div className="mt-6 lg:hidden">
            <ButtonLink href={to("booking")} className="w-full">
              {t.home.hallLink}
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-night">
        <div className="wrap reveal flex flex-col gap-8 py-16 lg:flex-row lg:items-center lg:justify-between lg:py-20">
          <div>
            <h2 className="h-section">{t.home.deliveryTitle}</h2>
            <p className="mt-5 max-w-[36rem] text-mist">{t.home.deliveryText}</p>
          </div>
          <ButtonLink href={to("menu")} kind="line" className="shrink-0">
            {t.home.deliveryLink}
          </ButtonLink>
        </div>
      </section>

      <section className="relative isolate flex min-h-[34rem] flex-col justify-end overflow-hidden lg:min-h-[40rem]">
        <Image src={places.banquet.photo} alt="" fill sizes="100vw" className="-z-20 object-cover object-[78%_50%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/65 via-45% to-ink/10" />
        <div className="wrap reveal py-16">
          <Example show={places.banquet.example} t={t} />
          <h2 className="h-section mt-3">{t.home.eventsTitle}</h2>
          <p className="mt-5 max-w-[36rem]">{t.home.eventsText}</p>
          <p className="mt-4">
            <TextLink href={to("events")}>{t.home.eventsLink}</TextLink>
          </p>
        </div>
      </section>

      <section className="wrap py-20 lg:py-28">
        <h2 className="h-section reveal">{t.home.contactsTitle}</h2>
        <dl className="mt-8 grid gap-x-10 lg:grid-cols-3">
          <div className="border-t border-line py-5">
            <dt className="text-sm text-mist">{t.home.address}</dt>
            <dd className="mt-1 text-xl">
              {restaurant.city[lang]}, {address.text[lang]}
              <Note show={address.example} t={t} />
            </dd>
          </div>
          <div className="border-t border-line py-5">
            <dt className="text-sm text-mist">{t.home.phone}</dt>
            <dd className="mt-1 text-xl">
              {phone.example ? (
                phone.text
              ) : (
                <a href={`tel:${phone.text.replace(/[^+\d]/g, "")}`} className="text-gold-light">
                  {phone.text}
                </a>
              )}
              <Note show={phone.example} t={t} />
            </dd>
          </div>
          <div className="border-t border-line py-5">
            <dt className="text-sm text-mist">{t.home.hours}</dt>
            <dd className="mt-1 text-xl">
              {hours.open}–{hours.close}, {t.home.everyDay}
              <Note show={hours.example} t={t} />
            </dd>
          </div>
        </dl>
      </section>
    </>
  );
}
