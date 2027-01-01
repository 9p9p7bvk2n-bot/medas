"use client";

import { useEffect } from "react";
import { button } from "@/components/admin/ui";

/** Если панель сломалась, новые брони не должны пройти незамеченными: она перезапускается сама. */
export default function AdminError({ error }: { error: Error }) {
  useEffect(() => {
    console.error(error);
    const again = setTimeout(() => window.location.reload(), 10_000);
    return () => clearTimeout(again);
  }, [error]);

  return (
    <main className="wrap py-16" role="alert">
      <h1 className="text-3xl text-garnet">Панель сбилась</h1>
      <p className="mt-3">Через 10 секунд она запустится сама. Брони не потеряны.</p>
      <button type="button" onClick={() => window.location.reload()} className={`${button.gold} mt-6`}>
        Запустить сейчас
      </button>
    </main>
  );
}
