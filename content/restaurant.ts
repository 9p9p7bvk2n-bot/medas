import type { Marked, Text } from "./types";

/** Название, адрес, телефон и часы работы. */
export const restaurant = {
  name: { ru: "Медас", uz: "Medas", en: "Medas" } satisfies Text,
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
  } satisfies Marked & { text: Text },
};
