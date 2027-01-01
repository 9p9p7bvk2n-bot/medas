"use client";

import { useEffect, useRef, useState } from "react";

/** Разделы меню прилипают к верху экрана и подсвечивают текущий. */
export function CategoryNav({ items, label }: { items: { id: string; name: string }[]; label: string }) {
  const [active, setActive] = useState(items[0].id);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) seen.add(e.target.id);
          else seen.delete(e.target.id);
        }
        const first = items.find((i) => seen.has(i.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const i of items) {
      const el = document.getElementById(i.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (el && bar.current) bar.current.scrollTo({ left: el.offsetLeft - 20, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label={label} className="sticky top-0 z-10 border-b border-line bg-ink/95 backdrop-blur-md">
      <div ref={bar} className="wrap no-scrollbar relative flex gap-7 overflow-x-auto">
        {items.map((i) => (
          <a
            key={i.id}
            href={`#${i.id}`}
            aria-current={active === i.id ? "true" : undefined}
            className={`flex min-h-14 shrink-0 items-center border-b-2 transition-colors duration-300 ${
              active === i.id ? "border-gold text-gold-light" : "border-transparent text-mist hover:text-ivory"
            }`}
          >
            {i.name}
          </a>
        ))}
      </div>
    </nav>
  );
}
