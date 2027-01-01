"use client";

import { useSyncExternalStore } from "react";
import { parseCart, withQuantity, type Cart } from "./cart";

const key = "medas-cart";
const empty: Cart = {};
const listeners = new Set<() => void>();

let lastRaw: string | null = null;
let lastCart: Cart = empty;
// Если телефон запрещает хранение, корзина живёт до закрытия страницы.
let memory: string | null = null;

function readRaw() {
  try {
    return localStorage.getItem(key) ?? memory;
  } catch {
    return memory;
  }
}

function read(): Cart {
  const raw = readRaw();
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastCart = parseCart(raw);
  }
  return lastCart;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Событие приходит, когда корзину поменяли в другой вкладке.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function setQuantity(id: string, quantity: number) {
  const raw = JSON.stringify(withQuantity(read(), id, quantity));
  try {
    localStorage.setItem(key, raw);
    memory = null;
  } catch {
    memory = raw;
  }
  listeners.forEach((listener) => listener());
}

/** null, пока страница ещё не узнала корзину гостя. */
export function useCart(): Cart | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
