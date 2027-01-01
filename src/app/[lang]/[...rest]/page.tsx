import { notFound } from "next/navigation";

/** Любой незнакомый адрес: показываем «Такой страницы нет» на языке гостя. */
export default function UnknownPage() {
  notFound();
}
