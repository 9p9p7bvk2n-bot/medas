"use client";

import { useEffect, useRef, useState } from "react";
import { panelDate } from "@/i18n/format";
import { nextStatuses, type AdminBooking, type Status } from "@/lib/admin";
import { bookingMinutes } from "@/lib/booking";
import { formatTime, type Clock } from "@/lib/time";
import { button, guestCount, prettyPhone, statusText } from "./ui";

const actionText: Record<Status, string> = { new: "", confirmed: "Подтвердить", arrived: "Гость пришёл", no_show: "Гость не пришёл", cancelled: "Отменить бронь" };
const tone: Record<Status, string> = { new: "text-garnet", confirmed: "text-gold-light", arrived: "text-ivory", cancelled: "text-mist", no_show: "text-mist" };

/** Что переспросить перед нажатием. null — переспрашивать не нужно. */
function question(b: AdminBooking, to: Status, now: Clock): string | null {
  if (to === "cancelled") return `Отменить бронь? Стол сразу освободится. Сайт не пишет гостю, поэтому предупредите его по телефону: ${prettyPhone(b.phone)}.`;
  const started = b.date < now.date || (b.date === now.date && b.start <= now.minutes);
  if (to === "no_show" && !started) return "Время брони ещё не наступило. Точно отметить, что гость не пришёл? Стол освободится.";
  if (to === "arrived" && !started && (b.date !== now.date || b.start - now.minutes > 60)) return `Бронь на другое время: ${panelDate(b.date)}, ${formatTime(b.start)}. Точно отметить, что гость пришёл?`;
  return null;
}

export function BookingRow({ booking: b, now, open, busy, onToggle, onStatus }: {
  booking: AdminBooking;
  now: Clock;
  open: boolean;
  busy: boolean;
  onToggle: () => void;
  onStatus: (to: Status) => void;
}) {
  const [asked, setAsked] = useState<{ to: Status; text: string } | null>(null);
  const row = useRef<HTMLElement>(null);
  const fresh = b.status === "new" && !b.seen;
  const restore = nextStatuses[b.status].length === 1;
  const status = b.status === "cancelled" && b.cancelledBy === "guest" ? "Отменил гость" : statusText[b.status];

  useEffect(() => {
    if (open) row.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  function press(to: Status) {
    const text = question(b, to, now);
    if (text) setAsked({ to, text });
    else onStatus(to);
  }

  return (
    <article ref={row} data-booking={b.id} className={`scroll-my-28 border ${fresh ? "border-garnet bg-garnet-deep/40" : open ? "border-gold/60 bg-night" : "border-line bg-night"}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setAsked(null);
          onToggle();
        }}
        className="grid w-full grid-cols-[auto_1fr] items-start gap-x-4 gap-y-1 px-4 pt-4 pb-2 text-left sm:grid-cols-[5.5rem_1fr_auto]"
      >
        <span className="font-display text-3xl leading-none text-gold-light">{formatTime(b.start)}</span>
        <span className="min-w-0">
          <span className="text-lg leading-tight font-medium break-words">{b.name}</span>
          {fresh && <span className="ml-2 inline-block rounded-sm bg-garnet px-2 text-sm font-medium text-ink">Новый</span>}
          <span className="block">
            Стол {b.table}, {guestCount(b.guests)}
          </span>
        </span>
        <span className={`col-start-2 sm:col-start-3 sm:text-right ${tone[b.status]}`}>
          {status}
          <span className="ml-3 text-gold underline underline-offset-4 sm:ml-0 sm:block">{open ? "Свернуть" : "Открыть"}</span>
        </span>
      </button>
      <div className="px-4 pb-4 sm:pl-[7.5rem]">
        <a href={`tel:${b.phone}`} className="inline-flex min-h-10 items-center text-gold underline decoration-gold/40 underline-offset-4 hover:text-gold-light">
          {prettyPhone(b.phone)}
        </a>
        {b.comment && <p className="mt-1 max-w-[40rem] break-words whitespace-pre-line text-mist">«{b.comment}»</p>}
        {open && (
          <div className="mt-4 border-t border-line pt-4">
            <p className="text-base text-mist">
              {panelDate(b.date)}, {formatTime(b.start)}–{formatTime(b.start + bookingMinutes)}. {b.source === "staff" ? "Записал сотрудник" : "Бронь с сайта"}: {panelDate(b.created.date)} в {formatTime(b.created.minutes)}.
            </p>
            {asked ? (
              <div role="alertdialog" aria-label="Подтверждение" className="mt-4 border border-garnet/50 p-4">
                <p>{asked.text}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" disabled={busy} onClick={() => { onStatus(asked.to); setAsked(null); }} className={button.danger}>
                    Да, {asked.to === "cancelled" ? "отменить бронь" : "отметить"}
                  </button>
                  <button type="button" onClick={() => setAsked(null)} className={button.line}>
                    Нет
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-3">
                {nextStatuses[b.status].map((to, i) => (
                  <button key={to} type="button" disabled={busy} onClick={() => press(to)} className={to === "cancelled" ? button.danger : i === 0 && !restore ? button.gold : button.line}>
                    {restore ? "Вернуть бронь" : actionText[to]}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
