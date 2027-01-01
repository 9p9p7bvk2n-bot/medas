import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import { connection } from "next/server";
import { Suspense } from "react";
import { floors } from "@content/tables";
import { ButtonLink } from "@/components/Button";
import { CancelBooking } from "@/components/CancelBooking";
import { defaultLang, dict, isLang } from "@/i18n";
import { longDate } from "@/i18n/format";
import { bookingMinutes } from "@/lib/booking";
import { db } from "@/lib/server/db";
import { hashToken, isToken } from "@/lib/ticket";
import { formatTime, tashkentClock } from "@/lib/time";

async function currentLang() {
  const lang = await rootLang();
  return isLang(lang) ? lang : defaultLang;
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: dict(await currentLang()).ticket.title, referrer: "no-referrer" };
}

/** Личная страница гостя. Открывается только по секретной ссылке, телефон здесь не показываем. */
export default async function TicketPage({ params }: PageProps<"/[lang]/booking/[token]">) {
  const t = dict(await currentLang()).ticket;
  return (
    <div className="wrap min-h-[80svh] pt-24 pb-20 lg:pt-36">
      <Suspense fallback={<p className="text-mist">{t.loading}</p>}>
        <Ticket params={params} />
      </Suspense>
    </div>
  );
}

type Row = { starts_at: string; ends_at: string; guests: number; name: string; status: string; table_id: number; dining_tables: { floor: number } | null };

async function findBooking(token: string) {
  const { data, error } = await db()
    .from("bookings")
    .select("starts_at, ends_at, guests, name, status, table_id, dining_tables (floor)")
    .eq("link_hash", hashToken(token))
    .maybeSingle<Row>();
  if (error) {
    console.error("Бронь не открылась:", error.code, error.message);
    return "error";
  }
  const now = Date.now();
  return data && { data, started: Date.parse(data.starts_at) <= now, ended: Date.parse(data.ends_at) <= now };
}

async function Ticket({ params }: Pick<PageProps<"/[lang]/booking/[token]">, "params">) {
  const { token } = await params;
  const lang = await currentLang();
  const t = dict(lang).ticket;
  if (!isToken(token)) notFound();
  // Бронь читаем только по запросу гостя, страница с ней заранее не готовится и не сохраняется.
  await connection();

  const found = await findBooking(token);
  if (found === "error") return <p className="text-garnet">{t.error}</p>;
  if (!found) notFound();
  const { data, started, ended } = found;

  const at = tashkentClock(Date.parse(data.starts_at));
  const floor = floors.find((f) => f.id === data.dining_tables?.floor)?.name[lang];
  const active = data.status === "new" || data.status === "confirmed";
  const over = data.status === "no_show" || ended;
  const status =
    data.status === "cancelled" ? t.cancelled : over ? t.done : data.status === "arrived" ? t.arrived : data.status === "confirmed" ? t.confirmed : t.new;
  const canCancel = active && !started;
  const rows = [
    [t.when, `${longDate(at.date, lang)}, ${formatTime(at.minutes)}–${formatTime(at.minutes + bookingMinutes)}`],
    [t.table, `${data.table_id}${floor ? `, ${floor}` : ""}`],
    [t.guests, String(data.guests)],
    [t.name, data.name],
  ];
  return (
    <>
      <h1 className="text-[clamp(2.75rem,12vw,5.5rem)] leading-[0.98] text-gold-light">{t.title}</h1>
      <p className="mt-5 max-w-[34rem] text-xl leading-snug">{status}</p>
      <dl className="mt-8 max-w-xl border-b border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="border-t border-line py-4">
            <dt className="text-sm text-mist">{label}</dt>
            <dd className="mt-0.5 text-xl break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {active && !over && <p className="mt-8 max-w-[34rem]">{t.keep}</p>}
      {canCancel && (
        <>
          <p className="mt-3 max-w-[34rem] text-mist">{t.change}</p>
          <CancelBooking token={token} t={t} />
        </>
      )}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={`/${lang}`}>{t.home}</ButtonLink>
        <ButtonLink href={`/${lang}/contacts`} kind="line">
          {dict(lang).nav.contacts}
        </ButtonLink>
      </div>
    </>
  );
}
