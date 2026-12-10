-- ════════════════════════════════════════════════════════════════════
-- Test uprawnień (RLS). Wklej całość w Supabase → SQL Editor → Run.
--
-- Skrypt tworzy na chwilę testowe konta i koty, sprawdza, co może
-- gość, edytorka i admin, a na końcu WSZYSTKO cofa (rollback).
-- Wynik „Wszystkie testy RLS przeszły ✓” = OK.
-- Błąd zaczynający się od „BŁĄD:” mówi, która zasada nie działa.
-- ════════════════════════════════════════════════════════════════════

begin;

-- ── Przygotowanie (jako właściciel bazy) ───────────────────────────
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-4000-8000-0000000000e1', 'rls-editor@example.test', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-0000000000a1', 'rls-admin@example.test', 'authenticated', 'authenticated');

update public.profiles set role = 'admin' where user_id = '00000000-0000-4000-8000-0000000000a1';

insert into public.cats (id, name, sex, archived_at) values
  ('00000000-0000-4000-8000-0000000000c1', 'RLS Widoczny', 'kotka', null),
  ('00000000-0000-4000-8000-0000000000c2', 'RLS Archiwum', 'kocur', now());

insert into public.fundraisers (id, title, is_active) values
  ('00000000-0000-4000-8000-0000000000f1', 'RLS zbiórka wyłączona', false);

-- ── Gość (anon) ─────────────────────────────────────────────────────
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

do $$
declare
  i int;
begin
  if not exists (select 1 from public.cats where id = '00000000-0000-4000-8000-0000000000c1') then
    raise exception 'BŁĄD: gość nie widzi zwykłego kota';
  end if;
  if exists (select 1 from public.cats where id = '00000000-0000-4000-8000-0000000000c2') then
    raise exception 'BŁĄD: gość widzi kota z archiwum';
  end if;
  if exists (select 1 from public.fundraisers where id = '00000000-0000-4000-8000-0000000000f1') then
    raise exception 'BŁĄD: gość widzi wyłączoną zbiórkę';
  end if;
  -- Gość nie ma prawa SELECT do profili: baza odpowiada „permission denied”.
  begin
    if exists (select 1 from public.profiles) then
      raise exception 'BŁĄD: gość widzi profile użytkowników';
    end if;
    raise exception 'BŁĄD: gość może czytać tabelę profili';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.cats (name, sex) values ('RLS Włamanie', 'kotka');
    raise exception 'BŁĄD: gość może dodać kota';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.site_content set value = '{}'::jsonb where key = 'donation';
    if found then raise exception 'BŁĄD: gość może zmienić numer konta'; end if;
  exception when insufficient_privilege then null;
  end;

  -- Ankiety: gość wysyła (3 razy), ale nie czyta; czwarta wysyłka w godzinie odpada.
  for i in 1..3 loop
    insert into public.adoption_surveys (cat_id, full_name, phone, address, age, answers, ip_hash)
    values ('00000000-0000-4000-8000-0000000000c1', 'RLS Ankieta', '600000000', 'Szczecin', 30, '{}'::jsonb, 'rls-test');
  end loop;
  -- Gość nie ma nawet prawa SELECT do tabeli: baza odpowiada „permission denied”.
  begin
    if exists (select 1 from public.adoption_surveys) then
      raise exception 'BŁĄD: gość widzi ankiety';
    end if;
    raise exception 'BŁĄD: gość może czytać tabelę ankiet';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.adoption_surveys (full_name, phone, address, age, answers, ip_hash)
    values ('RLS Ankieta', '600000000', 'Szczecin', 30, '{}'::jsonb, 'rls-test');
    raise exception 'BŁĄD: limit wysyłek ankiet nie działa';
  exception when raise_exception then
    if sqlerrm <> 'ankieta_limit' then raise; end if;
  end;
  begin
    insert into public.adoption_surveys (full_name, phone, address, age, answers, status)
    values ('RLS Ankieta', '600000000', 'Szczecin', 30, '{}'::jsonb, 'pozytywna');
    raise exception 'BŁĄD: gość może ustawić status ankiety';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.adoption_surveys set status = 'pozytywna' where ip_hash = 'rls-test';
    raise exception 'BŁĄD: gość może rozpatrzyć ankietę';
  exception when insufficient_privilege then null;
  end;
end $$;

reset role;

-- ── Edytorka ────────────────────────────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000e1","role":"authenticated"}', true);

do $$
declare
  n int;
begin
  if not public.is_editor() then
    raise exception 'BŁĄD: konto edytorki nie ma roli editor';
  end if;
  if public.is_admin() then
    raise exception 'BŁĄD: edytorka ma uprawnienia admina';
  end if;
  if not exists (select 1 from public.cats where id = '00000000-0000-4000-8000-0000000000c2') then
    raise exception 'BŁĄD: edytorka nie widzi archiwum';
  end if;

  update public.cats set status = 'zarezerwowany' where id = '00000000-0000-4000-8000-0000000000c1';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'BŁĄD: edytorka nie może zmienić statusu'; end if;

  update public.cats set archived_at = now() where id = '00000000-0000-4000-8000-0000000000c1';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'BŁĄD: edytorka nie może archiwizować'; end if;

  update public.cats set archived_at = null where id = '00000000-0000-4000-8000-0000000000c1';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'BŁĄD: edytorka nie może przywrócić z archiwum'; end if;

  delete from public.cats where id = '00000000-0000-4000-8000-0000000000c2';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'BŁĄD: edytorka może TRWALE usunąć kota'; end if;

  update public.profiles set role = 'admin' where user_id = '00000000-0000-4000-8000-0000000000e1';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'BŁĄD: edytorka może nadać sobie rolę admina'; end if;

  if exists (select 1 from public.profiles where user_id = '00000000-0000-4000-8000-0000000000a1') then
    raise exception 'BŁĄD: edytorka widzi cudze profile';
  end if;

  perform public.save_cat(jsonb_build_object(
    'name', 'RLS Nowy', 'sex', 'kocur', 'status', 'do_adopcji',
    'vaccinated', true, 'chipped', true, 'neutered', false, 'dewormed', true,
    'fiv', 'nie_testowany', 'felv', 'nie_testowany',
    'good_with_kids', 'nie_wiadomo', 'good_with_dogs', 'nie_wiadomo', 'good_with_cats', 'nie_wiadomo',
    'photos', '[]'::jsonb
  ));
  if not exists (select 1 from public.cats where name = 'RLS Nowy') then
    raise exception 'BŁĄD: edytorka nie może dodać kota przez save_cat';
  end if;

  if (select count(*) from public.adoption_surveys where ip_hash = 'rls-test') <> 3 then
    raise exception 'BŁĄD: edytorka nie widzi ankiet';
  end if;
  if exists (select 1 from public.adoption_surveys where ip_hash = 'rls-test' and (status <> 'nowa' or cat_name <> 'RLS Widoczny')) then
    raise exception 'BŁĄD: nowa ankieta ma zły status albo brak imienia kota';
  end if;
  update public.adoption_surveys set status = 'pozytywna', decided_at = now() where ip_hash = 'rls-test';
  get diagnostics n = row_count;
  if n <> 3 then raise exception 'BŁĄD: edytorka nie może rozpatrzyć ankiety'; end if;
  delete from public.adoption_surveys where ip_hash = 'rls-test';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'BŁĄD: edytorka może usunąć ankietę'; end if;
end $$;

reset role;

-- ── Admin ───────────────────────────────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}', true);

do $$
declare
  n int;
begin
  if not public.is_admin() then
    raise exception 'BŁĄD: konto admina nie ma roli admin';
  end if;
  if (select count(*) from public.profiles where user_id in (
    '00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000e1')) <> 2 then
    raise exception 'BŁĄD: admin nie widzi wszystkich profili';
  end if;

  delete from public.cats where id = '00000000-0000-4000-8000-0000000000c2';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'BŁĄD: admin nie może trwale usunąć kota'; end if;

  delete from public.adoption_surveys where ip_hash = 'rls-test';
  get diagnostics n = row_count;
  if n <> 3 then raise exception 'BŁĄD: admin nie może usunąć ankiety'; end if;
end $$;

reset role;

rollback;

select 'Wszystkie testy RLS przeszły ✓' as wynik;
