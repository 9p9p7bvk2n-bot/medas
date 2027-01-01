import type { Dictionary } from "@/i18n/ru";

/** Метка «Пример». Исчезает сама, когда в папке content стоит example: false. */
export function Example({ show, t, className = "" }: { show: boolean; t: Dictionary; className?: string }) {
  if (!show) return null;
  return (
    <span
      className={`inline-block rounded-sm border border-dashed border-garnet bg-garnet-deep px-2 py-0.5 align-middle font-sans text-xs leading-snug text-garnet ${className}`}
    >
      {t.example}
    </span>
  );
}
