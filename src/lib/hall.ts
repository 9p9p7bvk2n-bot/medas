import type { Table } from "@content/tables";

export const chairRadius = 3.4;
const chairGap = 7;

/** Шире стол рисовать нельзя, иначе он заденет соседний. Стулья тогда стоят плотнее. */
const widest = { 1: 74, 2: 108 };

/** До четырёх мест стол круглый, больше — прямоугольный и растёт вместе с числом мест. */
export function tableSize({ seats, floor = 2 }: Pick<Table, "seats"> & { floor?: Table["floor"] }) {
  if (seats <= 4) {
    const d = seats > 2 ? 34 : 27;
    return { w: d, h: d, corner: d / 2 };
  }
  return { w: Math.min(Math.ceil(seats / 2) * 17 + 6, widest[floor]), h: 28, corner: 3 };
}

/** Где рисовать стулья. */
export function chairs(table: Pick<Table, "seats" | "x" | "y"> & { floor?: Table["floor"] }) {
  const { w, h } = tableSize(table);
  // Округляем, чтобы сервер и телефон рисовали одинаково.
  const point = (x: number, y: number) => ({ x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) });
  if (table.seats <= 4) {
    const start = table.seats === 4 ? Math.PI / 4 : table.seats === 3 ? -Math.PI / 2 : 0;
    return Array.from({ length: table.seats }, (_, i) => {
      const angle = start + (i / table.seats) * Math.PI * 2;
      return point(table.x + Math.cos(angle) * (w / 2 + chairGap), table.y + Math.sin(angle) * (w / 2 + chairGap));
    });
  }
  const top = Math.ceil(table.seats / 2);
  return Array.from({ length: table.seats }, (_, i) => {
    const onTop = i < top;
    const inRow = onTop ? top : table.seats - top;
    const along = ((onTop ? i : i - top) + 0.5) / inRow - 0.5;
    return point(table.x + along * w, table.y + (onTop ? -1 : 1) * (h / 2 + chairGap));
  });
}

/** Сколько места стол занимает на схеме вместе со стульями. */
export function footprint(table: Pick<Table, "seats" | "x" | "y"> & { floor?: Table["floor"] }) {
  const { w, h } = tableSize(table);
  const points = chairs(table);
  const xs = [table.x - w / 2, table.x + w / 2, ...points.flatMap((p) => [p.x - chairRadius, p.x + chairRadius])];
  const ys = [table.y - h / 2, table.y + h / 2, ...points.flatMap((p) => [p.y - chairRadius, p.y + chairRadius])];
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}
