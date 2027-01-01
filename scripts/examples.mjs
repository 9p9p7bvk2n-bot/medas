// Показывает, какие данные на сайте всё ещё примеры.
import { readFileSync } from "node:fs";

const files = ["restaurant.ts", "menu.ts", "tables.ts", "places.ts", "privacy.ts"];
let total = 0;
for (const file of files) {
  const text = readFileSync(new URL(`../content/${file}`, import.meta.url), "utf8");
  const count = (text.match(/^(?!\s*(?:\/\/|\/?\*)).*\bexample: true\b/gm) ?? []).length;
  total += count;
  console.log(`${count ? "•" : "✓"} content/${file}: ${count ? `примеров осталось ${count}` : "всё заменено"}`);
}
console.log(total ? `\nВсего осталось заменить: ${total}` : "\nПримеров не осталось.");
