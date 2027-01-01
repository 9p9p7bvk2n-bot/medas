"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { restaurant } from "@content/restaurant";
import type { Floor } from "@content/tables";
import { panelDate } from "@/i18n/format";
import { holding, type AdminBooking, type AdminDay, type Status } from "@/lib/admin";
import type { Hours } from "@/lib/booking";
import { changeStatus, openBooking, signOut } from "@/lib/server/admin";
import { formatTime } from "@/lib/time";
import { AddBooking } from "./AddBooking";
import { BookingRow } from "./BookingRow";
import { DayPicker } from "./DayPicker";
import { HallView } from "./HallView";
import { Settings } from "./Settings";
import { SoundSwitch } from "./SoundSwitch";
import { useAlarm } from "./useAlarm";
import { button, guestCount, problems, statusText, toLogin } from "./ui";

const askEvery = 8; // секунд между запросами новых броней
const ringEvery = 4; // секунд между звонками

type Tab = "list" | "hall" | "settings";

export function Panel({ login, floors, hours, settings }: { login: string; floors: Floor[]; hours: Hours; settings: { days: number; purged: string | null } | null }) {
  const [day, setDay] = useState<AdminDay | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("list");
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState<{ table: number | null } | null>(null);
  const [misses, setMisses] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const { ready, ring } = useAlarm();
  // Выключенный звук не запоминаем: после нового входа или перезагрузки он снова включён, чтобы о нём не забыли.
  const [muted, setMuted] = useState(false);
  const lastRequest = useRef(0);
  const seconds = useRef(0);

  const load = useCallback(async (wanted: string | null) => {
    const request = ++lastRequest.current;
    try {
      const response = await fetch(`/api/admin/day${wanted ? `?date=${wanted}` : ""}`, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
      if (response.status === 401) return toLogin();
      if (!response.ok) throw new Error(String(response.status));
      const next: AdminDay = await response.json();
      if (request !== lastRequest.current) return;
      setDay(next);
      setMisses(0);
    } catch {
      if (request === lastRequest.current) setMisses((n) => n + 1);
    }
  }, []);

  const fresh = day?.fresh ?? [];
  const onSecond = useEffectEvent(() => {
    seconds.current++;
    if (seconds.current % askEvery === 0) void load(date);
    if (fresh.length && !muted && seconds.current % ringEvery === 0) void ring();
  });

  useEffect(() => {
    const first = setTimeout(() => load(null), 0);
    const clock = new Worker("/tick.js");
    clock.onmessage = () => onSecond();
    return () => {
      clearTimeout(first);
      clock.terminate();
    };
  }, [load]);

  const freshCount = fresh.length;
  useEffect(() => {
    document.title = freshCount ? `(${freshCount}) Новая бронь · ${restaurant.name.ru}` : `${restaurant.name.ru} · Панель`;
  }, [freshCount]);

  const say = (text: string, bad = false) => setNote({ text, bad });

  if (!day) {
    return (
      <div className="wrap py-10" aria-live="polite">
        <p className={misses ? "text-garnet" : "text-mist"}>{misses ? "Брони не загрузились. Проверьте интернет, панель пробует ещё раз сама." : "Загружаем брони…"}</p>
      </div>
    );
  }

  const shown = date ?? day.shown;
  const current = day.shown === shown;

  function pickDate(next: string) {
    setDate(next);
    setOpenId(null);
    void load(next);
  }

  /** Сотрудник открыл бронь: метка и звук пропадают сразу, не дожидаясь ответа сервера. */
  async function open(b: AdminBooking) {
    setNote(null);
    setTab("list");
    setOpenId(b.id);
    if (b.date !== shown) setDate(b.date);
    if (b.status === "new" && !b.seen) {
      setDay((d) => d && { ...d, fresh: d.fresh.filter((x) => x.id !== b.id), bookings: d.bookings.map((x) => (x.id === b.id ? { ...x, seen: true } : x)) });
      // Ответ, который уже в пути, ещё считает бронь новой. Он больше не нужен.
      lastRequest.current++;
      const result = await openBooking(b.id).catch(() => ({ ok: false, reason: "server" }) as const);
      if (!result.ok) {
        if (result.reason === "session") return toLogin();
        say(problems.server, true);
      }
    }
    await load(b.date);
  }

  async function setStatus(b: AdminBooking, to: Status) {
    setBusy(true);
    const result = await changeStatus(b.id, b.status, to).catch(() => ({ ok: false, reason: "server" }) as const);
    if (!result.ok && result.reason === "session") return toLogin();
    await load(shown);
    setBusy(false);
    if (result.ok) say(`${b.name}, ${formatTime(b.start)}: ${statusText[to].toLowerCase()}.`);
    else say(result.reason === "taken" ? "Вернуть не получится: этот стол на это время уже заняли." : problems[result.reason === "session" ? "server" : result.reason], true);
  }

  const active = day.bookings.filter((b) => holding.includes(b.status));
  const closed = day.bookings.filter((b) => !holding.includes(b.status));
  const rows = (list: AdminBooking[]) => (
    <div className="space-y-3">
      {list.map((b) => (
        <BookingRow key={b.id} booking={b} now={day} open={openId === b.id} busy={busy} onToggle={() => (openId === b.id ? setOpenId(null) : void open(b))} onStatus={(to) => void setStatus(b, to)} />
      ))}
    </div>
  );
  const tabs: [Tab, string][] = [["list", "Брони"], ["hall", "Зал"], ...(settings ? [["settings", "Настройки"] as [Tab, string]] : [])];

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-ink">
        <div className="wrap flex flex-wrap items-center gap-x-2 sm:gap-x-6">
          <span className="hidden font-display text-3xl text-gold-light lg:block">{restaurant.name.ru}</span>
          <nav aria-label="Разделы" className="flex">
            {tabs.map(([id, text]) => (
              <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => { setTab(id); setNote(null); }} className={`min-h-14 border-b-2 px-3 sm:px-4 ${tab === id ? "border-gold text-gold-light" : "border-transparent text-mist hover:text-ivory"}`}>
                {text}
              </button>
            ))}
          </nav>
          <SoundSwitch on={ready && !muted} onChange={(on) => { setMuted(!on); if (on) void ring(); }} />
          <button type="button" title={`Вы вошли как ${login}`} onClick={() => void signOut().then(toLogin, () => say(problems.server, true))} className="ml-auto min-h-14 px-1 text-mist hover:text-ivory sm:ml-0">
            Выйти
          </button>
        </div>
      </header>

      {!ready && (
        <button type="button" onClick={() => void ring()} className="block w-full bg-gold px-4 py-3 text-center font-medium text-ink">
          Звук выключен браузером. Нажмите сюда, чтобы включить.
        </button>
      )}
      {misses > 1 && (
        <p role="alert" className="bg-garnet-deep px-4 py-3 text-center text-garnet">
          Нет связи, новые брони не приходят. Проверьте интернет.
        </p>
      )}
      {fresh.length > 0 && (
        <section aria-label="Новые брони" aria-live="assertive" className="border-b border-garnet bg-garnet-deep">
          <div className="wrap py-3">
            <h2 className="text-2xl text-garnet">Новых броней: {fresh.length}</h2>
            <ul className="mt-2 flex flex-wrap gap-2 pb-1">
              {fresh.slice(0, 6).map((b) => (
                <li key={b.id}>
                  <button type="button" onClick={() => void open(b)} className="min-h-12 rounded-sm bg-garnet px-4 py-2 text-left font-medium text-ink hover:bg-ivory">
                    {b.name}: {panelDate(b.date)}, {formatTime(b.start)}, стол {b.table}. Открыть
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <main className="wrap pt-6 pb-24">
        <h1 className="sr-only">Панель администратора {restaurant.name.ru}</h1>
        {tab !== "settings" && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <DayPicker id="day" date={shown} today={day.date} onPick={pickDate} />
            <button type="button" onClick={() => { if (shown < day.date) pickDate(day.date); setNote(null); setAdding({ table: null }); }} className={button.gold}>
              Добавить бронь
            </button>
          </div>
        )}
        <p role="status" className={note ? `mb-5 border px-4 py-3 ${note.bad ? "border-garnet/60 text-garnet" : "border-gold/60 text-gold-light"}` : "hidden"}>
          {note?.text}
        </p>

        {tab === "list" && (
          <div className={`transition-opacity ${current ? "" : "opacity-50"}`}>
            <p className="mb-4 text-mist">
              {active.length ? `Броней: ${active.length}, ${guestCount(active.reduce((sum, b) => sum + b.guests, 0))}` : "На этот день броней нет."}
            </p>
            {rows(active)}
            {closed.length > 0 && (
              <>
                <h2 className="mt-10 mb-3 text-2xl text-mist">Отменённые и не пришли</h2>
                {rows(closed)}
              </>
            )}
          </div>
        )}
        {tab === "hall" && (
          <div className={`transition-opacity ${current ? "" : "opacity-50"}`}>
            <HallView key={day.shown} day={day} floors={floors} hours={hours} onOpen={(b) => void open(b)} onAdd={(table) => setAdding({ table })} onChanged={() => load(shown)} say={say} />
          </div>
        )}
        {tab === "settings" && settings && <Settings {...settings} say={say} />}
        {tab === "list" && ready && !muted && (
          <button type="button" onClick={() => void ring()} className="mt-10 min-h-11 text-mist underline underline-offset-4 hover:text-ivory">
            Проверить звук
          </button>
        )}
      </main>

      {adding && (
        <AddBooking
          day={day}
          date={shown}
          floors={floors}
          hours={hours}
          table={adding.table}
          onDate={pickDate}
          onClose={() => setAdding(null)}
          onAdded={(text) => {
            setAdding(null);
            say(text);
            void load(shown);
          }}
        />
      )}
    </>
  );
}
