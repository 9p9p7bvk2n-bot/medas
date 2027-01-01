import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { privacy } from "@content/privacy";
import { Example } from "@/components/Example";
import { dict, fill, isLang } from "@/i18n";
import { dayCount } from "@/i18n/format";
import { getRetentionDays } from "@/lib/server/settings";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dict(lang).nav.privacy } : {};
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dict(lang);
  const days = dayCount(await getRetentionDays(), lang);
  return (
    <div className="wrap pt-24 pb-20 lg:pt-36">
      <h1 className="h-section text-gold-light">{t.nav.privacy}</h1>
      {privacy.example && (
        <p className="mt-5 max-w-[38rem]">
          <Example show t={t} className="mr-2" />
          {t.privacy.draft}
        </p>
      )}
      <div className="mt-10 max-w-[42rem] space-y-8">
        {privacy.parts.map((part) => (
          <section key={part.title.ru} className="border-t border-line pt-6">
            <h2 className="text-2xl">{part.title[lang]}</h2>
            <p className="mt-2 text-mist">{fill(part.text[lang], { days })}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
