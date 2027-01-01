import { NextResponse, type NextRequest } from "next/server";
import { langs, type Lang } from "@content/types";

/** Гость без языка в адресе попадает на свой язык: выбранный раньше или язык телефона. */
function pickLang(request: NextRequest): Lang {
  const isLang = (v: string | undefined): v is Lang => (langs as readonly string[]).includes(v ?? "");
  const saved = request.cookies.get("lang")?.value;
  if (isLang(saved)) return saved;
  for (const part of (request.headers.get("accept-language") ?? "").split(",")) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (isLang(code)) return code;
  }
  return "ru";
}

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const first = url.pathname.split("/")[1];
  // Панель сотрудников на одном языке, в адресе её язык не нужен.
  if (first === "admin" || (langs as readonly string[]).includes(first)) return;
  url.pathname = `/${pickLang(request)}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/|api/|.*\\..*).*)"],
};
