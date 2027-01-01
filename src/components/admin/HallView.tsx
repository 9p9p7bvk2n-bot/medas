"use client";

import { useEffect, useRef, useState } from "react";
import { places, zones, type Floor } from "@content/tables";
import { FloorPlan } from "@/components/FloorPlan";
import { TableArt, type TableState as Look } from "@/components/TableArt";
import { FloorTabs } from "@/components/FloorTabs";
import { panelDate } from "@/i18n/format";
import { holding, tableStateAt, type AdminBooking, type AdminDay, type AdminTable, type TableState } from "@/lib/admin";
import { bookingMinutes, type Hours } from "@/lib/booking";
import { saveTable } from "@/lib/server/admin";
import { formatTime, parseTime } from "@/lib/time";
import { button, guestCount, problems, statusText, toLogin } from "./ui";

const look: Record<TableState, Look> = { free: "free", occupied: "busy", soon: "soon", closed: "closed" };
const stateText: Record<TableState, string> = { free: "Свободен", occupied: "Занят", soon: "Скоро придут", closed: "Закрыт" };

/** Каждые полчаса от открытия до закрытия. */
function times({ open, close }: Hours) {
  const from = parseTime(open);
  const to = parseTime(close) > from ? parseTime(close) : 24 * 60;
  return Array.from({ length: Math.floor((to - from) / 30) }, (_, i) => from + i * 30);
}

export function HallView({ day, floors, hours, onOpen, onAdd, onChanged, say }: {
  day: AdminDay;
  floors: Floor[];
  hours: Hours;
  onOpen: (b: AdminBooking) => void;
  onAdd: (table: number, time: number | null) => void;
  onChanged: () => Promise<void>;
  say: (text: string, bad?: boolean) => void;
}) {
  const all = times(hours);
  const isToday = day.shown === day.date;
  const openNow = isToday && day.minutes >= all[0] && day.minutes < all[all.length - 1] + 30;
  // null — «Сейчас»: время на схеме идёт само.
  const [picked, setPicked] = useState<number | null>(null);
  const [tableId, setTableId] = useState<number | null>(null);
  const at = picked ?? (openNow ? day.minutes : all[0]);
  const table = day.tables.find((t) => t.id === tableId);
  const stateOf = (t: AdminTable) => tableStateAt(t, day.bookings, at);
  const chip = (on: boolean) => `min-h-11 rounded-sm border px-3 transition-colors duration-200 ${on ? "border-gold bg-gold text-ink" : "border-line hover:border-gold"}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:gap-12">
      <div className="lg:order-2">
        <h2 className="text-2xl">Время</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {openNow && (
            <button type="button" aria-pressed={picked === null} onClick={() => setPicked(null)} className={chip(picked === null)}>
              Сейчас, {formatTime(day.minutes)}
            </button>
          )}
          {all.map((t) => (
            <button key={t} type="button" aria-pressed={at === t && (picked !== null || !openNow)} onClick={() => setPicked(t)} className={chip(at === t && (picked !== null || !openNow))}>
              {formatTime(t)}
            </button>
          ))}
        </div>
        <div className="mt-8 hidden lg:block">{table ? <Card key={table.id} {...{ table, day, floors, at, onOpen, onAdd, onChanged, say }} state={stateOf(table)} /> : <p className="text-mist">Нажмите на стол, чтобы увидеть брони, закрыть его или изменить число мест.</p>}</div>
      </div>

      <div className="mx-auto w-full max-w-md lg:order-1">
        <p className="mb-2 text-mist" aria-live="polite">
          {panelDate(day.shown)}, {formatTime(at)}
        </p>
        <FloorTabs
          label="Схема зала"
          floors={floors.map((f) => {
            const own = day.tables.filter((t) => t.floor === f.id);
            return {
              id: f.id,
              name: f.name.ru,
              note: `занято ${own.filter((t) => stateOf(t) === "occupied").length} из ${own.length}`,
              plan: (
                <FloorPlan
                  calm
                  floor={f}
                  tables={day.tables}
                  lang="ru"
                  label="Схема зала"
                  choice={{
                    all: true,
                    aimed: tableId,
                    state: (t) => look[stateOf(t as AdminTable)],
                    name: (t) => stateOf(t as AdminTable),
                    describe: (t) => `Стол ${t.id}, мест: ${t.seats}. ${stateText[stateOf(t as AdminTable)]}`,
                    onPick: (t) => setTableId(t.id === tableId ? null : t.id),
                  }}
                />
              ),
            };
          })}
        />
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-base text-mist">
          {(["free", "occupied", "soon", "closed"] as const).map((state) => (
            <li key={state} className="flex items-center gap-2">
              <svg viewBox="-21 -31 42 62" className="h-15 w-10 shrink-0" aria-hidden="true">
                <TableArt seats={2} state={look[state]} />
              </svg>
              {stateText[state]}
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:hidden">{table ? <Card key={table.id} {...{ table, day, floors, at, onOpen, onAdd, onChanged, say }} state={stateOf(table)} /> : <p className="text-mist">Нажмите на стол, чтобы увидеть брони, закрыть его или изменить число мест.</p>}</div>
    </div>
  );
}

/** Выбранный стол: брони дня, число мест, закрыть или открыть. */
function Card({ table, state, day, floors, at, onOpen, onAdd, onChanged, say }: {
  table: AdminTable;
  state: TableState;
  day: AdminDay;
  floors: Floor[];
  at: number;
  onOpen: (b: AdminBooking) => void;
  onAdd: (table: number, time: number | null) => void;
  onChanged: () => Promise<void>;
  say: (text: string, bad?: boolean) => void;
}) {
  const [seats, setSeats] = useState(table.seats);
  const [asked, setAsked] = useState<{ change: { seats?: number; closed?: boolean }; dates: string[] } | null>(null);
  const [saving, setSaving] = useState(false);
  const own = day.bookings.filter((b) => b.table === table.id && holding.includes(b.status));
  const card = useRef<HTMLElement>(null);

  // На телефоне карточка стола ниже схемы: показываем её сразу после нажатия.
  useEffect(() => {
    card.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);

  async function save(change: { seats?: number; closed?: boolean }, sure = false) {
    setSaving(true);
    const result = await saveTable(table.id, change, sure).catch(() => ({ ok: false, reason: "server" }) as const);
    setSaving(false);
    setAsked(null);
    if (result.ok) {
      await onChanged();
      return say(change.closed === undefined ? `Стол ${table.id}: теперь мест ${change.seats}.` : change.closed ? `Стол ${table.id} закрыт. Гости не смогут его выбрать.` : `Стол ${table.id} снова открыт.`);
    }
    if (result.reason === "session") return toLogin();
    if (result.reason === "bookings") return setAsked({ change, dates: result.dates });
    say(problems.server, true);
  }

  return (
    <section ref={card} aria-label={`Стол ${table.id}`} className="border border-gold/60 bg-night p-5">
      <h2 className="text-3xl text-gold-light">Стол {table.id}</h2>
      <p className="text-mist">
        {floors.find((f) => f.id === table.floor)?.name.ru}
        {places[table.id] && `, ${zones[places[table.id].zone].ru.replace(/^./, (x) => x.toLowerCase())}`}. {formatTime(at)}: {stateText[state].toLowerCase()}
      </p>

      <h3 className="mt-5 text-xl">Брони на {panelDate(day.shown)}</h3>
      {own.length ? (
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {own.map((b) => (
            <li key={b.id}>
              <button type="button" onClick={() => onOpen(b)} className="min-h-12 w-full py-2 text-left hover:text-gold-light">
                {formatTime(b.start)}–{formatTime(b.start + bookingMinutes)} {b.name}, {guestCount(b.guests)}. <span className="text-mist">{statusText[b.status]}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-mist">Нет</p>
      )}
      {!table.closed && day.shown >= day.date && (
        <button type="button" onClick={() => onAdd(table.id, null)} className={`${button.line} mt-4`}>
          Записать гостя на этот стол
        </button>
      )}

      <h3 className="mt-6 text-xl" id={`seats-${table.id}`}>
        Число мест
      </h3>
      <div role="group" aria-labelledby={`seats-${table.id}`} className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Меньше мест" disabled={seats <= 1} onClick={() => setSeats(seats - 1)} className={`${button.line} min-w-12 px-0 text-2xl`}>
          −
        </button>
        <output className="w-10 text-center text-2xl">{seats}</output>
        <button type="button" aria-label="Больше мест" disabled={seats >= 12} onClick={() => setSeats(seats + 1)} className={`${button.line} min-w-12 px-0 text-2xl`}>
          +
        </button>
        {seats !== table.seats && (
          <button type="button" disabled={saving} onClick={() => save({ seats })} className={button.gold}>
            Сохранить
          </button>
        )}
      </div>

      {asked ? (
        <div role="alertdialog" aria-label="Подтверждение" className="mt-6 border border-garnet/50 p-4">
          <p>
            {asked.change.closed ? "На этот стол есть брони" : "Есть брони, где гостей больше, чем станет мест"}: {asked.dates.map((d) => panelDate(d)).join("; ")}. Они останутся, гостей нужно пересадить или предупредить. Продолжить?
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" disabled={saving} onClick={() => save(asked.change, true)} className={button.danger}>
              Да, продолжить
            </button>
            <button type="button" onClick={() => { setAsked(null); setSeats(table.seats); }} className={button.line}>
              Нет
            </button>
          </div>
        </div>
      ) : (
        <button type="button" disabled={saving} onClick={() => save({ closed: !table.closed })} className={`${table.closed ? button.gold : button.danger} mt-6`}>
          {table.closed ? "Открыть стол" : "Закрыть стол"}
        </button>
      )}
    </section>
  );
}
