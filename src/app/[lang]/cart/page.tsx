import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dishes } from "@content/menu";
import { CartView } from "@/components/CartView";
import { dict, isLang } from "@/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/cart">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dict(lang).nav.cart } : {};
}

export default async function CartPage({ params }: PageProps<"/[lang]/cart">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dict(lang);
  return (
    <div className="wrap pt-24 pb-20 lg:pt-36">
      <h1 className="text-[clamp(3rem,13vw,6rem)] leading-[0.95] text-gold-light">{t.nav.cart}</h1>
      <CartView
        lang={lang}
        dishes={dishes.map((d) => ({ id: d.id, name: d.name[lang], price: d.price, photo: d.photo }))}
        t={{ menu: t.menu, cart: t.cart }}
        menuLabel={t.home.seeMenu}
      />
    </div>
  );
}
