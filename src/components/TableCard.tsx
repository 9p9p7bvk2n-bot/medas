"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Карточка стола: выезжает снизу и держится у нижнего края экрана, пока видна схема. */
export function TableCard({ id, title, children, close, onClose }: { id: number; title: string; children: ReactNode; close: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);

  // Если карточка закрыла нажатый стол, подвигаем страницу, чтобы он был виден.
  useEffect(() => {
    const table = [...document.querySelectorAll(`[data-table="${id}"]`)].find((x) => x.checkVisibility());
    const top = box.current?.getBoundingClientRect().top;
    if (!table || !top) return;
    const hidden = table.getBoundingClientRect().bottom + 12 - top;
    if (hidden > 0) window.scrollBy({ top: hidden });
  }, [id]);

  return (
    <div className="sticky bottom-[calc(6.25rem+env(safe-area-inset-bottom))] z-20 h-0 lg:bottom-6">
      <div ref={box} className="absolute inset-x-0 bottom-0">
        <section
          key={id}
          aria-label={title}
          aria-live="polite"
          onKeyDown={(e) => e.key === "Escape" && onClose()}
          className="table-card relative mx-auto max-w-md rounded-lg border border-gold/70 bg-night p-4 shadow-[0_-4px_32px_rgb(0_0_0/0.7)]"
        >
          <h3 className="pr-12 text-3xl leading-none text-gold-light">{title}</h3>
          {children}
          <button type="button" aria-label={close} onClick={onClose} className="absolute top-1 right-1 flex size-12 items-center justify-center text-mist hover:text-ivory">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </section>
      </div>
    </div>
  );
}
