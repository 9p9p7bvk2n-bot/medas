"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import type { Lang } from "@content/types";
import { places, zones, type Floor, type Table } from "@content/tables";
import { fill } from "@/i18n";
import { dateParts, longDate } from "@/i18n/format";
import type { Dictionary } from "@/i18n/ru";
import { bookingMinutes, checkBooking, daySlots, isPast, maxComment, maxDaysAhead, maxName, overlaps, type Day, type Hours, type Refusal } from "@/lib/booking";
import { book } from "@/lib/server/book";
import { addDays, formatTime } from "@/lib/time";
import { FloorPlan } from "./FloorPlan";
import { TableArt, type TableState } from "./TableArt";
import { FloorTabs } from "./FloorTabs";
import { TableCard } from "./TableCard";

const refreshEvery = 60_000;
const renewTicketAfter = 60 * 60_000;

/** В каком месте формы показать ошибку. */
const place: Record<Refusal, string> = {
  date: "date", time: "time", past: "time", guests: "guests", table: "table", taken: "table", seats: "table",
  name: "name", phone: "phone", comment: "comment", consent: "consent", limit: "form", expired: "form", server: "form",
};

const chip =
  "flex cursor-pointer items-center justify-center rounded-sm border text-center transition-colors duration-300 border-line text-ivory hover:border-gold peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-gold-light peer-disabled:cursor-not-allowed peer-disabled:border-transparent peer-disabled:text-mist/60 peer-disabled:line-through";
const input = "mt-2 block w-full rounded-sm border border-line bg-night px-4 py-3.5 text-ivory placeholder:text-mist/70 focus:border-gold focus:outline-none aria-invalid:border-garnet";

function Part({ id, title, error, children }: { id: string; title: string; error?: string; children: ReactNode }) {
  return (
    <fieldset id={`part-${id}`} aria-describedby={error ? `error-${id}` : undefined} className="min-w-0 scroll-mt-6 border-t border-line pt-7">
      <legend className="float-left mb-4 w-full font-display text-3xl">{title}</legend>
      <div className="clear-both">{children}</div>
      <Problem id={id} text={error} />
    </fieldset>
  );
}

function Problem({ id, text }: { id: string; text?: string }) {
  return (
    <p id={`error-${id}`} role="alert" className={text ? "mt-3 text-garnet" : "hidden"}>
      {text}
    </p>
  );
}

export function BookingForm({ lang, t, tables, floors, hours, notes }: {
  lang: Lang;
  t: Dictionary["booking"] & { hall: string };
  tables: Table[];
  floors: Floor[];
  hours: Hours;
  notes: { hours: ReactNode; hall: ReactNode };
}) {
  const router = useRouter();
  const [day, setDay] = useState<Day | null>(null);
  const [failed, setFailed] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<number | null>(null);
  const [guests, setGuests] = useState(2);
  const [tableId, setTableId] = useState<number | null>(null);
  // Стол, на который нажали: его карточка открыта, но сам он ещё не выбран.
  const [aimed, setAimed] = useState<number | null>(null);
  const [problem, setProblem] = useState<Refusal | null>(null);
  const [sending, startSending] = useTransition();
  const lastRequest = useRef(0);
  const chosenDate = useRef<string | null>(null);
  const ticket = useRef({ value: "", at: 0 });
  const form = useRef<HTMLFormElement>(null);

  const load = useCallback(async (wanted: string | null) => {
    const request = ++lastRequest.current;
    try {
      const response = await fetch(`/api/availability${wanted ? `?date=${wanted}` : ""}`, { cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      const next: Day = await response.json();
      if (request !== lastRequest.current) return;
      if (Date.now() - ticket.current.at > renewTicketAfter) ticket.current = { value: next.ticket, at: Date.now() };
      setDay(next);
      setDate(next.shown);
      chosenDate.current = next.shown;
      setFailed(false);
    } catch {
      if (request === lastRequest.current) setFailed(true);
    }
  }, []);

  useEffect(() => {
    // Сразу при открытии и при возврате на страницу. Выбранный раньше день сохраняется.
    const first = setTimeout(() => load(chosenDate.current), 0);
    return () => clearTimeout(first);
  }, [load]);

  useEffect(() => {
    if (!date) return;
    // Раз в минуту: чужие брони появляются на схеме сами.
    const refresh = () => document.visibilityState === "visible" && void load(date);
    const timer = setInterval(refresh, refreshEvery);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [date, load]);

  if (!day || !date) {
    return (
      <div className="flex min-h-[50svh] flex-col items-start gap-4 border-t border-line pt-7" aria-live="polite">
        <p className={failed ? "text-garnet" : "text-mist"}>{failed ? t.loadError : t.loading}</p>
        {failed && (
          <button type="button" onClick={() => load(date)} className="min-h-12 rounded-sm border border-gold/60 px-6 text-gold-light">
            {t.retry}
          </button>
        )}
      </div>
    );
  }

  const fresh = day.shown === date;
  const biggest = Math.max(...tables.map((x) => x.seats));
  // Закрытый рестораном стол для гостя просто занят.
  const busyAt = (x: Table, at: number) => x.closed || (fresh && day.busy.some(([table, start]) => table === x.id && overlaps(start, at)));
  const stateOf = (x: Table): Exclude<TableState, "soon" | "closed"> =>
    x.seats < guests ? "small" : x.closed || (time !== null && busyAt(x, time)) ? "busy" : x.id === tableId ? "picked" : "free";
  // Прошедшие часы не показываем, полностью занятые перечёркиваем.
  const slots = daySlots(hours).filter((at) => !isPast(date, at, day)).map((at) => ({
    at,
    off: !tables.some((x) => x.seats >= guests && !busyAt(x, at)),
  }));
  const timeOk = time !== null && slots.some((s) => s.at === time && !s.off);
  const table = tables.find((x) => x.id === tableId);
  const tableOk = table && stateOf(table) === "picked";
  const floorName = (x: Table) => floors.find((f) => f.id === x.floor)!.name[lang];
  const zoneOf = (x: Table) => (places[x.id] ? zones[places[x.id].zone][lang] : floorName(x));
  const describe = (x: Table) => `${fill(t.chosen, { n: x.id, floor: floorName(x), seats: x.seats })}. ${t[stateOf(x)]}. ${zoneOf(x)}`;
  const card = tables.find((x) => x.id === aimed);
  const cardState = card && stateOf(card);
  const errorAt = (id: string) => (problem && place[problem] === id ? t.errors[problem] : undefined);

  function show(reason: Refusal) {
    setProblem(reason);
    requestAnimationFrame(() => {
      const at = place[reason];
      const field = form.current?.querySelector<HTMLElement>(`[name="${at}"]`);
      if (at === "name" || at === "phone" || at === "comment" || at === "consent") field?.focus();
      else document.getElementById(at === "form" ? "error-form" : `part-${at}`)?.scrollIntoView({ block: at === "form" ? "center" : "start" });
    });
  }

  function aim(x: Table, byKeyboard: boolean) {
    setAimed(x.id === aimed ? null : x.id);
    setProblem(null);
    // С клавиатуры сразу переходим к кнопке в карточке.
    if (byKeyboard && x.id !== aimed) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(".table-card button")?.focus());
  }

  function closeCard() {
    const from = [...(form.current?.querySelectorAll<SVGElement>(`[data-table="${aimed}"]`) ?? [])][0];
    if (document.activeElement?.closest(".table-card")) from?.focus({ preventScroll: true });
    setAimed(null);
  }

  function pickDate(next: string) {
    setDate(next);
    setProblem(null);
    void load(next);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !day) return;
    const data = new FormData(event.currentTarget);
    const request = {
      date,
      time: timeOk ? time : null,
      guests,
      table: tableOk ? tableId : null,
      name: data.get("name"),
      phone: data.get("phone"),
      comment: data.get("comment"),
      consent: data.get("consent") === "on",
      website: data.get("website"),
      ticket: ticket.current.value,
      lang,
    };
    const checked = checkBooking(request, hours, day);
    if (!checked.ok) return show(checked.reason);

    setProblem(null);
    startSending(async () => {
      try {
        const result = await book(request);
        if (result.ok) {
          // Стол сбрасываем: если гость вернётся назад, форма не предложит тот же стол ещё раз.
          startSending(() => {
            setTableId(null);
            setAimed(null);
            router.push(`/${lang}/booking/${result.token}`);
          });
          return;
        }
        await load(date);
        show(result.reason);
      } catch {
        show("server");
      }
    });
  }

  return (
    <form ref={form} onSubmit={submit} onInput={() => setProblem(null)} noValidate className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-x-20">
      <div className="min-w-0 space-y-10">
        <Part id="date" title={t.date} error={errorAt("date")}>
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible xl:grid-cols-7">
            {Array.from({ length: maxDaysAhead + 1 }, (_, i) => {
              const value = addDays(day.date, i);
              const p = dateParts(value, lang);
              const off = daySlots(hours).every((at) => isPast(value, at, day));
              return (
                <div key={value} className="relative shrink-0">
                  <input type="radio" name="date" id={`date-${value}`} checked={date === value} disabled={off} onChange={() => pickDate(value)} className="peer sr-only" />
                  <label htmlFor={`date-${value}`} className={`${chip} min-h-19 min-w-19 flex-col px-3 leading-tight lg:min-w-0 lg:px-1`}>
                    <span className="text-sm opacity-80 lg:text-xs">{i === 0 ? t.today : i === 1 ? t.tomorrow : p.weekday}</span>
                    <span className="font-display text-2xl">{p.day}</span>
                    <span className="text-xs opacity-80">{p.month}</span>
                  </label>
                </div>
              );
            })}
          </div>
        </Part>

        <Part id="time" title={t.time} error={errorAt("time")}>
          <div className={`grid grid-cols-4 gap-2 transition-opacity duration-300 sm:grid-cols-5 ${fresh ? "" : "opacity-50"}`}>
            {slots.map(({ at, off }) => (
              <div key={at} className="relative">
                <input type="radio" name="time" id={`time-${at}`} checked={timeOk && time === at} disabled={off} onChange={() => { setTime(at); setProblem(null); }} className="peer sr-only" />
                <label htmlFor={`time-${at}`} className={`${chip} min-h-12 tabular-nums`}>
                  {formatTime(at)}
                </label>
              </div>
            ))}
          </div>
          {notes.hours}
        </Part>

        <Part id="guests" title={t.guests} error={errorAt("guests")}>
          <div className="flex w-44 items-center justify-between rounded-sm border border-line bg-night">
            <button type="button" aria-label={t.fewer} disabled={guests <= 1} onClick={() => setGuests(guests - 1)} className="size-13 text-2xl text-gold-light disabled:opacity-35">
              −
            </button>
            <output className="text-xl tabular-nums">{guests}</output>
            <button type="button" aria-label={t.more} disabled={guests >= biggest} onClick={() => setGuests(guests + 1)} className="size-13 text-2xl text-gold-light disabled:opacity-35">
              +
            </button>
          </div>
          <p className="mt-3 text-base text-mist">{fill(t.big, { n: biggest })}</p>
        </Part>
      </div>

      <div className="min-w-0">
        <Part id="table" title={t.table} error={errorAt("table") ?? (table && !tableOk ? fill(t.gone, { n: table.id }) : undefined)}>
          <p className={`mb-4 ${timeOk ? "text-mist" : "text-gold-light"}`}>{timeOk ? t.tap : t.needTime}</p>
          <div className={`transition-opacity duration-300 ${fresh ? "" : "opacity-50"}`}>
            <FloorTabs
              label={t.hall}
              floors={floors.map((f) => ({
                id: f.id,
                name: f.name[lang],
                note: fill(t.freeCount, { n: tables.filter((x) => x.floor === f.id && ["free", "picked"].includes(stateOf(x))).length }),
                plan: (
                  <FloorPlan floor={f} tables={tables} lang={lang} label={t.hall} choice={{ state: stateOf, aimed, describe, onPick: aim }} />
                ),
              }))}
            />
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-base text-mist">
            {(["free", "picked", "busy", "small"] as const).map((state) => (
              <li key={state} className="flex items-center gap-2">
                <svg viewBox="-21 -31 42 62" className="h-15 w-10 shrink-0" aria-hidden="true">
                  <TableArt seats={2} state={state} />
                </svg>
                {t[state]}
              </li>
            ))}
          </ul>
          <div className="mt-3">{notes.hall}</div>
          {card && (
            <TableCard id={card.id} title={`${t.table} ${card.id}`} close={t.close} onClose={closeCard}>
              <p className="mt-2 leading-snug">
                {fill(t.seats, { seats: card.seats })}
                <span className="text-gold"> · </span>
                {zoneOf(card)}
              </p>
              {cardState === "free" || cardState === "picked" ? (
                <>
                  {cardState === "picked" && <p className="text-base text-gold-light">{t.mine}</p>}
                  <button
                    type="button"
                    onClick={() => { setTableId(cardState === "picked" ? null : card.id); setProblem(null); closeCard(); }}
                    className={`mt-3 min-h-13 w-full rounded-sm px-6 font-medium transition-colors duration-300 ${cardState === "picked" ? "border border-gold/60 text-gold-light" : "bg-gold text-ink hover:bg-gold-light"}`}
                  >
                    {cardState === "picked" ? t.drop : t.pick}
                  </button>
                </>
              ) : (
                <p className="mt-1 text-mist">{cardState && t[cardState]}</p>
              )}
            </TableCard>
          )}
        </Part>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Part id="you" title={t.you}>
          <div className="grid gap-5 lg:grid-cols-2 lg:gap-x-20">
            <div>
              <label htmlFor="name">{t.name}</label>
              <input id="name" name="name" autoComplete="name" maxLength={maxName} required aria-invalid={!!errorAt("name")} aria-describedby="error-name" className={input} />
              <Problem id="name" text={errorAt("name")} />
            </div>
            <div>
              <label htmlFor="phone">{t.phone}</label>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} required placeholder="+998 90 123-45-67" aria-invalid={!!errorAt("phone")} aria-describedby="error-phone" className={input} />
              <Problem id="phone" text={errorAt("phone")} />
            </div>
            <div className="lg:col-span-2">
              <label htmlFor="comment">
                {t.comment} <span className="text-mist">({t.optional})</span>
              </label>
              <textarea id="comment" name="comment" rows={3} maxLength={maxComment} placeholder={t.commentHint} aria-invalid={!!errorAt("comment")} aria-describedby="error-comment" className={input} />
              <Problem id="comment" text={errorAt("comment")} />
            </div>
          </div>

          {/* Ловушка для роботов: люди этого поля не видят. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="mt-6 flex items-start gap-3">
            <input id="consent" name="consent" type="checkbox" required aria-invalid={!!errorAt("consent")} aria-describedby="error-consent" className="mt-0.5 size-6 shrink-0 accent-gold" />
            <label htmlFor="consent" className="text-base leading-snug">
              {t.consentBefore}
              <Link href={`/${lang}/privacy`} target="_blank" className="text-gold underline underline-offset-4">
                {t.consentLink}
              </Link>
            </label>
          </div>
          <Problem id="consent" text={errorAt("consent")} />
        </Part>

        <div className="mt-8 border border-line bg-night p-5 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <p className="leading-relaxed" aria-live="polite">
            <span className="text-gold-light">
              {longDate(date, lang)}
              {timeOk && `, ${formatTime(time)}–${formatTime(time + bookingMinutes)}`}
            </span>
            <br />
            {t.guests}: {guests}
            {tableOk && (
              <>
                <br />
                {fill(t.chosen, { n: table.id, floor: floorName(table), seats: table.seats })}
              </>
            )}
          </p>
          <button type="submit" disabled={sending} className="mt-5 min-h-14 w-full rounded-sm bg-gold px-8 font-medium text-ink transition-colors duration-300 hover:bg-gold-light disabled:opacity-60 lg:mt-0 lg:w-auto">
            {sending ? t.sending : t.submit}
          </button>
        </div>
        <Problem id="form" text={errorAt("form")} />
      </div>
    </form>
  );
}
