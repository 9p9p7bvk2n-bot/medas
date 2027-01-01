import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import { dict, isLang, soonSections, type Section } from "@/i18n";

const isSection = (v: string): v is Section => (soonSections as readonly string[]).includes(v);

export function generateStaticParams() {
  return soonSections.map((section) => ({ section }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[section]">): Promise<Metadata> {
  const { lang, section } = await params;
  if (!isLang(lang) || !isSection(section)) return {};
  return { title: dict(lang).nav[section] };
}

/** Временная страница: разделы появятся после того, как утвердим стиль главной. */
export default async function SectionPage({ params }: PageProps<"/[lang]/[section]">) {
  const { lang, section } = await params;
  if (!isLang(lang) || !isSection(section)) notFound();
  const t = dict(lang);
  return (
    <section className="wrap flex min-h-[80svh] flex-col items-start justify-center pt-24 pb-16">
      <h1 className="h-section">{t.nav[section]}</h1>
      <p className="mt-6 text-xl text-gold-light">{t.soon.title}</p>
      <p className="mt-2 max-w-[34rem] text-mist">{t.soon.text}</p>
      <ButtonLink href={`/${lang}`} kind="line" className="mt-8">
        {t.soon.back}
      </ButtonLink>
    </section>
  );
}
