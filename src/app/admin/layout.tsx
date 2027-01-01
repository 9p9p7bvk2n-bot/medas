import type { Metadata, Viewport } from "next";
import { restaurant } from "@content/restaurant";
import { TableArtDefs } from "@/components/TableArt";
import { fonts } from "../fonts";
import "../globals.css";

export const viewport: Viewport = { themeColor: "#0c1210", viewportFit: "cover" };
export const metadata: Metadata = { title: `${restaurant.name.ru} · Панель`, robots: { index: false, follow: false }, referrer: "same-origin" };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="ru" className={fonts}>
      <body>
        <TableArtDefs />
        {children}
      </body>
    </html>
  );
}
