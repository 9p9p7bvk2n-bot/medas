import { redirect } from "next/navigation";
import { Suspense } from "react";
import { restaurant } from "@content/restaurant";
import { LoginForm } from "@/components/admin/LoginForm";
import { currentStaff } from "@/lib/server/auth";

export default function LoginPage() {
  return (
    <main className="wrap flex min-h-svh max-w-md flex-col justify-center py-12">
      <h1 className="text-5xl text-gold-light">{restaurant.name.ru}</h1>
      <p className="mt-2 mb-8 text-mist">Вход для сотрудников</p>
      <LoginForm />
      <Suspense>
        <AlreadyIn />
      </Suspense>
    </main>
  );
}

/** Кто уже вошёл, сразу попадает в панель. */
async function AlreadyIn() {
  if (await currentStaff()) redirect("/admin");
  return null;
}
