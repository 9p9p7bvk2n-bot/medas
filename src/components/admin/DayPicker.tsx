"use client";

import { useRef } from "react";
import { numericDate } from "@/i18n/format";
import { addDays, isDate, weekday } from "@/lib/time";
import { button } from "./ui";

const days = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];

/** Выбор дня: назад, вперёд, календарь и «Сегодня». */
export function DayPicker({ id, date, today, min, max, onPick }: { id: string; date: string; today: string; min?: string; max?: string; onPick: (date: string) => void }) {
  const calendar = useRef<HTMLInputElement>(null);
  const arrow = `${button.line} min-w-12 px-0 text-2xl leading-none`;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" aria-label="Предыдущий день" disabled={!!min && date <= min} onClick={() => onPick(addDays(date, -1))} className={arrow}>
        ‹
      </button>
      {/* Поле с датой браузер рисует по-своему: 01/19/2027. Поэтому дату пишем сами, а от поля берём только календарь. */}
      <span className="relative">
        <input
          ref={calendar}
          id={id}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          value={date}
          min={min}
          max={max}
          onChange={(e) => isDate(e.target.value) && onPick(e.target.value)}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
        <button type="button" aria-label={`Дата ${numericDate(date)}, открыть календарь`} onClick={() => calendar.current?.showPicker()} className="relative inline-flex min-h-12 items-center gap-3 rounded-sm border border-line bg-night px-3.5 text-ivory tabular-nums hover:border-gold">
          {numericDate(date)}
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current [stroke-width:1.6]">
            <path d="M4 6.5h16V20H4zM4 10.5h16M8 3.5v5M16 3.5v5" />
          </svg>
        </button>
      </span>
      <button type="button" aria-label="Следующий день" disabled={!!max && date >= max} onClick={() => onPick(addDays(date, 1))} className={arrow}>
        ›
      </button>
      {date !== today && (
        <button type="button" onClick={() => onPick(today)} className={button.line}>
          Сегодня
        </button>
      )}
      <span className="px-2 text-gold-light">{date === today ? `Сегодня, ${days[weekday(date)]}` : days[weekday(date)]}</span>
    </div>
  );
}
