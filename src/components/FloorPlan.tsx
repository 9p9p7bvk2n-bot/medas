import type { Lang } from "@content/types";
import { planWidth, tables, type Floor } from "@content/tables";
import { chairRadius, chairs, tableSize } from "@/lib/hall";

/** Схема одного этажа. Столы и стулья рисуются по данным из content/tables.ts. */
export function FloorPlan({ floor, lang, label }: { floor: Floor; lang: Lang; label: string }) {
  return (
    <svg viewBox={`0 0 ${planWidth} ${floor.height}`} role="img" aria-label={`${label}: ${floor.name[lang]}`} className="block w-full">
      <rect x="0.5" y="0.5" width={planWidth - 1} height={floor.height - 1} rx="2" className="fill-night stroke-line" />
      {tables
        .filter((t) => t.floor === floor.id)
        .map((t) => {
          const { w, h, corner } = tableSize(t);
          return (
            <g key={t.id}>
              {chairs(t).map((c, i) => (
                <circle key={i} cx={c.x} cy={c.y} r={chairRadius} className="fill-gold/50" />
              ))}
              <rect
                x={t.x - w / 2}
                y={t.y - h / 2}
                width={w}
                height={h}
                rx={corner}
                strokeWidth="1.2"
                className={floor.vip ? "fill-gold stroke-gold-light" : "fill-ink stroke-gold"}
              />
              <text x={t.x} y={t.y + 4.5} textAnchor="middle" className={`text-[13px] ${floor.vip ? "fill-ink font-medium" : "fill-gold-light"}`}>
                {t.id}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
