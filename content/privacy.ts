import { restaurant } from "./restaurant";
import type { Marked, Text } from "./types";

/**
 * Политика конфиденциальности. Описывает то, что сайт делает на самом деле.
 * Это черновик: его должен проверить юрист, потом поставьте example: false.
 * Вместо {days} сайт подставляет срок хранения из панели: вкладка «Настройки».
 */
export const privacy: Marked & { parts: { title: Text; text: Text }[] } = {
  example: true,
  parts: [
    {
      title: { ru: "Кто отвечает за данные", uz: "Maʼlumotlar uchun kim javob beradi", en: "Who is responsible for your data" },
      text: {
        ru: `Ресторан ${restaurant.name.ru}. Здесь нужно указать полное название компании, адрес и контакт для вопросов о данных.`,
        uz: `${restaurant.name.uz} restorani. Bu yerda kompaniyaning toʻliq nomi, manzili va maʼlumotlar boʻyicha aloqa koʻrsatiladi.`,
        en: `${restaurant.name.en} restaurant. The full company name, address and a contact for data questions go here.`,
      },
    },
    {
      title: { ru: "Что мы собираем", uz: "Nimalarni yigʻamiz", en: "What we collect" },
      text: {
        ru: "Только то, что вы пишете при брони: имя, телефон и комментарий, а также дату, время, стол и число гостей. Данные банковских карт сайт не спрашивает и не хранит.",
        uz: "Faqat bron paytida yozganlaringiz: ism, telefon va izoh, shuningdek sana, vaqt, stol va mehmonlar soni. Sayt bank kartasi maʼlumotlarini soʻramaydi va saqlamaydi.",
        en: "Only what you enter when booking: your name, phone number and comment, plus the date, time, table and number of guests. The site never asks for or stores bank card details.",
      },
    },
    {
      title: { ru: "Зачем", uz: "Nima uchun", en: "Why" },
      text: {
        ru: "Чтобы держать для вас стол и связаться с вами, если что-то изменится. Для рекламы мы эти данные не используем.",
        uz: "Siz uchun stolni saqlab turish va biror narsa oʻzgarsa, siz bilan bogʻlanish uchun. Bu maʼlumotlardan reklama uchun foydalanmaymiz.",
        en: "To hold your table and to contact you if something changes. We don’t use this data for advertising.",
      },
    },
    {
      title: { ru: "Защита от спама", uz: "Spamdan himoya", en: "Spam protection" },
      text: {
        ru: "Чтобы роботы не занимали столы, сайт считает заявки из одной сети. Сам сетевой адрес в базу не записывается, только его зашифрованный отпечаток.",
        uz: "Robotlar stollarni band qilmasligi uchun sayt bitta tarmoqdan kelgan soʻrovlarni sanaydi. Tarmoq manzilining oʻzi bazaga yozilmaydi, faqat uning shifrlangan izi yoziladi.",
        en: "To stop bots from taking tables, the site counts requests from the same network. The network address itself is not saved in the database, only an encrypted fingerprint of it.",
      },
    },
    {
      title: { ru: "Кто видит данные", uz: "Maʼlumotlarni kim koʻradi", en: "Who can see it" },
      text: {
        ru: "Сотрудники ресторана, которые принимают брони. Другие гости видят на схеме только то, что стол занят. База данных находится в Германии, её обслуживает компания Supabase.",
        uz: "Bronlarni qabul qiladigan restoran xodimlari. Boshqa mehmonlar sxemada faqat stol bandligini koʻradi. Maʼlumotlar bazasi Germaniyada joylashgan, unga Supabase kompaniyasi xizmat koʻrsatadi.",
        en: "Restaurant staff who handle bookings. Other guests only see on the plan that a table is taken. The database is located in Germany and is run by Supabase.",
      },
    },
    {
      title: { ru: "Сколько храним", uz: "Qancha saqlaymiz", en: "How long we keep it" },
      text: {
        ru: "{days} после даты визита. Потом бронь вместе с именем, телефоном и комментарием удаляется автоматически. Это касается и отменённых броней.",
        uz: "Tashrif sanasidan keyin {days}. Soʻng bron ism, telefon va izoh bilan birga avtomatik oʻchiriladi. Bekor qilingan bronlar ham shunday.",
        en: "{days} after the date of your visit. After that the booking is deleted automatically, along with the name, phone number and comment. This includes cancelled bookings.",
      },
    },
    {
      title: { ru: "Файлы cookie", uz: "Cookie fayllari", en: "Cookies" },
      text: {
        ru: "Сайт запоминает только выбранный вами язык. Счётчиков посещений и рекламных меток на сайте нет.",
        uz: "Sayt faqat siz tanlagan tilni eslab qoladi. Saytda tashrif hisoblagichlari va reklama belgilari yoʻq.",
        en: "The site only remembers the language you choose. There are no visitor counters or advertising trackers.",
      },
    },
    {
      title: { ru: "Ваши права", uz: "Sizning huquqlaringiz", en: "Your rights" },
      text: {
        ru: "Вы можете узнать, какие ваши данные у нас есть, попросить исправить их или удалить. Для этого свяжитесь с рестораном, контакты есть на странице «Контакты».",
        uz: "Bizda qanday maʼlumotlaringiz borligini bilishingiz, ularni tuzatish yoki oʻchirishni soʻrashingiz mumkin. Buning uchun restoran bilan bogʻlaning, aloqa maʼlumotlari «Aloqa» sahifasida.",
        en: "You can ask what data we hold about you and have it corrected or deleted. To do so, contact the restaurant using the details on the Contacts page.",
      },
    },
  ],
};
