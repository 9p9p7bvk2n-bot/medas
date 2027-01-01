# Medas: сайт ресторана

- **Заменить примеры** (меню, цены, фото, столики, адрес): папка [`content`](content/README.md).
- **Посмотреть сайт:** `npm run build && npm start`, затем http://localhost:3000
- **Отправить столы в базу** после правки `content/tables.ts`: `npm run tables`
- **Сколько примеров осталось:** `npm run examples`

Переводы лежат в `src/i18n`, страницы в `src/app/[lang]`.
Правила брони: `src/lib/booking.ts`, таблицы и защита базы: `supabase/migrations`.
Ключи Supabase лежат только в `.env`, в git этот файл не попадает.
