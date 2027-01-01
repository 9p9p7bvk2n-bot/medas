import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { langs } from "@content/types";
import { restaurant } from "@content/restaurant";
import { ArchDefs } from "@/components/Arch";
import { BottomBar } from "@/components/BottomBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TableArtDefs } from "@/components/TableArt";
import { dict, isLang } from "@/i18n";
import { fonts } from "../fonts";
import "../globals.css";

export const viewport: Viewport = { themeColor: "#0c1210", viewportFit: "cover" };

export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = dict(lang);
  const name = restaurant.name[lang];
  return {
    title: { default: `${name} · ${t.home.title}`, template: `%s · ${name}` },
    description: t.home.description,
    // Пока на сайте примеры, поисковики его не показывают.
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dict(lang);
  return (
    <html lang={lang} data-scroll-behavior="smooth" className={fonts}>
      <body className="pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0">
        <ArchDefs />
        <TableArtDefs />
        <p className="bg-garnet-deep px-4 py-2 text-center text-sm leading-snug text-garnet">{t.demo}</p>
        <div className="relative">
          <Header lang={lang} t={t} />
          <main>{children}</main>
        </div>
        <Footer lang={lang} t={t} />
        <BottomBar lang={lang} nav={t.nav} />
      </body>
    </html>
  );
}
