"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { Dictionary } from "@/i18n/ru";
import { cancelBooking } from "@/lib/server/book";

/** Кнопка отмены с вопросом «Точно отменить?». После отмены страница сама покажет новый статус. */
export function CancelBooking({ token, t }: { token: string; t: Dictionary["ticket"] }) {
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [sending, start] = useTransition();
  const no = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (asking) no.current?.focus();
  }, [asking]);

  const confirm = () =>
    start(async () => {
      setProblem(null);
      // Если пропал интернет, запрос не дойдёт до сервера.
      const result = await cancelBooking(token).catch(() => "server" as const);
      if (result !== "ok") setProblem(result === "late" ? t.cancelLate : t.cancelError);
    });

  const button = "min-h-13 rounded-sm border px-7 font-medium transition-colors duration-300 disabled:opacity-60";
  return (
    <div className="mt-6 max-w-[34rem]">
      {asking ? (
        <div className="border border-garnet/50 p-5">
          <p>{t.cancelAsk}</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button type="button" disabled={sending} onClick={confirm} className={`${button} border-garnet text-garnet hover:bg-garnet-deep`}>
              {sending ? t.cancelling : t.cancelYes}
            </button>
            <button ref={no} type="button" disabled={sending} onClick={() => setAsking(false)} className={`${button} border-gold/60 hover:border-gold-light hover:text-gold-light`}>
              {t.cancelNo}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setAsking(true)} className={`${button} w-full border-garnet/60 text-garnet hover:border-garnet sm:w-auto`}>
          {t.cancel}
        </button>
      )}
      <p role="alert" className={problem ? "mt-3 text-garnet" : "hidden"}>
        {problem}
      </p>
    </div>
  );
}
