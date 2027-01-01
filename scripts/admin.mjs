// Создаёт сотрудника панели или меняет ему пароль и код. Запуск: npm run admin
// Пароль вводится только здесь, на экране не виден и нигде не сохраняется: в базу попадает его хэш.
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { createClient } from "@supabase/supabase-js";
import qrcode from "qrcode-generator";
import { checkTotp, deriveKey, hashPassword, minPassword, newTotpSecret, seal, totpLink, weakPassword } from "../src/lib/secrets.ts";

const stop = (text) => {
  console.error(`\n${text}`);
  process.exit(1);
};
const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) stop("В файле .env нет SUPABASE_URL или SUPABASE_SECRET_KEY.");
if (!process.stdin.isTTY || !process.stdout.isTTY) stop("Запустите эту команду в обычном окне терминала: здесь нужно вводить пароль.");

let hidden = false;
const screen = new Writable({ write: (chunk, _, done) => (hidden ? done() : process.stdout.write(chunk, done)) });
const rl = createInterface({ input: process.stdin, output: screen, terminal: true });
rl.on("SIGINT", () => stop("Остановлено. Ничего не изменено."));
const ask = (text) => new Promise((resolve) => rl.question(text, (answer) => resolve(answer.trim())));
async function askHidden(text) {
  process.stdout.write(text);
  hidden = true;
  const answer = await new Promise((resolve) => rl.question("", resolve));
  hidden = false;
  process.stdout.write("\n");
  return answer;
}

const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const staff = await db.from("staff").select("id, login, role").order("id");
if (staff.error) stop(`База не готова: ${staff.error.message}\nСначала выполните в Supabase файл supabase/migrations/20270101000002_admin.sql.`);

console.log("\nMedas Palace: доступ в панель администратора\n");
if (staff.data.length) console.log(`Уже есть: ${staff.data.map((s) => `${s.login} (${s.role === "owner" ? "владелец" : "администратор"})`).join(", ")}\n`);

let login;
do {
  login = (await ask("Логин (латинские буквы и цифры, от 3 знаков): ")).toLowerCase();
} while (!/^[a-z0-9._-]{3,32}$/.test(login) && !console.log("Не подходит. Пример: azamat"));

const old = staff.data.find((s) => s.login === login);
let role = old?.role ?? "owner";
if (old) {
  if (!/^(да|д|y|yes)$/i.test(await ask(`«${login}» уже есть. Задать новый пароль и новый код? (да/нет): `))) stop("Ничего не изменено.");
} else if (staff.data.length) {
  role = (await ask("Кто это? 1 — владелец (видит всё), 2 — администратор (брони и столы): ")) === "1" ? "owner" : "admin";
}

let password;
for (;;) {
  password = await askHidden(`Пароль, не меньше ${minPassword} знаков (на экране его не видно): `);
  const problem = weakPassword(password, login);
  if (problem) console.log(problem);
  else if (password !== (await askHidden("Повторите пароль: "))) console.log("Пароли не совпали. Ещё раз.");
  else break;
}

const secret = newTotpSecret();
const qr = qrcode(0, "M");
qr.addData(totpLink(secret, login));
qr.make();
const size = qr.getModuleCount();
const dark = (r, c) => r >= 0 && c >= 0 && r < size && c < size && qr.isDark(r, c);
// Чёрное на белом при любой теме терминала. Одна строка терминала — две строки QR-кода.
const paint = (on, place) => `\x1b[${place};2;${on ? "0;0;0" : "255;255;255"}m`;
let picture = "";
for (let r = -2; r < size + 2; r += 2) {
  for (let c = -2; c < size + 2; c++) picture += `${paint(dark(r, c), 38)}${paint(dark(r + 1, c), 48)}▀`;
  picture += "\x1b[0m\n";
}
console.log(`
Откройте на телефоне приложение для кодов: Google Authenticator, Microsoft Authenticator или другое.
Нажмите «+» и отсканируйте этот код. Никому его не показывайте и не снимайте на фото.

${picture}
Если камера не читает код, введите ключ вручную: ${secret.match(/.{4}/g).join(" ")}
`);

for (let tries = 0; ; tries++) {
  if (tries === 5) stop("Код не подошёл. Проверьте, что на телефоне и компьютере верное время, и запустите команду снова.\nНичего не изменено.");
  const code = (await ask("Шесть цифр из приложения: ")).replace(/\s/g, "");
  if (checkTotp(secret, code, Date.now()) !== null) break;
  console.log("Не подходит. Дождитесь нового кода и введите его.");
}

const row = { login, role, password_hash: await hashPassword(password), totp_secret: seal(secret, deriveKey(SUPABASE_SECRET_KEY, "totp")), totp_step: 0, active: true };
const saved = await db.from("staff").upsert(row, { onConflict: "login" }).select("id").single();
if (saved.error) stop(`База не приняла данные: ${saved.error.message}`);
// После смены пароля старые входы на всех устройствах закрываются.
const closed = await db.from("staff_sessions").delete().eq("staff_id", saved.data.id);
if (closed.error) stop(`Пароль сменён, но старые входы не закрылись: ${closed.error.message}`);

rl.close();
console.log(`\nГотово. ${role === "owner" ? "Владелец" : "Администратор"} «${login}» может войти: адрес сайта и /admin.`);
console.log("Дождитесь нового кода в приложении, если этот скоро закончится.");
console.log("Сотрите экран терминала командой clear: на нём остался ключ.");
