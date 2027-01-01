import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import type { Role, Staff } from "../admin";
import { checkPassword, checkTotp, unseal } from "../secrets";
import { fingerprint } from "../ticket";
import { db, keyFor } from "./db";

/** Сколько часов действует вход: одна смена с запасом. */
const shiftHours = 14;

// На настоящем сайте cookie уходит только по HTTPS, скрипты страницы и чужие сайты её не видят.
const secure = process.env.NODE_ENV === "production";
const cookieName = secure ? "__Host-medas-staff" : "medas-staff";
const cookie = { httpOnly: true, secure, sameSite: "strict", path: "/" } as const;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

// Хэш случайного пароля. Проверяем его, когда логина нет, чтобы по времени ответа нельзя было угадать логины.
const nobody = "scrypt$65536$8$2$cJq0o1l9WmV3dS1mZWRhcw$Zm9yLXRpbWluZy1vbmx5LW5vdC1hLXJlYWwtaGFzaC4";

export type SignInResult = "ok" | "wrong" | "limit";

export async function signInWith(login: string, password: string, code: string): Promise<SignInResult> {
  // На Vercel этот заголовок ставит сам хостинг, подделать его нельзя.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const client = fingerprint(keyFor("client"), ip);

  // Попытка записывается до проверки: так ограничение не обойти, отправив много запросов сразу.
  // Вместо логина отпечаток: в это поле по ошибке могут ввести пароль.
  const attempt = await db().rpc("login_attempt", { p_client: client, p_login: fingerprint(keyFor("client"), `login:${login}`) });
  if (attempt.error) throw new Error(attempt.error.message);
  if (attempt.data === null) return "limit";

  const { data: staff, error } = await db()
    .from("staff")
    .select("id, password_hash, totp_secret")
    .eq("login", login)
    .eq("active", true)
    .maybeSingle<{ id: number; password_hash: string; totp_secret: string }>();
  if (error) throw new Error(error.message);

  const passwordOk = await checkPassword(password, staff?.password_hash ?? nobody);
  // Не говорим, что именно неверно: логин, пароль или код.
  if (!staff || !passwordOk) return "wrong";
  const step = checkTotp(unseal(staff.totp_secret, keyFor("totp")), code, Date.now());
  if (step === null) return "wrong";

  const token = randomBytes(32).toString("base64url");
  const done = await db().rpc("login_success", { p_attempt: attempt.data, p_staff: staff.id, p_step: step, p_token_hash: hash(token), p_hours: shiftHours });
  if (done.error) throw new Error(done.error.message);
  if (!done.data) return "wrong";
  (await cookies()).set(cookieName, token, { ...cookie, maxAge: shiftHours * 3600 });
  return "ok";
}

/** Кто сейчас работает в панели. Каждый раз спрашиваем базу: выключенный сотрудник сразу теряет доступ. */
export async function currentStaff(): Promise<Staff | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const { data, error } = await db()
    .from("staff_sessions")
    .select("staff!inner (id, login, role, active)")
    .eq("token_hash", hash(token))
    // «now» превращает в текущее время сама база, по своим часам.
    .gt("expires_at", "now")
    .maybeSingle<{ staff: { id: number; login: string; role: Role; active: boolean } }>();
  if (error) throw new Error(error.message);
  if (!data?.staff.active) return null;
  const { id, login, role } = data.staff;
  return { id, login, role };
}

/** Проверка прав для каждого действия. Владельцу можно всё, администратору — брони и столы. */
export async function allowed(role: Role = "admin"): Promise<Staff | null> {
  // Браузер всегда сообщает, с какого сайта пришёл запрос. Чужой сайт отклоняет Next.js, пустое значение — мы.
  if (!(await headers()).get("origin")) return null;
  const staff = await currentStaff();
  return staff && (role === "admin" || staff.role === "owner") ? staff : null;
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) {
    const { error } = await db().from("staff_sessions").delete().eq("token_hash", hash(token));
    if (error) console.error("Вход не закрыт в базе:", error.message);
  }
  jar.set(cookieName, "", { ...cookie, maxAge: 0 });
}
