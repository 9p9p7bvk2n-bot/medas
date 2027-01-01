import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { restaurant } from "@content/restaurant";
import { ButtonLink } from "@/components/Button";
import { ContactDetails } from "@/components/ContactDetails";
import { dict, isLang } from "@/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/contacts">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dict(lang).nav.contacts } : {};
}

export default async function ContactsPage({ params }: PageProps<"/[lang]/contacts">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dict(lang);
  return (
    <div className="wrap min-h-[80svh] pt-24 pb-20 lg:pt-36">
      <h1 className="text-[clamp(2.75rem,12vw,5.5rem)] leading-[0.98] text-gold-light">{t.nav.contacts}</h1>
      <ContactDetails lang={lang} t={t} />
      {restaurant.address.example && (
        <p className="mt-4 flex min-h-44 items-center justify-center border border-dashed border-line bg-night px-6 text-center text-mist">{t.contacts.map}</p>
      )}
      <ButtonLink href={`/${lang}/booking`} className="mt-10 w-full sm:w-auto">
        {t.home.book}
      </ButtonLink>
    </div>
  );
}
