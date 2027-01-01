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

/** Этажи. Ширина схемы всегда 360 точек, height — высота. Высота одинаковая, чтобы этажи плавно сменяли друг друга. */
export const planWidth = 360;
export const floors: Floor[] = [
  { id: 1, vip: false, name: { ru: "1 этаж", uz: "1-qavat", en: "1st floor" }, height: 660 },
  { id: 2, vip: true, name: { ru: "2 этаж, VIP", uz: "2-qavat, VIP", en: "2nd floor, VIP" }, height: 660 },
];

/** Зоны зала. На втором этаже у каждого стола своя комната. */
export const zones = {
  window: { ru: "У окна", uz: "Deraza yonida", en: "By the window" },
  stage: { ru: "У сцены", uz: "Sahna yonida", en: "By the stage" },
  center: { ru: "В центре", uz: "Markazda", en: "In the centre" },
  quiet: { ru: "Тихий угол", uz: "Sokin burchak", en: "Quiet corner" },
  amber: { ru: "Комната «Янтарь»", uz: "«Kahrabo» xonasi", en: "Amber Room" },
  emerald: { ru: "Комната «Изумруд»", uz: "«Zumrad» xonasi", en: "Emerald Room" },
  pearl: { ru: "Комната «Жемчуг»", uz: "«Marvarid» xonasi", en: "Pearl Room" },
  sapphire: { ru: "Комната «Сапфир»", uz: "«Sapfir» xonasi", en: "Sapphire Room" },
  golden: { ru: "Золотой зал", uz: "Oltin zal", en: "Golden Hall" },
} satisfies Record<string, Text>;

/** Подписи на схеме. */
export const signs = {
  amber: { ru: "Янтарь", uz: "Kahrabo", en: "Amber" },
  emerald: { ru: "Изумруд", uz: "Zumrad", en: "Emerald" },
  pearl: { ru: "Жемчуг", uz: "Marvarid", en: "Pearl" },
  sapphire: { ru: "Сапфир", uz: "Sapfir", en: "Sapphire" },
  golden: zones.golden,
  stage: { ru: "Сцена", uz: "Sahna", en: "Stage" },
  bar: { ru: "Бар", uz: "Bar", en: "Bar" },
  entrance: { ru: "Вход", uz: "Kirish", en: "Entrance" },
  up: { ru: "2 этаж", uz: "2-qavat", en: "2nd floor" },
  busy: { ru: "Занят", uz: "Band", en: "Taken" },
  soon: { ru: "Скоро", uz: "Tez orada", en: "Soon" },
  closed: { ru: "Закрыт", uz: "Yopiq", en: "Closed" },
  down: { ru: "1 этаж", uz: "1-qavat", en: "1st floor" },
} satisfies Record<string, Text>;

/** round — круглый стол, long — прямоугольный, sofa — с одной стороны диван. */
export type Form = "round" | "long" | "sofa";

export type Place = {
  floor: 1 | 2;
  zone: keyof typeof zones;
  form: Form;
  /** Центр стола: отступ слева и сверху. */
  x: number;
  y: number;
  /** 90 — стол повёрнут боком. */
  turn?: 90;
  /** Отдельная комната: слева, сверху, ширина, высота. */
  room?: [x: number, y: number, w: number, h: number];
};

/** Где стоит каждый стол. Эти места берутся отсюда, а не из базы. */
export const places: Record<number, Place> = {
  1: { floor: 1, zone: "window", form: "long", x: 48, y: 70 },
  2: { floor: 1, zone: "window", form: "long", x: 48, y: 148 },
  3: { floor: 1, zone: "window", form: "long", x: 48, y: 226 },
  4: { floor: 1, zone: "window", form: "long", x: 48, y: 304 },
  5: { floor: 1, zone: "window", form: "long", x: 48, y: 382 },

  6: { floor: 1, zone: "stage", form: "round", x: 119, y: 114 },
  7: { floor: 1, zone: "stage", form: "round", x: 190, y: 134 },
  8: { floor: 1, zone: "stage", form: "round", x: 261, y: 114 },
  9: { floor: 1, zone: "stage", form: "round", x: 119, y: 196 },

  10: { floor: 1, zone: "center", form: "long", x: 190, y: 234 },
  11: { floor: 1, zone: "center", form: "long", x: 190, y: 406 },
  12: { floor: 1, zone: "center", form: "round", x: 261, y: 282, turn: 90 },
  13: { floor: 1, zone: "center", form: "long", x: 261, y: 358, turn: 90 },
  14: { floor: 1, zone: "center", form: "round", x: 119, y: 358 },
  15: { floor: 1, zone: "center", form: "round", x: 119, y: 282 },

  16: { floor: 1, zone: "quiet", form: "sofa", x: 48, y: 506 },
  17: { floor: 1, zone: "quiet", form: "round", x: 126, y: 498 },
  18: { floor: 1, zone: "quiet", form: "sofa", x: 204, y: 506 },
  19: { floor: 1, zone: "quiet", form: "sofa", x: 60, y: 602 },
  20: { floor: 1, zone: "quiet", form: "round", x: 142, y: 598 },

  21: { floor: 2, zone: "amber", form: "sofa", x: 79, y: 112, room: [8, 8, 142, 196] },
  22: { floor: 2, zone: "emerald", form: "sofa", x: 281, y: 198, room: [210, 120, 142, 146] },
  23: { floor: 2, zone: "pearl", form: "sofa", x: 79, y: 322, room: [8, 218, 142, 196] },
  24: { floor: 2, zone: "sapphire", form: "sofa", x: 281, y: 355, room: [210, 280, 142, 134] },
  25: { floor: 2, zone: "golden", form: "sofa", x: 180, y: 552, room: [8, 440, 344, 212] },
};

export type Table = { id: number; floor: 1 | 2; seats: number; closed?: boolean };

export const tables: Table[] = Object.entries(places).map(([id, { floor }]) => ({ id: Number(id), floor, seats: seats[Number(id)] }));
