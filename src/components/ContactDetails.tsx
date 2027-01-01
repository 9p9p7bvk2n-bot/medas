import type { ComponentProps } from "react";
import type { Lang } from "@content/types";
import { restaurant } from "@content/restaurant";
import type { Dictionary } from "@/i18n/ru";
import { Example } from "./Example";

/** Метка «Пример» отдельной строкой под данными. */
function Note(props: ComponentProps<typeof Example>) {
  return props.show ? (
    <span className="mt-1 block">
      <Example {...props} />
    </span>
  ) : null;
}

/** Адрес, телефон и часы работы: на главной и на странице «Контакты». */
export function ContactDetails({ lang, t }: { lang: Lang; t: Dictionary }) {
  const { address, phone, hours } = restaurant;
  return (
    <dl className="mt-8 grid gap-x-10 lg:grid-cols-3">
      <div className="border-t border-line py-5">
        <dt className="text-sm text-mist">{t.home.address}</dt>
        <dd className="mt-1 text-xl">
          {restaurant.city[lang]}, {address.text[lang]}
          <Note show={address.example} t={t} />
        </dd>
      </div>
      <div className="border-t border-line py-5">
        <dt className="text-sm text-mist">{t.home.phone}</dt>
        <dd className="mt-1 text-xl">
          {phone.example ? (
            phone.text
          ) : (
            <a href={`tel:${phone.text.replace(/[^+\d]/g, "")}`} className="text-gold-light">
              {phone.text}
            </a>
          )}
          <Note show={phone.example} t={t} />
        </dd>
      </div>
      <div className="border-t border-line py-5">
        <dt className="text-sm text-mist">{t.home.hours}</dt>
        <dd className="mt-1 text-xl">
          {hours.open}–{hours.close}, {t.home.everyDay}
          <Note show={hours.example} t={t} />
        </dd>
      </div>
    </dl>
  );
}
