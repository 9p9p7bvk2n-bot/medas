"use client";

import { useRef } from "react";

/** Видно, включён ли звук новых броней, и тут же можно его выключить или включить. */
export function SoundSwitch({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  // Первое нажатие на странице само разрешает звук, и надпись успевает смениться, пока палец на кнопке.
  // Поэтому запоминаем, что человек видел в момент нажатия.
  const seen = useRef<boolean | null>(null);
  const remember = () => {
    seen.current = on;
  };
  return (
    <button
      type="button"
      data-sound={on ? "on" : "off"}
      onPointerDown={remember}
      onKeyDown={remember}
      onClick={() => {
        onChange(!(seen.current ?? on));
        seen.current = null;
      }}
      className="order-last -mx-1 flex min-h-11 w-full items-center gap-2 border-t border-line px-1 sm:order-none sm:mx-0 sm:ml-auto sm:min-h-14 sm:w-auto sm:border-t-0"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-5 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6] ${on ? "text-gold-light" : "text-garnet"}`}>
        <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5a2.2 2.2 0 0 0 4 0" />
        {!on && <path d="M4 4l16 16" />}
      </svg>
      <span className={on ? "text-gold-light" : "font-medium text-garnet"}>{on ? "Звук включён" : "Звук выключен"}</span>
      <span className="ml-auto text-gold underline underline-offset-4 sm:ml-1">{on ? "Выключить звук" : "Включить звук"}</span>
    </button>
  );
}
