import { lang as rootLang } from "next/root-params";
import { ButtonLink } from "@/components/Button";
import { defaultLang, dict, isLang } from "@/i18n";

export default async function NotFound() {
  const value = await rootLang();
  const lang = isLang(value) ? value : defaultLang;
  const t = dict(lang);
  return (
    <section className="wrap flex min-h-[80svh] flex-col items-start justify-center pt-24 pb-16">
      <h1 className="h-section">{t.notFound.title}</h1>
      <p className="mt-4 text-mist">{t.notFound.text}</p>
      <ButtonLink href={`/${lang}`} kind="line" className="mt-8">
        {t.ticket.home}
      </ButtonLink>
    </section>
  );
}
