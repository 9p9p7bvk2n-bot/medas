-- Medas: панель администратора, отмена брони гостем, хранение 90 дней.
-- Запускается один раз в Supabase: SQL Editor → вставить всё → Run.
-- Если запустить второй раз, база ответит ошибкой и ничего не изменит.
-- В скрипте нет паролей и ключей.

begin;

-- 1. Брони ------------------------------------------------------------------
-- new — новая, confirmed — подтверждена, arrived — гость пришёл,
-- cancelled — отменена, no_show — гость не пришёл.
alter table public.bookings drop constraint bookings_status_check;
update public.bookings set status = 'arrived' where status = 'done';
alter table public.bookings add constraint bookings_status_check
  check (status in ('new', 'confirmed', 'arrived', 'cancelled', 'no_show'));

-- Пока гость сидит за столом, стол занят. Раньше его держали только новые и подтверждённые брони.
alter table public.bookings drop constraint bookings_no_overlap;
alter table public.bookings add constraint bookings_no_overlap exclude using gist (
  table_id with =,
  tstzrange(starts_at, ends_at, '[)') with &&
) where (status in ('new', 'confirmed', 'arrived'));

alter table public.bookings
  -- Откуда бронь: с сайта или её записал сотрудник.
  add column source text not null default 'site' check (source in ('site', 'staff')),
  -- Кто отменил. Пусто, если бронь не отменена или отменена до появления панели.
  add column cancelled_by text check (cancelled_by in ('guest', 'staff'));

-- 2. Столы: сотрудник может закрыть стол ------------------------------------
alter table public.dining_tables add column closed boolean not null default false;

-- 3. Настройки: всегда одна строка ------------------------------------------
create table public.settings (
  id             boolean primary key default true check (id),
  -- Сколько дней после визита хранится бронь. Меняется в панели.
  retention_days smallint not null default 90 check (retention_days between 7 and 730),
  purged_at      timestamptz
);
alter table public.settings enable row level security;
insert into public.settings default values;

-- 4. Сотрудники, входы и попытки входа --------------------------------------
create table public.staff (
  id            smallint generated always as identity primary key,
  login         text not null unique check (login ~ '^[a-z0-9._-]{3,32}$'),
  role          text not null check (role in ('owner', 'admin')),
  -- Сам пароль не хранится, только хэш scrypt. По нему пароль не узнать.
  password_hash text not null check (password_hash like 'scrypt$%'),
  -- Секрет для кодов из телефона, зашифрован ключом, которого в базе нет.
  totp_secret   text not null,
  -- Последний принятый код: один код нельзя использовать дважды.
  totp_step     bigint not null default 0,
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);
alter table public.staff enable row level security;

create table public.staff_sessions (
  -- Отпечаток входа. Сам ключ есть только в браузере сотрудника.
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  staff_id   smallint not null references public.staff (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
alter table public.staff_sessions enable row level security;

create table public.login_attempts (
  id         bigint generated always as identity primary key,
  client     text not null,
  login      text not null,
  ok         boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.login_attempts enable row level security;
create index login_attempts_created_at_idx on public.login_attempts (created_at);

-- 5. Доступ -----------------------------------------------------------------
-- Гостям не разрешено ничего. Сервер сайта получает только то, что ему нужно.
revoke all on public.settings, public.staff, public.staff_sessions, public.login_attempts
  from public, anon, authenticated, service_role;
-- Удалять брони и столы сервер сайта не может: этим занимается только ночная очистка.
revoke delete, truncate on public.bookings, public.dining_tables from service_role;
grant select, update (retention_days) on public.settings to service_role;
grant select, insert, update on public.staff to service_role;
grant select, insert, delete on public.staff_sessions to service_role;
grant select, insert, update, delete on public.login_attempts to service_role;

-- 6. Вход -------------------------------------------------------------------
-- Записывает попытку до проверки пароля и возвращает её номер.
-- Пусто — попыток слишком много: 5 за 15 минут из одной сети или 20 за час на один логин.
create function public.login_attempt(p_client text, p_login text) returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint;
begin
  -- По очереди, иначе ограничение можно обойти, отправив много попыток разом.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('medas:login', 0));
  delete from public.login_attempts where created_at < now() - interval '1 day';

  if (select count(*) >= 5 from public.login_attempts
      where client = p_client and not ok and created_at > now() - interval '15 minutes')
     or (select count(*) >= 20 from public.login_attempts
         where login = p_login and not ok and created_at > now() - interval '1 hour')
  then
    return null;
  end if;

  insert into public.login_attempts (client, login) values (p_client, p_login) returning id into v_id;
  return v_id;
end;
$$;

-- Вызывается, когда пароль и код верны. Вернёт false, если этот код уже использовали.
create function public.login_success(
  p_attempt    bigint,
  p_staff      smallint,
  p_step       bigint,
  p_token_hash text,
  p_hours      smallint
) returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.staff set totp_step = p_step
  where id = p_staff and active and totp_step < p_step;
  if not found then return false; end if;

  update public.login_attempts set ok = true where id = p_attempt;
  delete from public.staff_sessions where expires_at < now();
  insert into public.staff_sessions (token_hash, staff_id, expires_at)
  values (p_token_hash, p_staff, now() + pg_catalog.make_interval(hours => p_hours::int));
  return true;
end;
$$;

-- 7. Бронь с сайта: то же, что раньше, но закрытый стол занять нельзя ---------
create or replace function public.create_booking(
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
  v_closed  boolean;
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

  select seats, closed into v_seats, v_closed from public.dining_tables where id = p_table and active;
  if not found then return 'no_table'; end if;
  if v_closed then return 'taken'; end if;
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

-- 8. Бронь, которую записал сотрудник ---------------------------------------
-- Сразу подтверждена и не считается новой. Возвращает: ok, taken, seats, past, no_table или closed.
create function public.add_booking(
  p_table     smallint,
  p_starts_at timestamptz,
  p_guests    smallint,
  p_name      text,
  p_phone     text,
  p_comment   text,
  p_link_hash text
) returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_seats  smallint;
  v_closed boolean;
begin
  -- Гость мог прийти без брони, поэтому начатое время подходит, а закончившееся нет.
  if p_starts_at + interval '2 hours' <= now() then return 'past'; end if;

  select seats, closed into v_seats, v_closed from public.dining_tables where id = p_table and active;
  if not found then return 'no_table'; end if;
  if v_closed then return 'closed'; end if;
  if p_guests > v_seats then return 'seats'; end if;

  insert into public.bookings
    (table_id, starts_at, ends_at, guests, name, phone, comment, lang, link_hash, status, source, seen_at)
  values
    (p_table, p_starts_at, p_starts_at + interval '2 hours', p_guests,
     p_name, p_phone, p_comment, 'ru', p_link_hash, 'confirmed', 'staff', now());
  return 'ok';
exception when exclusion_violation then
  return 'taken';
end;
$$;

-- 9. Смена статуса сотрудником ----------------------------------------------
-- p_from — что сотрудник видел на экране. Если гость успел отменить бронь сам,
-- статус уже другой, и чужое решение не затрётся. Возвращает: ok, changed или taken.
create function public.set_booking_status(p_id uuid, p_from text, p_to text) returns text
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.bookings
  set status       = p_to,
      cancelled_by = case when p_to = 'cancelled' then 'staff' end,
      seen_at      = coalesce(seen_at, now())
  where id = p_id and status = p_from;
  return case when found then 'ok' else 'changed' end;
exception when exclusion_violation then
  -- Бронь возвращают, а стол уже отдали другому гостю.
  return 'taken';
end;
$$;

-- 10. Гость отменяет свою бронь по личной ссылке -----------------------------
-- Возвращает: ok, late (время уже началось) или missing.
create function public.cancel_own_booking(p_link_hash text) returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_status text;
  v_starts timestamptz;
begin
  select status, starts_at into v_status, v_starts
  from public.bookings where link_hash = p_link_hash for update;
  if not found then return 'missing'; end if;
  if v_status = 'cancelled' then return 'ok'; end if;
  if v_status not in ('new', 'confirmed') or v_starts <= now() then return 'late'; end if;

  update public.bookings set status = 'cancelled', cancelled_by = 'guest' where link_hash = p_link_hash;
  return 'ok';
end;
$$;

-- 11. Удаление старых броней -------------------------------------------------
-- Серверу сайта эта функция недоступна: её запускает только сама база по расписанию.
create function public.purge_old_data() returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.bookings
  where ends_at < now() - pg_catalog.make_interval(days => (select retention_days::int from public.settings));
  delete from public.booking_attempts where created_at < now() - interval '1 day';
  delete from public.login_attempts where created_at < now() - interval '1 day';
  delete from public.staff_sessions where expires_at < now();
  update public.settings set purged_at = now() where id;
end;
$$;

-- 12. Кто может вызывать функции ---------------------------------------------
revoke all on function
  public.login_attempt(text, text),
  public.login_success(bigint, smallint, bigint, text, smallint),
  public.add_booking(smallint, timestamptz, smallint, text, text, text, text),
  public.set_booking_status(uuid, text, text),
  public.cancel_own_booking(text),
  public.purge_old_data()
from public, anon, authenticated, service_role;
grant execute on function
  public.login_attempt(text, text),
  public.login_success(bigint, smallint, bigint, text, smallint),
  public.add_booking(smallint, timestamptz, smallint, text, text, text, text),
  public.set_booking_status(uuid, text, text),
  public.cancel_own_booking(text)
to service_role;

-- 13. Расписание: каждую ночь в 03:15 по Ташкенту (22:15 UTC) -----------------
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('medas-purge', '15 22 * * *', 'select public.purge_old_data()');

-- Первый запуск сразу, чтобы убедиться, что всё работает.
select public.purge_old_data();

commit;

-- Итог. В каждой строке должна стоять галочка.
select 'Таблица ' || object_name as "Что проверяем",
       case when rls_enabled and not guest_access then '✓ закрыта от посторонних' else '✗ ОТКРЫТА' end as "Результат"
from public.security_report()
union all
select 'Удаление старых броней',
       case when exists (select 1 from cron.job where jobname = 'medas-purge' and active)
            then '✓ каждую ночь, срок ' || retention_days || ' дней' else '✗ не включено' end
from public.settings;
