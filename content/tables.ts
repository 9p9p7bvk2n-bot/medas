import type { Marked, Text } from "./types";

/**
 * Схема зала. Рисуется на листе 360 × 420 точек:
 * x — отступ слева, y — отступ сверху (центр столика).
 */
export type Zone = { id: string; name: Text; x: number; y: number; w: number; h: number };
export type Table = Marked & {
  id: number;
  seats: number;
  shape: "round" | "wide" | "tall";
  x: number;
  y: number;
};

export const plan = { width: 360, height: 420 };

export const zones: Zone[] = [
  { id: "terrace", name: { ru: "Терраса", uz: "Terrasa", en: "Terrace" }, x: 6, y: 6, w: 348, h: 96 },
  { id: "main", name: { ru: "Основной зал", uz: "Asosiy zal", en: "Main hall" }, x: 6, y: 110, w: 226, h: 304 },
  { id: "vip1", name: { ru: "VIP 1", uz: "VIP 1", en: "VIP 1" }, x: 240, y: 110, w: 114, h: 156 },
  { id: "vip2", name: { ru: "VIP 2", uz: "VIP 2", en: "VIP 2" }, x: 240, y: 274, w: 114, h: 140 },
];

export const tables: Table[] = [
  { id: 1, seats: 2, shape: "round", x: 70, y: 62, example: true },
  { id: 2, seats: 2, shape: "round", x: 180, y: 62, example: true },
  { id: 3, seats: 2, shape: "round", x: 290, y: 62, example: true },
  { id: 4, seats: 4, shape: "round", x: 65, y: 168, example: true },
  { id: 5, seats: 4, shape: "round", x: 173, y: 168, example: true },
  { id: 6, seats: 2, shape: "round", x: 65, y: 236, example: true },
  { id: 7, seats: 2, shape: "round", x: 173, y: 236, example: true },
  { id: 8, seats: 4, shape: "round", x: 65, y: 304, example: true },
  { id: 9, seats: 4, shape: "round", x: 173, y: 304, example: true },
  { id: 10, seats: 6, shape: "wide", x: 119, y: 374, example: true },
  { id: 11, seats: 8, shape: "tall", x: 297, y: 196, example: true },
  { id: 12, seats: 6, shape: "tall", x: 297, y: 352, example: true },
];
