"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Floor } from "@content/tables";
import { checkStaffBooking, holding, staffDaysAhead, staffSlots, type AdminDay, type AdminTable, type StaffRefusal } from "@/lib/admin";
import { maxComment, maxName, overlaps, type Hours } from "@/lib/booking";
import { addBooking } from "@/lib/server/admin";
import { addDays, formatTime } from "@/lib/time";
import { DayPicker } from "./DayPicker";
import { button, input, problems, toLogin } from "./ui";

/** Окно «Новая бронь»: гость позвонил или пришёл без брони. */
export function AddBooking({ day, date, floors, hours, table: wanted, onDate, onClose, onAdded }: {
  day: AdminDay;
  date: string;
  floors: Floor[];
  hours: Hours;
  table: number | null;
  onDate: (date: string) => void;
  onClose: () => void;
  onAdded: (text: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [time, setTime] = useState<number | null>(null);
  const [guests, setGuests] = useState(2);
  const [tableId, setTableId] = useState<number | null>(wanted);
  const [problem, setProblem] = useState<StaffRefusal | "server" | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  const fresh = day.shown === date;
  const slots = staffSlots(date, hours, day);
  const chosen = time !== null && slots.includes(time) ? time : null;
  const why = (t: AdminTable): string | null => {
    if (t.closed) return "закрыт";
    if (t.seats < guests) return "мало мест";
    if (chosen !== null && day.bookings.some((b) => b.table === t.id && holding.includes(b.status) && overlaps(b.start, chosen))) return "занят";
    return null;
  };
  const table = fresh ? day.tables.find((t) => t.id === tableId && !why(t)) : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const request = { date, time: chosen, guests, table: table?.id ?? null, name: data.get("name"), phone: data.get("phone"), comment: data.get("comment") };
    const checked = checkStaffBooking(request, hours, day);
    if (!checked.ok) return setProblem(checked.reason);
    setSending(true);
    setProblem(null);
    const result = await addBooking(request).catch(() => ({ ok: false, reason: "server" }) as const);
    setSending(false);
    if (result.ok) return onAdded(`Бронь записана: ${checked.value.name}, ${formatTime(checked.value.time)}, стол ${checked.value.table}.`);
    if (result.reason === "session") return toLogin();
    setProblem(result.reason);
  }

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="add-title" className="m-auto max-h-[92svh] w-[min(40rem,94vw)] overflow-y-auto border border-gold/60 bg-ink p-5 text-ivory backdrop:bg-black/70 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <h2 id="add-title" className="text-3xl text-gold-light">
          Новая бронь
        </h2>
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-gold underline underline-offset-4">
          Закрыть
        </button>
      </div>
      <form onSubmit={submit} noValidate className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <DayPicker id="add-date" date={date} today={day.date} min={day.date} max={addDays(day.date, staffDaysAhead)} onPick={onDate} />
        </div>
        <div>
          <label htmlFor="add-time">Время</label>
          <select id="add-time" value={chosen ?? ""} onChange={(e) => setTime(e.target.value ? Number(e.target.value) : null)} aria-invalid={problem === "time" || problem === "past"} className={input}>
            <option value="">{slots.length ? "Выберите" : "На сегодня времени нет"}</option>
            {slots.map((at) => (
              <option key={at} value={at}>
                {formatTime(at)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="add-guests">Гостей</label>
          <select id="add-guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))} className={input}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="add-table">Стол</label>
          <select id="add-table" value={table?.id ?? ""} disabled={!fresh || chosen === null} onChange={(e) => setTableId(e.target.value ? Number(e.target.value) : null)} aria-invalid={problem === "table" || problem === "taken" || problem === "seats" || problem === "closed"} className={input}>
            <option value="">{chosen === null ? "Сначала выберите время" : fresh ? "Выберите" : "Загружаем…"}</option>
            {floors.map((f) => (
              <optgroup key={f.id} label={f.name.ru}>
                {day.tables.filter((t) => t.floor === f.id).map((t) => (
                  <option key={t.id} value={t.id} disabled={!!why(t)}>
                    Стол {t.id}, мест: {t.seats}
                    {why(t) ? ` (${why(t)})` : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="add-name">Имя</label>
          <input id="add-name" name="name" autoComplete="off" maxLength={maxName} aria-invalid={problem === "name"} className={input} />
        </div>
        <div>
          <label htmlFor="add-phone">Телефон</label>
          <input id="add-phone" name="phone" type="tel" inputMode="tel" autoComplete="off" maxLength={30} placeholder="90 123-45-67" aria-invalid={problem === "phone"} className={input} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="add-comment">
            Комментарий <span className="text-mist">(необязательно)</span>
          </label>
          <textarea id="add-comment" name="comment" rows={2} maxLength={maxComment} aria-invalid={problem === "comment"} className={input} />
        </div>
        <p role="alert" className={problem ? "text-garnet sm:col-span-2" : "hidden"}>
          {problem && problems[problem]}
        </p>
        <button type="submit" disabled={sending} className={`${button.gold} sm:col-span-2`}>
          {sending ? "Записываем…" : "Записать гостя"}
        </button>
      </form>
    </dialog>
  );
}
