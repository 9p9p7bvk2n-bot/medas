import type { StaffRefusal, Status } from "@/lib/admin";

export const input =
  "mt-1.5 block min-h-12 w-full rounded-sm border border-line bg-night px-3.5 py-2.5 text-ivory placeholder:text-mist/70 focus:border-gold focus:outline-none aria-invalid:border-garnet disabled:opacity-60";

const base = "inline-flex min-h-12 items-center justify-center rounded-sm px-5 text-center font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50";
export const button = {
  gold: `${base} bg-gold text-ink hover:bg-gold-light`,
  line: `${base} border border-gold/60 text-ivory hover:border-gold-light hover:text-gold-light`,
  danger: `${base} border border-garnet/60 text-garnet hover:bg-garnet-deep`,
};

export const statusText: Record<Status, string> = {
  new: "Ждёт подтверждения",
  confirmed: "Подтверждена",
  arrived: "Гость пришёл",
  cancelled: "Отменена",
  no_show: "Гость не пришёл",
};

export const problems: Record<StaffRefusal | "server" | "changed", string> = {
  date: "Выберите дату: от сегодня до 90 дней вперёд.",
  time: "Выберите время.",
  past: "Это время уже прошло.",
  guests: "Укажите число гостей.",
  table: "Выберите стол.",
  name: "Напишите имя, хотя бы две буквы.",
  phone: "Проверьте номер. Пример: 90 123-45-67.",
  comment: "Комментарий слишком длинный или в нём есть ссылка.",
  taken: "Этот стол на это время уже занят.",
  seats: "За этим столом не хватит мест.",
  closed: "Этот стол закрыт.",
  changed: "Бронь только что изменилась. Посмотрите её ещё раз.",
  server: "Не получилось. Проверьте интернет и попробуйте ещё раз.",
};

export function guestCount(n: number): string {
  const form = new Intl.PluralRules("ru").select(n);
  return `${n} ${form === "one" ? "гость" : form === "few" ? "гостя" : "гостей"}`;
}

/** +998901234567 → +998 90 123-45-67 */
export const prettyPhone = (phone: string) => phone.replace(/^\+998(\d\d)(\d{3})(\d\d)(\d\d)$/, "+998 $1 $2-$3-$4");

/** Вход закончился: страница загружается заново, и сервер сам открывает вход. Имена и телефоны с экрана пропадают. */
export const toLogin = () => window.location.reload();
