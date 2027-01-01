import type { Lang } from "@content/types";
import { planWidth, type Floor, type Table } from "@content/tables";
import { chairRadius, chairs, tableSize } from "@/lib/hall";

/** soon — только в панели: сейчас свободен, но скоро придут гости. */
export type TableState = "free" | "picked" | "busy" | "small" | "soon";

const look: Record<TableState, { chair: string; top: string; text: string }> = {
  free: { chair: "fill-gold/50", top: "fill-ink stroke-gold", text: "fill-gold-light" },
  picked: { chair: "fill-gold-light", top: "fill-gold stroke-gold-light", text: "fill-ink font-medium" },
  busy: { chair: "fill-mist/25", top: "fill-mist/20 stroke-mist/50", text: "fill-mist" },
  soon: { chair: "fill-gold/50", top: "fill-ink stroke-gold-light [stroke-dasharray:3_3]", text: "fill-gold-light" },
  small: { chair: "fill-mist/25", top: "fill-none stroke-mist/50 [stroke-dasharray:3_3]", text: "fill-mist" },
};

/** Один стол со стульями. Занятый перечёркнут, чтобы его отличали не только по цвету. */
export function TableShape({ table, state, vip }: { table: Pick<Table, "seats" | "x" | "y"> & { id?: number; floor?: Table["floor"] }; state: TableState; vip: boolean }) {
  const { w, h, corner } = tableSize(table);
  const { x, y } = table;
  const c = look[state];
  return (
    <>
      {chairs(table).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={chairRadius} className={c.chair} />
      ))}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={corner} strokeWidth="1.3" className={`transition-colors duration-300 ${c.top}`} />
      {vip && state !== "busy" && (
        <rect x={x - w / 2 + 3} y={y - h / 2 + 3} width={w - 6} height={h - 6} rx={Math.max(1, corner - 3)} strokeWidth="0.8" className={state === "picked" ? "fill-none stroke-ink/50" : state === "free" ? "fill-none stroke-gold/70" : "fill-none"} />
      )}
      {state === "busy" && <path d={`M${x - 11} ${y + 11}L${x + 11} ${y - 11}`} strokeWidth="1.3" className="stroke-mist/60" />}
      {table.id && (
        <text x={x} y={y + 4.5} textAnchor="middle" className={`text-[13px] ${c.text}`}>
          {table.id}
        </text>
      )}
    </>
  );
}

type Choice = { state: (t: Table) => TableState; describe: (t: Table) => string; onPick: (t: Table) => void };

/** Схема одного этажа. Если передать choice, свободные столы можно нажимать. */
export function FloorPlan({ floor, tables, lang, label, choice }: { floor: Floor; tables: Table[]; lang: Lang; label: string; choice?: Choice }) {
  return (
    <svg viewBox={`0 0 ${planWidth} ${floor.height}`} role={choice ? "group" : "img"} aria-label={`${label}: ${floor.name[lang]}`} className="block w-full select-none">
      <rect x="0.5" y="0.5" width={planWidth - 1} height={floor.height - 1} rx="2" className="fill-night stroke-line" />
      {tables
        .filter((t) => t.floor === floor.id)
        .map((t) => {
          if (!choice) {
            return (
              <g key={t.id}>
                <TableShape table={t} state="free" vip={floor.vip} />
              </g>
            );
          }
          const state = choice.state(t);
          const open = state === "free" || state === "picked";
          const hit = Math.max(78, tableSize(t).w + 12);
          return (
            <g
              key={t.id}
              role="button"
              tabIndex={open ? 0 : -1}
              aria-label={choice.describe(t)}
              aria-pressed={state === "picked"}
              aria-disabled={!open}
              data-table={t.id}
              onClick={() => open && choice.onPick(t)}
              onKeyDown={(e) => {
                if (open && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  choice.onPick(t);
                }
              }}
              className={`group outline-none ${open ? "cursor-pointer" : "cursor-not-allowed"}`}
            >
              {/* Невидимая область побольше, чтобы в стол было легко попасть пальцем. */}
              <rect x={t.x - hit / 2} y={t.y - 37} width={hit} height="74" rx="4" className="fill-transparent stroke-transparent group-focus-visible:stroke-gold-light" />
              <TableShape table={t} state={state} vip={floor.vip} />
            </g>
          );
        })}
    </svg>
  );
}
