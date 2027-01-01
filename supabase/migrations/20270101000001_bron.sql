-- Medas: столы и брони.
-- Запускается один раз в Supabase: SQL Editor → вставить всё → Run.
-- В скрипте нет паролей и ключей.

begin;

-- Нужно, чтобы база сама запрещала две брони одного стола на одно время.
create extension if not exists btree_gist with schema extensions;

-- 1. Столы ------------------------------------------------------------------
create table public.dining_tables (
  id         smallint primary key check (id > 0),
  floor      smallint not null check (floor in (1, 2)),
  vip        boolean  not null default false,
  seats      smallint not null check (seats between 1 and 12),
  x          smallint not null,
  y          smallint not null,
  active     boolean  not null default true,
  updated_at timestamptz not null default now()
);
alter table public.dining_tables enable row level security;

-- 2. Брони: здесь имена и телефоны гостей -----------------------------------
create table public.bookings (
  id         uuid primary key default gen_random_uuid(),
  table_id   smallint not null references public.dining_tables (id),
  starts_at  timestamptz not null,
  ends_at    timestamptz not null,
  guests     smallint not null check (guests between 1 and 12),
  name       text not null check (char_length(name) between 2 and 60),
  phone      text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  comment    text not null default '' check (char_length(comment) <= 300),
  lang       text not null check (lang in ('ru', 'uz', 'en')),
  status     text not null default 'new'
             check (status in ('new', 'confirmed', 'cancelled', 'done', 'no_show')),
  -- Отпечаток личной ссылки гостя. Саму ссылку база не знает.
  link_hash  text not null unique check (link_hash ~ '^[0-9a-f]{64}$'),
  -- Когда сотрудник открыл бронь. Пусто значит «Новый».
  seen_at    timestamptz,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  -- Главный запрет: один стол нельзя занять дважды на пересекающееся время.
  -- Отменённые брони стол не держат.
  constraint bookings_no_overlap exclude using gist (
    table_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('new', 'confirmed'))
);
alter table public.bookings enable row level security;
create index bookings_starts_at_idx on public.bookings (starts_at);
create index bookings_phone_idx on public.bookings (phone, ends_at);

-- 3. Попытки брони: защита от спама. Вместо адреса хранится отпечаток, живёт сутки.
create table public.booking_attempts (
  id         bigint generated always as identity primary key,
  client     text not null,
  booked     boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.booking_attempts enable row level security;
create index booking_attempts_client_idx on public.booking_attempts (client, created_at);

-- 4. Доступ -----------------------------------------------------------------
-- Гостям (anon) и вошедшим (authenticated) не разрешено ничего.
-- Правил RLS нет намеренно: без правил строки закрыты для всех, кроме сервера сайта.
revoke all on public.dining_tables, public.bookings, public.booking_attempts
  from public, anon, authenticated;
grant select, insert, update on public.dining_tables to service_role;
grant select, insert, update on public.bookings to service_role;
grant select, insert, update, delete on public.booking_attempts to service_role;

-- 5. Создание брони ---------------------------------------------------------
-- Возвращает: ok, taken, seats, past, no_table или limit.
create function public.create_booking(
  p_table     smallint,
  p_starts_at timestamptz,
  p_guests    smallint,
  p_name      text,
  p_phone     text,
  p_comment   text,
  p_lang      text,
  p_link_hash text,
  p_client    text
) returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_seats   smallint;
  v_attempt bigint;
begin
  -- Заявки с одного устройства и с одного телефона обрабатываются по очереди,
  -- иначе ограничения можно обойти, отправив много заявок разом.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('client:' || p_client, 0));
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('phone:' || p_phone, 0));

  delete from public.booking_attempts where created_at < now() - interval '1 day';

  if (select count(*) >= 30 from public.booking_attempts
      where client = p_client and created_at > now() - interval '1 hour')
     or (select count(*) >= 5 from public.booking_attempts
         where client = p_client and booked and created_at > now() - interval '1 hour')
     or (select count(*) >= 10 from public.booking_attempts
         where client = p_client and booked)
  then
    return 'limit';
  end if;

  insert into public.booking_attempts (client) values (p_client) returning id into v_attempt;

  if p_starts_at <= now() then return 'past'; end if;
  if p_starts_at > now() + interval '60 days' then return 'no_table'; end if;

  select seats into v_seats from public.dining_tables where id = p_table and active;
  if not found then return 'no_table'; end if;
  if p_guests > v_seats then return 'seats'; end if;

  -- Не больше двух предстоящих броней на один телефон.
  if (select count(*) >= 2 from public.bookings
      where phone = p_phone and status in ('new', 'confirmed') and ends_at > now())
  then
    return 'limit';
  end if;

  begin
    insert into public.bookings
      (table_id, starts_at, ends_at, guests, name, phone, comment, lang, link_hash)
    values
      (p_table, p_starts_at, p_starts_at + interval '2 hours', p_guests,
       p_name, p_phone, p_comment, p_lang, p_link_hash);
  exception when exclusion_violation then
    return 'taken';
  end;

  update public.booking_attempts set booked = true where id = v_attempt;
  return 'ok';
end;
$$;

-- 6. Отчёт о защите: какие таблицы закрыты и что доступно гостю ---------------
create function public.security_report()
returns table (object_name text, rls_enabled boolean, guest_access boolean)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.relname::text,
         c.relrowsecurity,
         has_table_privilege('anon', c.oid, 'select, insert, update, delete')
           or has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
  from pg_catalog.pg_class c
  where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'f')
  order by 1;
$$;

revoke all on function public.create_booking(smallint, timestamptz, smallint, text, text, text, text, text, text)
  from public, anon, authenticated;
revoke all on function public.security_report() from public, anon, authenticated;
grant execute on function public.create_booking(smallint, timestamptz, smallint, text, text, text, text, text, text)
  to service_role;
grant execute on function public.security_report() to service_role;

commit;

-- Итог: у каждой таблицы rls_enabled = true и guest_access = false.
select * from public.security_report();
