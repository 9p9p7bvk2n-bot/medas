import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { categories, dishes } from "@content/menu";
import { CartBar } from "@/components/CartBar";
import { CategoryNav } from "@/components/CategoryNav";
import { Example } from "@/components/Example";
import { Stepper } from "@/components/Stepper";
import { dict, isLang } from "@/i18n";
import { price } from "@/i18n/format";
import { priceList } from "@/lib/menu";

export async function generateMetadata({ params }: PageProps<"/[lang]/menu">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = dict(lang);
  return { title: t.nav.menu, description: t.menu.description };
}

export default async function MenuPage({ params }: PageProps<"/[lang]/menu">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dict(lang);
  const groups = categories
    .map((c) => ({ id: c.id, name: c.name[lang], dishes: dishes.filter((d) => d.category === c.id) }))
    .filter((c) => c.dishes.length);

  return (
    <>
      <div className="wrap pt-24 pb-8 lg:pt-36 lg:pb-12">
        <h1 className="text-[clamp(3.5rem,16vw,7rem)] leading-[0.95] text-gold-light">{t.nav.menu}</h1>
        <p className="mt-4 max-w-[34rem] text-mist">{t.menu.description}</p>
      </div>

      <CategoryNav items={groups.map(({ id, name }) => ({ id, name }))} label={t.menu.sections} />

      <div className="wrap pb-32">
        {groups.map((c, groupIndex) => (
          <section key={c.id} id={c.id} className="scroll-mt-14 pt-12 lg:pt-20">
            <h2 className="h-section">{c.name}</h2>
            <ul className="mt-7 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-16">
              {c.dishes.map((d, i) => (
                <li key={d.id} id={d.id} className="flex scroll-mt-20 flex-col">
                  <div className="relative aspect-[5/4] overflow-hidden bg-night">
                    <Image
                      src={d.photo}
                      alt={d.name[lang]}
                      fill
                      placeholder="blur"
                      loading={groupIndex === 0 && i === 0 ? "eager" : "lazy"}
                      sizes="(width >= 64rem) 24rem, (width >= 40rem) 50vw, 100vw"
                      className="object-cover"
                    />
                    <Example show={d.example} t={t} className="absolute top-3 left-3" />
                  </div>
                  <h3 className="mt-5 text-3xl leading-tight">{d.name[lang]}</h3>
                  <p className="mt-2">{d.about[lang]}</p>
                  <p className="mt-2 text-base leading-snug text-mist">
                    {t.menu.contents}: {d.contents[lang]}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-4 pt-5">
                    <p className="text-lg text-gold-light tabular-nums">{price(d.price, lang)}</p>
                    <Stepper id={d.id} name={d.name[lang]} t={t.menu} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <CartBar lang={lang} prices={priceList()} label={t.nav.cart} />
    </>
  );
}
