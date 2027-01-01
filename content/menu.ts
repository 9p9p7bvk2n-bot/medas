import type { StaticImageData } from "next/image";
import type { Marked, Text } from "./types";
import bulyon from "./photos/bulyon.jpg";
import chay from "./photos/chay.jpg";
import chizkeyk from "./photos/chizkeyk.jpg";
import govyadinaOvoschi from "./photos/govyadina-ovoschi.jpg";
import govyadinaPerec from "./photos/govyadina-perec.jpg";
import kofe from "./photos/kofe.jpg";
import kuricaOvoschi from "./photos/kurica-ovoschi.jpg";
import lososGril from "./photos/losos-gril.jpg";
import malina from "./photos/malina.jpg";
import plov from "./photos/plov.jpg";
import shashlyk from "./photos/shashlyk.jpg";
import shokolad from "./photos/shokolad.jpg";
import steykLuk from "./photos/steyk-luk.jpg";
import supTykva from "./photos/sup-tykva.jpg";
import tart from "./photos/tart.jpg";
import tostLosos from "./photos/tost-losos.jpg";

export type Category = { id: string; name: Text };
export type Dish = Marked & {
  id: string;
  category: string;
  photo: StaticImageData;
  name: Text;
  /** Описание */
  about: Text;
  /** Состав */
  contents: Text;
  /** Цена в сумах, без пробелов */
  price: number;
  /** Место на главной странице: 1, 2, 3… Без числа блюдо там не показывается. */
  onHome?: number;
};

export const categories: Category[] = [
  { id: "starters", name: { ru: "Закуски и супы", uz: "Gazak va shoʻrvalar", en: "Starters & soups" } },
  { id: "mains", name: { ru: "Горячее", uz: "Issiq taomlar", en: "Mains" } },
  { id: "grill", name: { ru: "Мангал", uz: "Mangal", en: "Charcoal grill" } },
  { id: "desserts", name: { ru: "Десерты", uz: "Shirinliklar", en: "Desserts" } },
  { id: "drinks", name: { ru: "Напитки", uz: "Ichimliklar", en: "Drinks" } },
];

export const dishes: Dish[] = [
  {
    id: "salmon-toast", category: "starters", photo: tostLosos, price: 78000, example: true,
    name: { ru: "Тост с лососем", uz: "Losos bilan tost", en: "Salmon toast" },
    about: { ru: "Слабосолёный лосось на хрустящем хлебе", uz: "Qarsildoq non ustida kam tuzlangan losos", en: "Lightly cured salmon on crisp bread" },
    contents: { ru: "хлеб, лосось, сливочный сыр, каперсы", uz: "non, losos, qaymoqli pishloq, kapers", en: "bread, salmon, cream cheese, capers" },
  },
  {
    id: "pumpkin-soup", category: "starters", photo: supTykva, price: 52000, example: true, onHome: 4,
    name: { ru: "Крем-суп из тыквы", uz: "Qovoqli krem-shoʻrva", en: "Pumpkin cream soup" },
    about: { ru: "Густой, с тыквенными семечками", uz: "Quyuq, qovoq urugʻi bilan", en: "Thick and smooth, with pumpkin seeds" },
    contents: { ru: "тыква, сливки, лук, тыквенные семечки", uz: "qovoq, qaymoq, piyoz, qovoq urugʻi", en: "pumpkin, cream, onion, pumpkin seeds" },
  },
  {
    id: "broth", category: "starters", photo: bulyon, price: 48000, example: true,
    name: { ru: "Бульон с фрикадельками", uz: "Frikadelkali bulyon", en: "Broth with meatballs" },
    about: { ru: "Прозрачный бульон со свежей зеленью", uz: "Yangi koʻkatli tiniq bulyon", en: "Clear broth with fresh herbs" },
    contents: { ru: "бульон, мясо, яйцо, зелень", uz: "bulyon, goʻsht, tuxum, koʻkatlar", en: "broth, meat, egg, herbs" },
  },
  {
    id: "plov", category: "mains", photo: plov, price: 95000, example: true, onHome: 1,
    name: { ru: "Ферганский плов", uz: "Fargʻonacha osh", en: "Fergana plov" },
    about: { ru: "Из казана, на живом огне", uz: "Qozonda, olovda pishirilgan", en: "Cooked in a cauldron over live fire" },
    contents: { ru: "рис, мясо, морковь, лук, зира", uz: "guruch, goʻsht, sabzi, piyoz, zira", en: "rice, meat, carrot, onion, cumin" },
  },
  {
    id: "beef-vegetables", category: "mains", photo: govyadinaOvoschi, price: 210000, example: true, onHome: 2,
    name: { ru: "Говядина с овощами", uz: "Sabzavotli mol goʻshti", en: "Beef with young vegetables" },
    about: { ru: "Розовая внутри, с молодой морковью", uz: "Ichi pushti, yosh sabzi bilan", en: "Served pink, with baby carrots" },
    contents: { ru: "говядина, морковь, зелёный лук, специи", uz: "mol goʻshti, sabzi, koʻk piyoz, ziravorlar", en: "beef, carrot, spring onion, spices" },
  },
  {
    id: "steak-onion", category: "mains", photo: steykLuk, price: 240000, example: true,
    name: { ru: "Стейк с хрустящим луком", uz: "Qarsildoq piyozli steyk", en: "Steak with crispy onion" },
    about: { ru: "Под мясным соусом", uz: "Goʻshtli qayla bilan", en: "With a rich meat sauce" },
    contents: { ru: "говядина, лук, мясной соус", uz: "mol goʻshti, piyoz, goʻshtli qayla", en: "beef, onion, meat sauce" },
  },
  {
    id: "salmon-grill", category: "mains", photo: lososGril, price: 185000, example: true,
    name: { ru: "Лосось на гриле", uz: "Grilda losos", en: "Grilled salmon" },
    about: { ru: "С салатом и лимоном", uz: "Salat va limon bilan", en: "With salad and lemon" },
    contents: { ru: "лосось, салат, томаты, лимон", uz: "losos, salat, pomidor, limon", en: "salmon, lettuce, tomato, lemon" },
  },
  {
    id: "lamb-shashlik", category: "grill", photo: shashlyk, price: 68000, example: true, onHome: 3,
    name: { ru: "Шашлык с луком", uz: "Piyozli shashlik", en: "Shashlik with onion" },
    about: { ru: "С углей, с золотистым луком", uz: "Choʻgʻda, tillarang piyoz bilan", en: "Off the coals, with golden onion" },
    contents: { ru: "мясо, лук, специи", uz: "goʻsht, piyoz, ziravorlar", en: "meat, onion, spices" },
  },
  {
    id: "beef-skewers", category: "grill", photo: govyadinaPerec, price: 76000, example: true,
    name: { ru: "Говядина с перцем", uz: "Bulgʻor qalampirli mol goʻshti", en: "Beef and pepper skewers" },
    about: { ru: "Сочные куски со сладким перцем", uz: "Shirin qalampirli sersuv goʻsht", en: "Juicy cuts with sweet pepper" },
    contents: { ru: "говядина, сладкий перец, красный лук", uz: "mol goʻshti, bulgʻor qalampiri, qizil piyoz", en: "beef, sweet pepper, red onion" },
  },
  {
    id: "chicken-skewers", category: "grill", photo: kuricaOvoschi, price: 59000, example: true,
    name: { ru: "Курица с овощами", uz: "Sabzavotli tovuq", en: "Chicken and vegetable skewers" },
    about: { ru: "На шпажках, с дымком", uz: "Sixchada, tutun hidi bilan", en: "On skewers, lightly smoked" },
    contents: { ru: "курица, сладкий перец, лук", uz: "tovuq, bulgʻor qalampiri, piyoz", en: "chicken, sweet pepper, onion" },
  },
  {
    id: "raspberry", category: "desserts", photo: malina, price: 56000, example: true, onHome: 5,
    name: { ru: "Малиновый мусс", uz: "Malinali muss", en: "Raspberry mousse" },
    about: { ru: "В кольце из свежих ягод", uz: "Yangi rezavorlar halqasida", en: "In a ring of fresh berries" },
    contents: { ru: "малина, сливки, крошка, мята", uz: "malina, qaymoq, ushoq, yalpiz", en: "raspberry, cream, crumble, mint" },
  },
  {
    id: "cheesecake", category: "desserts", photo: chizkeyk, price: 54000, example: true,
    name: { ru: "Чизкейк с ягодами", uz: "Rezavorli chizkeyk", en: "Berry cheesecake" },
    about: { ru: "С шоколадным соусом", uz: "Shokoladli qayla bilan", en: "With chocolate sauce" },
    contents: { ru: "сливочный сыр, печенье, ягоды, шоколад", uz: "qaymoqli pishloq, pechenye, rezavorlar, shokolad", en: "cream cheese, biscuit, berries, chocolate" },
  },
  {
    id: "chocolate", category: "desserts", photo: shokolad, price: 49000, example: true,
    name: { ru: "Шоколадный десерт", uz: "Shokoladli desert", en: "Chocolate dessert" },
    about: { ru: "Под тёплым шоколадом", uz: "Iliq shokolad ostida", en: "Under warm chocolate" },
    contents: { ru: "шоколад, сливки, сахар", uz: "shokolad, qaymoq, shakar", en: "chocolate, cream, sugar" },
  },
  {
    id: "tart", category: "desserts", photo: tart, price: 58000, example: true,
    name: { ru: "Фруктовый тарт", uz: "Mevali tart", en: "Fruit tart" },
    about: { ru: "Карамельная корочка", uz: "Karamelli qobiq", en: "With a caramelised top" },
    contents: { ru: "тесто, фрукты, сахар, масло", uz: "xamir, mevalar, shakar, sariyogʻ", en: "pastry, fruit, sugar, butter" },
  },
  {
    id: "tea", category: "drinks", photo: chay, price: 22000, example: true,
    name: { ru: "Чай с лимоном", uz: "Limonli choy", en: "Tea with lemon" },
    about: { ru: "Чёрный, горячий", uz: "Qora, issiq", en: "Black, served hot" },
    contents: { ru: "чёрный чай, лимон", uz: "qora choy, limon", en: "black tea, lemon" },
  },
  {
    id: "coffee", category: "drinks", photo: kofe, price: 26000, example: true,
    name: { ru: "Чёрный кофе", uz: "Qora qahva", en: "Black coffee" },
    about: { ru: "Без сахара", uz: "Shakarsiz", en: "No sugar" },
    contents: { ru: "кофе, вода", uz: "qahva, suv", en: "coffee, water" },
  },
];
