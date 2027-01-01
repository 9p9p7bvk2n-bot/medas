import type { Marked, Text } from "./types";

/** Когда число мест и расстановка станут настоящими, поставьте example: false. */
export const hall: Marked = { example: true };

/**
 * ЧИСЛО МЕСТ ЗА СТОЛАМИ
 * Слева номер стола, справа число мест, от 1 до 12.
 * Это начальный список. Сейчас число мест меняют в панели: вкладка «Зал».
 */
export const seats: Record<number, number> = {
  // 1 этаж
  1: 2,
  2: 4,
  3: 4,
  4: 2,
  5: 4,
  6: 4,
  7: 4,
  8: 4,
  9: 2,
  10: 6,
  11: 6,
  12: 2,
  13: 4,
  14: 4,
  15: 4,
  16: 4,
  17: 2,
  18: 6,
  19: 6,
  20: 2,
  // 2 этаж, VIP
  21: 6,
  22: 6,
  23: 6,
  24: 8,
  25: 10,
};

export type Floor = { id: 1 | 2; vip: boolean; name: Text; height: number };

/** Этажи. Ширина схемы всегда 360 точек, height — высота. */
export const planWidth = 360;
export const floors: Floor[] = [
  { id: 1, vip: false, name: { ru: "1 этаж", uz: "1-qavat", en: "1st floor" }, height: 436 },
  { id: 2, vip: true, name: { ru: "2 этаж, VIP", uz: "2-qavat, VIP", en: "2nd floor, VIP" }, height: 232 },
];

/** Где стоят столы: номер, этаж, отступ слева, отступ сверху (до центра стола). */
const places: [id: number, floor: 1 | 2, x: number, y: number][] = [
  [1, 1, 52, 60],
  [2, 1, 137, 60],
  [3, 1, 223, 60],
  [4, 1, 308, 60],
  [5, 1, 52, 139],
  [6, 1, 137, 139],
  [7, 1, 223, 139],
  [8, 1, 308, 139],
  [9, 1, 52, 218],
  [10, 1, 137, 218],
  [11, 1, 223, 218],
  [12, 1, 308, 218],
  [13, 1, 52, 297],
  [14, 1, 137, 297],
  [15, 1, 223, 297],
  [16, 1, 308, 297],
  [17, 1, 52, 376],
  [18, 1, 137, 376],
  [19, 1, 223, 376],
  [20, 1, 308, 376],
  [21, 2, 66, 70],
  [22, 2, 180, 70],
  [23, 2, 294, 70],
  [24, 2, 104, 162],
  [25, 2, 248, 162],
];

export type Table = { id: number; floor: 1 | 2; seats: number; x: number; y: number; closed?: boolean };

export const tables: Table[] = places.map(([id, floor, x, y]) => ({ id, floor, seats: seats[id], x, y }));
