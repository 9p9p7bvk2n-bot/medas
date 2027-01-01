import type { StaticImageData } from "next/image";
import type { Marked, Text } from "./types";
import chay from "./photos/chay.jpg";
import chizkeyk from "./photos/chizkeyk.jpg";
import govyadinaOvoschi from "./photos/govyadina-ovoschi.jpg";
import govyadinaPerec from "./photos/govyadina-perec.jpg";
import kapuchino from "./photos/kapuchino.jpg";
import kuricaOvoschi from "./photos/kurica-ovoschi.jpg";
import lososGril from "./photos/losos-gril.jpg";
import malina from "./photos/malina.jpg";
import plov from "./photos/plov.jpg";
import salatKurica from "./photos/salat-kurica.jpg";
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
    contents: { ru: "тыква, сливки, сыр, тыквенные семечки", uz: "qovoq, qaymoq, pishloq, qovoq urugʻi", en: "pumpkin, cream, cheese, pumpkin seeds" },
  },
  {
    id: "chicken-salad", category: "starters", photo: salatKurica, price: 64000, example: true,
    name: { ru: "Салат с курицей и яйцом", uz: "Tovuq va tuxumli salat", en: "Chicken and egg salad" },
    about: { ru: "Хрустящая курица на свежих листьях", uz: "Yangi barglar ustida qarsildoq tovuq", en: "Crisp chicken on fresh leaves" },
    contents: { ru: "курица, яйцо, листья салата, соус", uz: "tovuq, tuxum, salat bargi, qayla", en: "chicken, egg, lettuce, dressing" },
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
    id: "salmon", category: "mains", photo: lososGril, price: 185000, example: true,
    name: { ru: "Лосось с овощами", uz: "Sabzavotli losos", en: "Salmon with vegetables" },
    about: { ru: "С румяной корочкой, на тёмном соусе", uz: "Qizargan qobiqli, toʻq qayla ustida", en: "Golden crust, dark sauce" },
    contents: { ru: "лосось, кабачок, морковь, шпинат, соус", uz: "losos, qovoqcha, sabzi, ismaloq, qayla", en: "salmon, zucchini, carrot, spinach, sauce" },
  },
  {
    id: "beef-skewers", category: "grill", photo: govyadinaPerec, price: 76000, example: true, onHome: 3,
    name: { ru: "Шашлык из говядины", uz: "Mol goʻshti shashligi", en: "Beef shashlik" },
    about: { ru: "С углей, со сладким перцем", uz: "Choʻgʻda, bulgʻor qalampiri bilan", en: "Off the coals, with sweet pepper" },
    contents: { ru: "говядина, сладкий перец, красный лук", uz: "mol goʻshti, bulgʻor qalampiri, qizil piyoz", en: "beef, sweet pepper, red onion" },
  },
  {
    id: "chicken-skewers", category: "grill", photo: kuricaOvoschi, price: 59000, example: true,
    name: { ru: "Шашлык из курицы", uz: "Tovuq shashligi", en: "Chicken shashlik" },
    about: { ru: "С овощами, с дымком", uz: "Sabzavotlar bilan, tutun hidli", en: "With vegetables, lightly smoked" },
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
    id: "cappuccino", category: "drinks", photo: kapuchino, price: 32000, example: true,
    name: { ru: "Капучино", uz: "Kapuchino", en: "Cappuccino" },
    about: { ru: "С плотной молочной пеной", uz: "Quyuq sutli koʻpik bilan", en: "With dense milk foam" },
    contents: { ru: "эспрессо, молоко", uz: "espresso, sut", en: "espresso, milk" },
  },
];
