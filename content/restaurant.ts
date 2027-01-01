import type { Marked, Text } from "./types";

/** Название, адрес, телефон и часы работы. */
export const restaurant = {
  name: { ru: "Medas Palace", uz: "Medas Palace", en: "Medas Palace" } satisfies Text,
  city: { ru: "Ташкент", uz: "Toshkent", en: "Tashkent" } satisfies Text,

  address: {
    example: true,
    text: {
      ru: "улица Примерная, 1",
      uz: "Namuna koʻchasi, 1",
      en: "1 Example Street",
    },
  } satisfies Marked & { text: Text },

  // Пока example: true, по номеру нельзя позвонить: он ненастоящий.
  phone: {
    example: true,
    text: "+998 00 000-00-00",
  } satisfies Marked & { text: string },

  hours: {
    example: true,
    open: "12:00",
    close: "23:00",
  } satisfies Marked & { open: string; close: string },

  about: {
    example: true,
    text: {
      ru: "Здесь будет рассказ о ресторане: кухня, шеф-повар, атмосфера зала.",
      uz: "Bu yerda restoran haqida hikoya boʻladi: oshxona, bosh oshpaz, zal muhiti.",
      en: "This is where the restaurant’s story goes: the kitchen, the chef, the mood of the room.",
    },
    // Части страницы «О ресторане». Можно добавлять и убирать.
    parts: [
      {
        title: { ru: "Кухня", uz: "Oshxona", en: "The kitchen" },
        text: {
          ru: "Место для рассказа о кухне: какие блюда здесь главные, откуда продукты, что готовят на открытом огне.",
          uz: "Oshxona haqida hikoya uchun joy: asosiy taomlar, mahsulotlar qayerdan keladi, olovda nimalar pishiriladi.",
          en: "A place for the kitchen’s story: the signature dishes, where the produce comes from, what is cooked over fire.",
        },
      },
      {
        title: { ru: "Шеф-повар", uz: "Bosh oshpaz", en: "The chef" },
        text: {
          ru: "Место для имени шеф-повара, его истории и портрета.",
          uz: "Bosh oshpazning ismi, hikoyasi va surati uchun joy.",
          en: "A place for the chef’s name, story and portrait.",
        },
      },
    ],
  } satisfies Marked & { text: Text; parts: { title: Text; text: Text }[] },
};
