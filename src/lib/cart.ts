/** Корзина: код блюда → количество. Цен здесь нет, они всегда берутся из меню. */
export type Cart = Readonly<Record<string, number>>;

export const maxPerDish = 20;

const isQuantity = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0;

/** Разбирает сохранённую корзину. Всё непонятное молча отбрасывает. */
export function parseCart(raw: string | null): Cart {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null || Array.isArray(data)) return {};
    return Object.fromEntries(
      Object.entries(data)
        .filter(([, qty]) => isQuantity(qty))
        .map(([id, qty]) => [id, Math.min(qty as number, maxPerDish)]),
    );
  } catch {
    return {};
  }
}

/** Новая корзина с другим количеством блюда. Ноль убирает блюдо. */
export function withQuantity(cart: Cart, id: string, quantity: number): Cart {
  const rest = Object.fromEntries(Object.entries(cart).filter(([key]) => key !== id));
  if (!isQuantity(quantity)) return rest;
  // Порядок блюд в корзине не меняется, когда меняют количество.
  const next = Math.min(quantity, maxPerDish);
  return Object.hasOwn(cart, id)
    ? Object.fromEntries(Object.entries(cart).map(([key, v]) => [key, key === id ? next : v]))
    : { ...rest, [id]: next };
}

/** Сколько порций и на какую сумму. Блюда, которых нет в меню, не считаются. */
export function summarize(cart: Cart, prices: Readonly<Record<string, number>>) {
  let count = 0;
  let total = 0;
  for (const [id, quantity] of Object.entries(cart)) {
    if (!Object.hasOwn(prices, id)) continue;
    count += quantity;
    total += quantity * prices[id];
  }
  return { count, total };
}
