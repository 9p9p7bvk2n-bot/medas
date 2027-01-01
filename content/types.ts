export const langs = ["ru", "uz", "en"] as const;
export type Lang = (typeof langs)[number];

/** Текст сразу на трёх языках. */
export type Text = Record<Lang, string>;

/**
 * example: true  — это пример, на сайте рядом появится метка «Пример».
 * example: false — настоящие данные, метка исчезнет.
 */
export type Marked = { example: boolean };
