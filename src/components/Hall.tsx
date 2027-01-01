import type { Lang } from "@content/types";
import { floors, hall, tables } from "@content/tables";
import { tableCount } from "@/i18n/format";
import type { Dictionary } from "@/i18n/ru";
import { Example } from "./Example";
import { FloorPlan } from "./FloorPlan";
import { FloorTabs } from "./FloorTabs";

/** Оба этажа с подписью, как читать схему. */
export function Hall({ lang, t }: { lang: Lang; t: Dictionary }) {
  return (
    <div className="mx-auto w-full max-w-md">
      <FloorTabs
        label={t.hall.label}
        floors={floors.map((f) => ({
          id: f.id,
          name: f.name[lang],
          note: tableCount(tables.filter((x) => x.floor === f.id).length, lang),
          plan: <FloorPlan floor={f} lang={lang} label={t.hall.label} />,
        }))}
      />
      <p className="mt-3 text-base leading-snug text-mist">{t.hall.legend}</p>
      <p className="mt-2">
        <Example show={hall.example} t={t} />
      </p>
    </div>
  );
}
