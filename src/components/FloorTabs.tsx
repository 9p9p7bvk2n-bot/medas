"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

/** Переключатель этажей. */
export function FloorTabs({ label, floors }: { label: string; floors: { id: number; name: string; note: string; plan: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const list = useRef<HTMLDivElement>(null);

  function onKeyDown(e: KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (active + step + floors.length) % floors.length;
    setActive(next);
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next].focus();
  }

  return (
    <div>
      <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="grid grid-cols-2">
        {floors.map((f, i) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            id={`${base}-tab-${f.id}`}
            aria-controls={`${base}-panel-${f.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`min-h-16 border-b-2 px-2 pb-2 text-left leading-snug transition-colors duration-300 ${
              i === active ? "border-gold text-gold-light" : "border-line text-mist hover:text-ivory"
            }`}
          >
            {f.name}
            <span className="block text-sm text-mist">{f.note}</span>
          </button>
        ))}
      </div>
      {/* Этажи лежат друг на друге: нижний уходит вниз, верхний опускается сверху, как при подъёме по лестнице. */}
      <div className="grid pt-4">
        {floors.map((f, i) => (
          <div
            key={f.id}
            role="tabpanel"
            id={`${base}-panel-${f.id}`}
            aria-labelledby={`${base}-tab-${f.id}`}
            className={`min-w-0 transition-[opacity,translate,scale,visibility] duration-500 ease-calm [grid-area:1/1] motion-reduce:transition-none ${i === active ? "" : `invisible scale-[0.97] opacity-0 ${i < active ? "translate-y-8" : "-translate-y-8"}`}`}
          >
            {f.plan}
          </div>
        ))}
      </div>
    </div>
  );
}
