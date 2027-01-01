import { useId } from "react";
import type { Lang } from "@content/types";
import { places, planWidth, type Floor, type Form, type Table } from "@content/tables";
import { furniture, touchArea } from "@/lib/hall";
import { RoomPlan } from "./RoomPlan";

/** small — мест меньше, чем гостей. taken и soon бывают только в панели: стол занят или скоро придут гости. */
export type TableState = "free" | "picked" | "busy" | "small" | "taken" | "soon";

const wood = "fill-[#1d2b24]";
const look: Record<TableState, { seat: string; back: string; sofa: string; top: string; text: string }> = {
  free: { seat: "stroke-[#8f7547]", back: "stroke-gold", sofa: "fill-[#6b5630] stroke-gold", top: `${wood} stroke-gold`, text: "fill-gold-light stroke-[#1d2b24]" },
  picked: { seat: "stroke-gold", back: "stroke-gold-light", sofa: "fill-[#a5834a] stroke-gold-light", top: "fill-gold-light stroke-[#fff3d6]", text: "fill-ink stroke-gold-light" },
  busy: { seat: "stroke-[#26302b]", back: "stroke-[#46504a]", sofa: "fill-[#1b2420] stroke-[#46504a]", top: "fill-[#080c0a] stroke-[#5d6761]", text: "fill-mist stroke-[#080c0a]" },
  small: { seat: "stroke-[#26302b]", back: "stroke-[#3a443e]", sofa: "fill-none stroke-[#46504a]", top: "fill-ink/60 stroke-mist/70 [stroke-dasharray:3_3]", text: "fill-mist stroke-ink" },
  taken: { seat: "stroke-gold", back: "stroke-gold-light", sofa: "fill-[#a5834a] stroke-gold-light", top: "fill-gold stroke-gold-light", text: "fill-ink stroke-gold" },
  soon: { seat: "stroke-[#8f7547]", back: "stroke-gold", sofa: "fill-[#6b5630] stroke-gold", top: `${wood} stroke-gold-light [stroke-dasharray:4_3]`, text: "fill-gold-light stroke-[#1d2b24]" },
};

/** Один стол с мебелью, центр в нуле. Занятый перечёркнут, маленький обведён пунктиром, на выбранном горит свеча: отличить можно и без цвета. */
export function TableShape({ id, seats, form = "round", turn, state, vip = false, soft, aimed = false }: {
  id?: number; seats: number; form?: Form; turn?: number; state: TableState; vip?: boolean; soft?: boolean; aimed?: boolean;
}) {
  const { w, h, seats: sitting, backs, sofa } = furniture(seats, form, { vip, soft });
  const c = look[state];
  const corner = form === "round" ? w / 2 : 4;
  const fade = "transition-colors duration-300";
  const candle = state === "picked";
  // На втором этаже столы из тёплого дерева.
  const warm = vip && (state === "free" || state === "soon");
  // Черта занятого стола идёт из угла в угол, но не под номером на круглом столе.
  const [cx, cy] = form === "round" ? [w * 0.36, h * 0.36] : [w / 2 - 2, h / 2 - 2];
  const number = vip ? 21 : 18;
  return (
    <>
      <g transform={turn ? `rotate(${turn})` : undefined} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {sofa && (
          <>
            <rect x={sofa.x} y={sofa.y} width={sofa.w} height={sofa.h} rx="3.5" strokeWidth="1" className={`${fade} ${c.sofa}`} />
            <path d={`M${sofa.x + 3} ${sofa.y + 3}h${sofa.w - 6}${sofa.seams}`} strokeWidth="0.9" className={`${fade} ${c.back}`} />
          </>
        )}
        <path d={sitting} strokeWidth="6" className={`${fade} ${c.seat}`} />
        <path d={backs} strokeWidth="1.6" className={`${fade} ${c.back}`} />
        <rect x={-w / 2 + 1.5} y={-h / 2 + 2.5} width={w} height={h} rx={corner} className="fill-black/40" />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={corner} strokeWidth={aimed ? 2.6 : 1.4} className={`${fade} ${warm ? c.top.replace(wood, "fill-[#382a14]") : c.top} ${aimed ? "stroke-[#fff3d6]" : ""}`} />
        {state === "free" && <rect x={-w / 2 + 3} y={-h / 2 + 3} width={w - 6} height={h - 6} rx={Math.max(1.5, corner - 3)} strokeWidth="0.7" className="stroke-gold/45" />}
        {state === "busy" && <path d={`M${-cx} ${cy}L${cx} ${-cy}`} strokeWidth="1.5" className="stroke-mist/70" />}
      </g>
      {candle && <path d="M0 -4.5C-2.3 -4.5 -3 -6.2 -2.3 -8C-1.7 -9.5 -0.4 -10.3 0 -12.5C1.2 -10.6 2.7 -9 2.7 -7C2.7 -5.5 1.7 -4.5 0 -4.5Z" transform={vip ? "translate(0 -3) scale(1.15)" : undefined} className="fill-[#b4501a]" />}
      {id && (
        <text y={(candle ? 3.5 : 0) + number * 0.35} textAnchor="middle" fontSize={candle && !vip ? 16 : number} strokeWidth="3" paintOrder="stroke" className={`font-semibold tabular-nums ${fade} ${warm ? "fill-[#fbe6bb] stroke-[#382a14]" : c.text}`}>
          {id}
        </text>
      )}
    </>
  );
}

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
  const own = tables.filter((t) => t.floor === floor.id && places[t.id]?.floor === floor.id).map((t) => ({ t, place: places[t.id], state: choice?.state(t) ?? ("free" as const) }));
  const inside = (t: Table, state: TableState) => <TableShape id={t.id} seats={t.seats} form={places[t.id].form} turn={places[t.id].turn} vip={floor.vip} soft={floor.vip || places[t.id].zone === "quiet"} state={state} aimed={choice?.aimed === t.id} />;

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
