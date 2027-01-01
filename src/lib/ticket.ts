import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const sign = (key: string, text: string) => createHmac("sha256", key).update(text).digest("hex").slice(0, 32);

/**
 * Пропуск для формы: его выдаёт сайт, когда гость открыл страницу брони.
 * Робот, который шлёт заявки мимо страницы или слишком быстро, не пройдёт.
 */
export const minAge = 3_000;
export const maxAge = 6 * 60 * 60_000;

export function issueTicket(key: string, now: number): string {
  const time = now.toString(36);
  return `${time}.${sign(key, time)}`;
}

export function checkTicket(ticket: unknown, key: string, now: number): "ok" | "early" | "expired" | "bad" {
  const match = typeof ticket === "string" ? /^([0-9a-z]{6,10})\.([0-9a-f]{32})$/.exec(ticket) : null;
  if (!match || !timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(key, match[1])))) return "bad";
  const age = now - parseInt(match[1], 36);
  return age < minAge ? "early" : age > maxAge ? "expired" : "ok";
}

/** Сеть гостя: у IPv6 берём первую половину адреса, её выдают одному дому. */
export function network(ip: string): string {
  const v4 = /(\d+\.\d+\.\d+\.\d+)$/.exec(ip);
  if (v4) return v4[1];
  const [head, tail = ""] = ip.toLowerCase().split("%")[0].split("::");
  const left = head.split(":").filter(Boolean);
  const right = tail.split(":").filter(Boolean);
  const full = ip.includes("::") ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : left;
  return full.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, "")).join(":");
}

/**
 * Адрес гостя из заголовка x-forwarded-for. Берём последний: его дописывает сам хостинг.
 * Всё, что стоит раньше, гость мог прислать сам, чтобы обойти ограничение попыток.
 */
export const clientIp = (forwarded: string | null) => forwarded?.split(",").at(-1)?.trim() || "unknown";

/** Отпечаток сети: по нему можно считать заявки, но нельзя узнать адрес. */
export const fingerprint = (key: string, ip: string) => sign(key, network(ip));

/** Личная ссылка гостя. В базу попадает только её отпечаток. */
export const newToken = () => randomBytes(16).toString("base64url");
export const isToken = (v: string) => /^[A-Za-z0-9_-]{22}$/.test(v);
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
