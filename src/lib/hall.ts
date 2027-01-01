import type { Form, Place } from "@content/tables";

// Размеры мебели на схеме. Одна точка — примерно 3 см, центр стола — ноль.

/** Стул одинаковый у всех столов: ширина вместе со спинкой и сколько он выступает из-под стола. */
export const chair = { width: 16.8, out: 12.8 };
export const sofa = { out: 15, arm: 4 };
/** Обычное расстояние между соседними стульями. */
const step = 18.8;
/** Шире на первом этаже нельзя: рядом другие столы. */
const widest = 68;

/** Место гостя: край стола напротив него и поворот, 0 — гость сидит снизу. */
export type Seat = { x: number; y: number; angle: number; onSofa: boolean };
export type Layout = {
  round: boolean;
  w: number;
  h: number;
  seats: Seat[];
  /** Меньше единицы, только если в панели поставили больше восьми мест за столом первого этажа. */
  scale: number;
  /** Сколько мест на диване. */
  sofa: number;
  /** Где на столе свечи и цветы: они не должны попасть на тарелки и табличку. */
  candles: [number, number][];
  flowers: [number, number][];
};

// Округляем, чтобы сервер и телефон рисовали одинаково.
export const near = (v: number) => Number(v.toFixed(2)) || 0;
const turned = (deg: number) => (deg * Math.PI) / 180;

/** Стол и места вокруг него. */
export function layout(seats: number, form: Form, { vip = false, turn = 0 }: { vip?: boolean; turn?: number } = {}): Layout {
  if (form === "round") {
    const radius = seats <= 2 ? 16 : seats <= 4 ? 20 : 22;
    // Сверху всегда промежуток, там свеча. Двое сидят друг напротив друга.
    const first = seats <= 2 ? 0 : 180 / seats;
    return {
      round: true, w: radius * 2, h: radius * 2, sofa: 0,
      scale: Math.min(1, (2 * Math.PI * (radius + 1)) / seats / 15.6),
      seats: Array.from({ length: seats }, (_, i) => {
        const a = first + (i / seats) * 360;
        return { x: near(radius * Math.sin(turned(a))), y: near(-radius * Math.cos(turned(a))), angle: near((a + 180) % 360), onSofa: false };
      }),
      candles: [seats <= 2 ? [9.4, -9.2] : seats <= 4 ? [0, -11.6] : [0, -9.4]],
      flowers: seats === 4 ? [[0, 11.2]] : [],
    };
  }

  const top = Math.ceil(seats / 2);
  const gap = vip ? step : Math.min(step, (widest - 2) / top);
  const w = near(top === 1 ? 27 : Math.min(top * step + 3.8, vip ? Infinity : widest));
  // Повёрнутый стол с местом посередине чуть шире, чтобы табличка не легла на тарелку.
  const h = vip ? 36 : turn && top > 2 && top % 2 ? 38 : 32;
  const row = (count: number) => Array.from({ length: count }, (_, i) => near((i - (count - 1) / 2) * gap));
  const spot = (x: number, y: number, angle: number, onSofa: boolean): Seat => (turn ? { x: near(-y), y: x, angle: (angle + 90) % 360, onSofa } : { x, y, angle, onSofa });
  const put = (x: number): [number, number] => (turn ? [0, x] : [x, 0]);
  const side = top === 2 ? 15 : vip ? 20 : 18.8;
  return {
    round: false, w: turn ? h : w, h: turn ? w : h,
    scale: Math.min(1, gap / 16.2),
    sofa: form === "sofa" ? top : 0,
    seats: [...row(top).map((x) => spot(x, -h / 2, 180, form === "sofa")), ...row(seats - top).map((x) => spot(x, h / 2, 0, false))],
    candles: top === 1 ? [[9.4, turn ? 9.4 : -9.8]] : top > 3 ? [put(-side), put(side)] : [put(-side)],
    flowers: top === 1 ? [] : top > 4 ? [put(-side - 15), put(side + 15)] : top > 3 ? [] : [put(side)],
  };
}

type Spot = Pick<Place, "x" | "y" | "form" | "floor" | "turn" | "room">;

/** Сколько места стол занимает на схеме вместе со стульями. */
export function footprint(place: Spot, seats: number) {
  const l = layout(seats, place.form, { vip: place.floor === 2, turn: place.turn });
  const box = { left: -l.w / 2, right: l.w / 2, top: -l.h / 2, bottom: l.h / 2 };
  const add = (x: number, y: number) => {
    box.left = Math.min(box.left, x);
    box.right = Math.max(box.right, x);
    box.top = Math.min(box.top, y);
    box.bottom = Math.max(box.bottom, y);
  };
  for (const s of l.seats.filter((x) => !x.onSofa)) {
    const [sin, cos] = [Math.sin(turned(s.angle)), Math.cos(turned(s.angle))];
    // Углы спинки стула: она дугой, поэтому по краям выступает меньше.
    for (const [along, away] of [[0, chair.out], [-6, chair.out - 1.5], [6, chair.out - 1.5], [-chair.width / 2, 5], [chair.width / 2, 5]])
      add(s.x + (along * cos - away * sin) * l.scale, s.y + (along * sin + away * cos) * l.scale);
  }
  if (l.sofa) {
    add(-l.w / 2 - sofa.arm, -l.h / 2 - sofa.out);
    add(l.w / 2 + sofa.arm, 0);
  }
  return { left: place.x + box.left, right: place.x + box.right, top: place.y + box.top, bottom: place.y + box.bottom };
}

/** Куда можно нажать, чтобы попасть в стол: большой квадрат вокруг стола или вся комната. */
export function touchArea({ x, y, room }: Spot) {
  if (room) return { x: room[0], y: room[1], w: room[2], h: room[3] };
  return { x: x - 35, y: y - 35, w: 70, h: 70 };
}
