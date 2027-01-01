"use client";

import { useActionState, useSyncExternalStore } from "react";
import { signIn, type SignInState } from "@/lib/server/admin";
import { button, input } from "./ui";

const text = {
  wrong: "Не подходит логин, пароль или код. Дождитесь нового кода и попробуйте ещё раз.",
  limit: "Слишком много попыток. Подождите 15 минут.",
  server: "Не получилось проверить. Попробуйте ещё раз чуть позже.",
};

const never = () => () => {};

export function LoginForm() {
  // По обычному http:// пароль ушёл бы по сети открытым текстом, поэтому там его даже не спрашиваем.
  const safe = useSyncExternalStore(never, () => window.isSecureContext, () => true);
  const [state, action, sending] = useActionState<SignInState, FormData>(signIn, { problem: null, login: "" });
  if (!safe) {
    return (
      <p role="alert" className="border border-garnet/50 p-5">
        Здесь войти нельзя: этот адрес не защищён, и пароль могли бы перехватить. Откройте панель по адресу, который начинается с https://, или на самом ноутбуке: http://localhost:3000/admin
      </p>
    );
  }
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="login">Логин</label>
        <input id="login" name="login" key={state.login} defaultValue={state.login} autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={64} className={input} />
      </div>
      <div>
        <label htmlFor="password">Пароль</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={200} className={input} />
      </div>
      <div>
        <label htmlFor="code">Код из приложения на телефоне</label>
        <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={7} placeholder="6 цифр" aria-describedby="login-problem" className={`${input} tracking-widest placeholder:tracking-normal`} />
      </div>
      <p id="login-problem" role="alert" className={state.problem ? "text-garnet" : "hidden"}>
        {state.problem && text[state.problem]}
      </p>
      <button type="submit" disabled={sending} className={`${button.gold} w-full`}>
        {sending ? "Проверяем…" : "Войти"}
      </button>
    </form>
  );
}
