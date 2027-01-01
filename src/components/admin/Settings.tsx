"use client";

import { useState, type FormEvent } from "react";
import { dayCount } from "@/i18n/format";
import { isRetention, retention } from "@/lib/admin";
import { saveRetention } from "@/lib/server/admin";
import { button, input, problems, toLogin } from "./ui";

/** Настройки владельца: сколько хранить брони. */
export function Settings({ days, purged, say }: { days: number; purged: string | null; say: (text: string, bad?: boolean) => void }) {
  const [value, setValue] = useState(String(days));
  const [sure, setSure] = useState(false);
  const [saving, setSaving] = useState(false);
  const next = Number(value);
  const ok = isRetention(next);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!ok) return;
    // Если срок короче, часть броней удалится ближайшей ночью. Об этом спрашиваем отдельно.
    if (next < days && !sure) return setSure(true);
    setSaving(true);
    const result = await saveRetention(next).catch(() => ({ ok: false, reason: "server" }) as const);
    setSaving(false);
    setSure(false);
    if (result.ok) return say(`Срок хранения: ${dayCount(next, "ru")}. В политике конфиденциальности он тоже изменился.`);
    if (result.reason === "session") return toLogin();
    say(problems.server, true);
  }

  return (
    <form onSubmit={save} className="max-w-xl">
      <h2 className="text-2xl">Сколько хранить брони</h2>
      <p className="mt-2 text-mist">Через столько дней после визита бронь с именем и телефоном удаляется навсегда. Это происходит само, каждую ночь в 03:15. Этот же срок виден гостям в политике конфиденциальности.</p>
      <label htmlFor="days" className="mt-5 block">
        Дней, от {retention.min} до {retention.max}
      </label>
      <input id="days" type="number" inputMode="numeric" min={retention.min} max={retention.max} value={value} onChange={(e) => { setValue(e.target.value); setSure(false); }} aria-invalid={!ok} className={`${input} max-w-40`} />
      {sure && (
        <p role="alert" className="mt-4 text-garnet">
          Ближайшей ночью все брони старше {next} дней удалятся, вернуть их будет нельзя. Нажмите ещё раз, если уверены.
        </p>
      )}
      <button type="submit" disabled={!ok || next === days || saving} className={`${sure ? button.danger : button.gold} mt-5`}>
        {sure ? "Да, сохранить" : "Сохранить"}
      </button>
      <p className="mt-6 text-base text-mist">{purged ? `Последняя очистка: ${purged}.` : "Очистка ещё не запускалась."}</p>
    </form>
  );
}
