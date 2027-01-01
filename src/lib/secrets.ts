import { createCipheriv, createDecipheriv, createHmac, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

/** Отдельный ключ для каждой задачи, чтобы сам секретный ключ нигде не использовался напрямую. */
export const deriveKey = (secret: string, purpose: "ticket" | "client" | "totp") => createHmac("sha256", secret).update(`medas:${purpose}`).digest("hex");

// Пароли ---------------------------------------------------------------------
export const minPassword = 12;
const cost = { N: 65536, r: 8, p: 2 };

const derive = (password: string, salt: Buffer, { N, r, p }: typeof cost) =>
  new Promise<Buffer>((resolve, reject) => {
    const options: ScryptOptions = { N, r, p, maxmem: 256 * N * r };
    scrypt(password.normalize("NFKC"), salt, 32, options, (error, key) => (error ? reject(error) : resolve(key)));
  });

/** Хэш пароля: проверить пароль по нему можно, узнать нельзя. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, cost);
  return ["scrypt", cost.N, cost.r, cost.p, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [kind, N, r, p, salt, key] = stored.split("$");
  if (kind !== "scrypt" || !key) return false;
  const expected = Buffer.from(key, "base64url");
  const actual = await derive(password, Buffer.from(salt, "base64url"), { N: Number(N), r: Number(r), p: Number(p) });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Почему пароль не подходит. null — подходит. */
export function weakPassword(password: string, login: string): string | null {
  if ([...password].length < minPassword) return `Нужно не меньше ${minPassword} знаков.`;
  if (password.length > 200) return "Слишком длинный пароль.";
  if (new Set(password.toLowerCase()).size < 6) return "Слишком простой пароль: мало разных знаков.";
  if (password.toLowerCase().includes(login)) return "В пароле не должно быть логина.";
  return null;
}

// Шифрование секрета 2FA ------------------------------------------------------
export function seal(text: string, key: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(key, "hex"), iv);
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

export function unseal(sealed: string, key: string): string {
  const raw = Buffer.from(sealed, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", Buffer.from(key, "hex"), raw.subarray(0, 12), { authTagLength: 16 });
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}

// Коды из приложения на телефоне (TOTP, RFC 6238) ------------------------------
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function newTotpSecret(): string {
  return Array.from(randomBytes(32), (byte) => alphabet[byte & 31]).join("");
}

function fromBase32(text: string): Buffer {
  const bits = [...text].map((c) => alphabet.indexOf(c).toString(2).padStart(5, "0")).join("");
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
}

export const totpStep = (at: number) => Math.floor(at / 30_000);

export function totpCode(secret: string, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const mac = createHmac("sha1", fromBase32(secret)).update(counter).digest();
  const offset = mac[mac.length - 1] & 15;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/** Возвращает номер тридцатисекундного окна, к которому подошёл код. Часы могут расходиться на одно окно. */
export function checkTotp(secret: string, code: string, at: number): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const now = totpStep(at);
  let found: number | null = null;
  for (const step of [now - 1, now, now + 1]) {
    if (timingSafeEqual(Buffer.from(totpCode(secret, step)), Buffer.from(code))) found = step;
  }
  return found;
}

export const totpLink = (secret: string, login: string) =>
  `otpauth://totp/${encodeURIComponent(`Medas Palace:${login}`)}?secret=${secret}&issuer=${encodeURIComponent("Medas Palace")}&algorithm=SHA1&digits=6&period=30`;
