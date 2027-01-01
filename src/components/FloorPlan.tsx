import { useId } from "react";
import type { Lang } from "@content/types";
import { places, planWidth, signs, type Floor, type Place, type Table } from "@content/tables";
import { touchArea } from "@/lib/hall";
import { RoomPlan } from "./RoomPlan";
import { TableArt, type TableState } from "./TableArt";

export type { TableState };

/** В тихом углу часть столов из тёмного дерева, а бархат зелёный. */
const style = ({ form, zone }: Place) => (zone === "quiet" ? { wood: form === "sofa", color: "green" as const } : {});

type Choice = {
  state: (t: Table) => TableState;
  /** Стол, на который нажали: он загорается, как от свечи. */
  aimed: number | null;
  describe: (t: Table) => string;
  onPick: (t: Table, byKeyboard: boolean) => void;
  /** Название состояния в разметке, если оно отличается от вида. */
  name?: (t: Table) => string;
  /** Можно ли открыть стол, который занят. В панели можно всё. */
  all?: boolean;
};

/** Схема одного этажа. Если передать choice, столы можно нажимать. calm — спокойный вид для панели. */
export function FloorPlan({ floor, tables, lang, label, choice, calm = false }: { floor: Floor; tables: Table[]; lang: Lang; label: string; choice?: Choice; calm?: boolean }) {
  const glow = useId();
  const words = { busy: signs.busy[lang], soon: signs.soon[lang], closed: signs.closed[lang] };
  const own = tables.filter((t) => t.floor === floor.id && places[t.id]?.floor === floor.id).map((t) => ({ t, place: places[t.id], state: choice?.state(t) ?? ("free" as const) }));
  const inside = (t: Table, state: TableState) => (
    <g key={state} className="table-in">
      <TableArt id={t.id} seats={t.seats} form={places[t.id].form} turn={places[t.id].turn} vip={floor.vip} {...style(places[t.id])} state={state} aimed={choice?.aimed === t.id} words={words} />
    </g>
  );

  return (
    <div className="relative -mx-3 sm:mx-0">
      <RoomPlan floor={floor} lang={lang} calm={calm} />
      {/* Огонёк свечи: отдельный слой, чтобы телефон не перерисовывал всю схему. */}
      {!calm &&
        own
          .filter(({ t, state }) => state === "picked" || (choice?.aimed === t.id && state === "free"))
          .map(({ t, place }) => <span key={t.id} aria-hidden="true" className="candle" style={{ left: `${(place.x / planWidth) * 100}%`, top: `${(place.y / floor.height) * 100}%`, width: floor.vip ? "66%" : "46%" }} />)}
      <svg viewBox={`0 0 ${planWidth} ${floor.height}`} role={choice ? "group" : "img"} aria-label={`${label}: ${floor.name[lang]}`} className="absolute inset-0 size-full select-none">
        <defs>
          <radialGradient id={glow}>
            <stop offset="0.15" stopColor="#f0c87e" stopOpacity="0.5" />
            <stop offset="0.6" stopColor="#f0c87e" stopOpacity="0.17" />
            <stop offset="1" stopColor="#f0c87e" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Свет над свободными столами, тень над занятыми. */}
        {!calm &&
          own.map(({ t, place: { x, y, room }, state }) => (
            <g key={t.id} className="pointer-events-none">
              <ellipse cx={x} cy={y} rx={room ? room[2] / 2 : 45} ry={room ? 70 : 43} fill={`url(#${glow})`} className={`transition-opacity duration-500 ${state === "free" || state === "picked" ? "" : "opacity-0"}`} />
              {room && <rect x={room[0]} y={room[1]} width={room[2]} height={room[3]} className={`fill-black/45 transition-opacity duration-500 ${state === "free" || state === "picked" ? "opacity-0" : ""}`} />}
            </g>
          ))}
        {own.map(({ t, place, state }) => {
          const at = `translate(${place.x} ${place.y})`;
          if (!choice) return <g key={t.id} transform={at}>{inside(t, state)}</g>;
          const open = choice.all || state === "free" || state === "picked";
          const area = touchArea(place);
          return (
            <g
              key={t.id}
              role="button"
              tabIndex={open ? 0 : -1}
              aria-label={choice.describe(t)}
              aria-pressed={choice.all ? choice.aimed === t.id : state === "picked"}
              aria-disabled={!open}
              data-table={t.id}
              data-state={choice.name?.(t) ?? state}
              onClick={() => choice.onPick(t, false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  choice.onPick(t, true);
                }
              }}
              className="group cursor-pointer outline-none [-webkit-tap-highlight-color:transparent]"
            >
              {/* Невидимая область побольше, чтобы в стол было легко попасть пальцем. */}
              <rect x={area.x} y={area.y} width={area.w} height={area.h} rx="6" className={`fill-transparent group-focus-visible:stroke-gold-light ${calm && choice.aimed === t.id ? "stroke-gold-light" : "stroke-transparent"}`} />
              <g transform={at}>{inside(t, state)}</g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
