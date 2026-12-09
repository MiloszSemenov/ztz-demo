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
  if exists (select 1 from public.profiles) then
    raise exception 'BŁĄD: gość widzi profile użytkowników';
  end if;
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
end $$;

reset role;

rollback;

select 'Wszystkie testy RLS przeszły ✓' as wynik;
