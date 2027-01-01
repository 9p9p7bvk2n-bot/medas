import type { Form, Place } from "@content/tables";

// Мебель на схеме. Все размеры в точках схемы, центр стола — ноль.

const chairDepth = 6;
/** От края стола до наружного края спинки. */
const chairReach = 11.5;
const sofaReach = 14;

export type Furniture = {
  w: number;
  h: number;
  /** Сиденья и спинки уже готовыми линиями: так на телефоне рисуется быстрее. */
  seats: string;
  backs: string;
  sofa: { x: number; y: number; w: number; h: number; seams: string } | null;
  /** Где сидит каждый гость. */
  points: { x: number; y: number }[];
};

// Округляем, чтобы сервер и телефон рисовали одинаково.
const r = (v: number) => Number(v.toFixed(1));

/** Размер стола. Шире 70 на первом этаже нельзя, иначе он заденет соседний: стулья тогда стоят плотнее. */
function size(seats: number, form: Form, vip: boolean) {
  if (form === "round") {
    const d = seats <= 2 ? 31 : seats <= 4 ? 36 : seats <= 6 ? 40 : 44;
    return { w: d, h: d };
  }
  const inRow = Math.ceil(seats / 2);
  return vip ? { w: Math.min(inRow * 18 + 8, 108), h: 38 } : { w: Math.min(inRow * 14 + 14, 70), h: 31 };
}

/** Стулья, кресла и диваны вокруг стола: мест нарисовано ровно столько, сколько за столом. */
export function furniture(seats: number, form: Form, { vip = false, soft = vip }: { vip?: boolean; soft?: boolean } = {}): Furniture {
  const { w, h } = size(seats, form, vip);
  const out: Furniture = { w, h, seats: "", backs: "", sofa: null, points: [] };

  /** Одно место у края стола: (x, y) — край, (nx, ny) — направление от стола, room — сколько места по ширине. */
  function chair(x: number, y: number, nx: number, ny: number, room: number) {
    const half = Math.min(soft ? 12 : 10.5, room - 2.5) / 2;
    const at = (along: number, away: number) => `${r(x - ny * along + nx * away)} ${r(y + nx * along + ny * away)}`;
    const flat = half - chairDepth / 2;
    out.seats += `M${at(-flat, 5.2)}L${at(flat, 5.2)}`;
    // У кресла есть подлокотники, у стула только спинка.
    out.backs += soft ? `M${at(-half, 3.6)}L${at(-half, 8)}Q${at(-half, 10.4)} ${at(-half + 2.4, 10.4)}L${at(half - 2.4, 10.4)}Q${at(half, 10.4)} ${at(half, 8)}L${at(half, 3.6)}` : `M${at(-half, 9)}Q${at(0, 11.4)} ${at(half, 9)}`;
    out.points.push({ x: r(x + nx * 5.2), y: r(y + ny * 5.2) });
  }

  if (form === "round") {
    const start = seats === 4 ? Math.PI / 4 : seats === 3 ? -Math.PI / 2 : 0;
    const room = (Math.PI * (w + 10)) / seats;
    for (let i = 0; i < seats; i++) {
      const angle = start + (i / seats) * Math.PI * 2;
      const [nx, ny] = [Math.cos(angle), Math.sin(angle)];
      chair((nx * w) / 2, (ny * w) / 2, nx, ny, room);
    }
    return out;
  }

  const top = Math.ceil(seats / 2);
  const along = (i: number, count: number) => r(((i + 0.5) / count - 0.5) * w);
  if (form === "sofa") {
    const depth = sofaReach - 2;
    out.sofa = {
      x: r(-w / 2 - 1), y: r(-h / 2 - sofaReach), w: w + 2, h: depth,
      seams: Array.from({ length: top - 1 }, (_, i) => `M${r(((i + 1) / top - 0.5) * w)} ${r(-h / 2 - 2.5)}v${4 - depth}`).join(""),
    };
    for (let i = 0; i < top; i++) out.points.push({ x: along(i, top), y: r(-h / 2 - depth / 2 - 1) });
  } else {
    for (let i = 0; i < top; i++) chair(along(i, top), -h / 2, 0, -1, w / top);
  }
  const bottom = seats - top;
  for (let i = 0; i < bottom; i++) chair(along(i, bottom), h / 2, 0, 1, w / bottom);
  return out;
}

type Spot = Pick<Place, "x" | "y" | "form" | "floor" | "turn" | "room">;

/** Сколько места стол занимает на схеме вместе со стульями. */
export function footprint(place: Spot, seats: number) {
  const { w, h } = size(seats, place.form, place.floor === 2);
  const wide = place.form === "round" ? w / 2 + chairReach : w / 2 + 1;
  const tall = h / 2 + (place.form === "sofa" ? sofaReach : chairReach);
  const [dx, dy] = place.turn ? [tall, wide] : [wide, tall];
  return { left: place.x - dx, right: place.x + dx, top: place.y - dy, bottom: place.y + dy };
}

/** Куда можно нажать, чтобы попасть в стол: большой квадрат вокруг стола или вся комната. */
export function touchArea({ x, y, room }: Spot) {
  if (room) return { x: room[0], y: room[1], w: room[2], h: room[3] };
  return { x: x - 35, y: y - 35, w: 70, h: 70 };
}
