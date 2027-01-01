import type { Lang } from "@content/types";
import { plan, tables, zones, type Table } from "@content/tables";

const chairGap = 7;

function outline(table: Table) {
  if (table.shape === "round") {
    const r = table.seats > 2 ? 17 : 13;
    return { w: r * 2, h: r * 2, r };
  }
  const long = 20 + table.seats * 9;
  return table.shape === "wide" ? { w: long, h: 28, r: 3 } : { w: 28, h: long, r: 3 };
}

/** Где стоят стулья вокруг столика. */
function chairs(table: Table) {
  const { w, h } = outline(table);
  if (table.shape === "round") {
    return Array.from({ length: table.seats }, (_, i) => {
      const angle = (i / table.seats) * Math.PI * 2 + (table.seats === 2 ? 0 : Math.PI / 4);
      const d = w / 2 + chairGap;
      // Округляем, чтобы сервер и телефон рисовали одинаково.
      return { x: +(table.x + Math.cos(angle) * d).toFixed(1), y: +(table.y + Math.sin(angle) * d).toFixed(1) };
    });
  }
  const perSide = Math.ceil(table.seats / 2);
  return Array.from({ length: table.seats }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const along = (Math.floor(i / 2) + 0.5) / perSide - 0.5;
    return table.shape === "wide"
      ? { x: +(table.x + along * w).toFixed(1), y: table.y + side * (h / 2 + chairGap) }
      : { x: table.x + side * (w / 2 + chairGap), y: +(table.y + along * h).toFixed(1) };
  });
}

export function FloorPlan({ lang, label, className = "" }: { lang: Lang; label: string; className?: string }) {
  return (
    <svg viewBox={`0 0 ${plan.width} ${plan.height}`} role="img" aria-label={label} className={className}>
      {zones.map((z) => (
        <g key={z.id}>
          <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="2" className="fill-night stroke-line" />
          <text x={z.x + 10} y={z.y + 19} className="fill-mist text-[12px]">
            {z.name[lang]}
          </text>
        </g>
      ))}
      {tables.map((t) => {
        const o = outline(t);
        return (
          <g key={t.id}>
            {chairs(t).map((c, i) => (
              <circle key={i} cx={c.x} cy={c.y} r="3.4" className="fill-gold/45" />
            ))}
            <rect x={t.x - o.w / 2} y={t.y - o.h / 2} width={o.w} height={o.h} rx={o.r} className="fill-ink stroke-gold" strokeWidth="1.2" />
            <text x={t.x} y={t.y + 4.5} textAnchor="middle" className="fill-gold-light text-[13px]">
              {t.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
