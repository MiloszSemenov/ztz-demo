-- ════════════════════════════════════════════════════════════════════
-- ZTZ Szczecin: schemat bazy panelu adopcyjnego
--
-- Uruchomienie: wklej całość w Supabase → SQL Editor → Run
-- (albo `npx supabase db push`). Migracja jest jednorazowa.
-- ════════════════════════════════════════════════════════════════════

create extension if not exists unaccent with schema extensions;

-- ── Profile użytkowników panelu ─────────────────────────────────────
create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Konta panelu. Rola: admin (wszystko) albo editor (bez trwałego usuwania).';

-- Każde nowe konto w Supabase Auth dostaje profil z rolą editor.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1), 'Wolontariusz')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Role (security definer: polityki RLS nie muszą czytać profiles przez RLS).
create function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where user_id = (select auth.uid()) and role in ('admin', 'editor')
  );
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where user_id = (select auth.uid()) and role = 'admin'
  );
$$;

-- ── Wspólne triggery ────────────────────────────────────────────────
create function public.set_updated()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := coalesce((select auth.uid()), new.updated_by);
  return new;
end;
$$;

-- „Melanż 2” → „melanz-2”, „Łatka” → „latka”.
create function public.slugify(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    nullif(
      trim(both '-' from regexp_replace(lower(extensions.unaccent(coalesce(value, ''))), '[^a-z0-9]+', '-', 'g')),
      ''
    ),
    'kot'
  );
$$;

-- ── Koty ────────────────────────────────────────────────────────────
create table public.cats (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (length(trim(name)) between 1 and 60),
  sex text not null check (sex in ('kotka', 'kocur')),
  birth_date date,
  birth_date_approx boolean not null default false,
  color text check (length(color) <= 80),
  status text not null default 'do_adopcji' check (status in ('do_adopcji', 'zarezerwowany', 'adoptowany')),
  description_short text check (length(description_short) <= 200),
  description text check (length(description) <= 5000),
  intake_date date not null default current_date,
  vaccinated boolean not null default true,
  chipped boolean not null default true,
  neutered boolean not null default false,
  dewormed boolean not null default true,
  fiv text not null default 'nie_testowany' check (fiv in ('nie_testowany', 'ujemny', 'dodatni')),
  felv text not null default 'nie_testowany' check (felv in ('nie_testowany', 'ujemny', 'dodatni')),
  good_with_kids text not null default 'nie_wiadomo' check (good_with_kids in ('tak', 'nie', 'nie_wiadomo')),
  good_with_dogs text not null default 'nie_wiadomo' check (good_with_dogs in ('tak', 'nie', 'nie_wiadomo')),
  good_with_cats text not null default 'nie_wiadomo' check (good_with_cats in ('tak', 'nie', 'nie_wiadomo')),
  traits text[] not null default '{}' check (cardinality(traits) <= 12),
  preferred_home text[] not null default '{}' check (cardinality(preferred_home) <= 12),
  special_needs text check (length(special_needs) <= 2000),
  featured boolean not null default false,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

comment on column public.cats.slug is 'Adres strony kota. Nadawany przy dodaniu i NIE zmienia się po zmianie imienia (linki z Facebooka działają dalej).';
comment on column public.cats.birth_date_approx is 'true = data urodzenia szacunkowa, na stronie „ok. 2 lata”.';
comment on column public.cats.archived_at is 'Archiwum zamiast usuwania. Kot zarchiwizowany znika ze strony.';

create index cats_listing_idx on public.cats (archived_at, status);

-- Slug przy dodaniu kota: z imienia, a przy powtórce -2, -3…
create function public.cats_set_slug()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  base text;
  candidate text;
  n int := 1;
begin
  if new.slug is not null and new.slug <> '' then
    new.slug := public.slugify(new.slug);
  else
    new.slug := public.slugify(new.name);
  end if;
  base := new.slug;
  candidate := base;
  while exists (select 1 from public.cats where slug = candidate) loop
    n := n + 1;
    candidate := base || '-' || n;
  end loop;
  new.slug := candidate;
  return new;
end;
$$;

create trigger cats_set_slug
  before insert on public.cats
  for each row execute function public.cats_set_slug();

create trigger cats_set_updated
  before insert or update on public.cats
  for each row execute function public.set_updated();

-- ── Zdjęcia kotów ───────────────────────────────────────────────────
-- Pliki w buckecie cat-photos: cats/{cat_id}/{id}.webp|jpg (duże, do 1600 px),
-- {id}_sm.* (miniatura 800 px) i {id}_og.jpg (1200 px do podglądu linku na Facebooku).
create table public.cat_photos (
  id uuid primary key,
  cat_id uuid not null references public.cats (id) on delete cascade,
  storage_path text not null unique,
  position int not null check (position >= 0),
  width int not null check (width > 0),
  height int not null check (height > 0),
  created_at timestamptz not null default now(),
  constraint cat_photos_position_key unique (cat_id, position) deferrable initially deferred
);

comment on column public.cat_photos.position is '0 = zdjęcie główne.';

-- ── Zbiórki ─────────────────────────────────────────────────────────
create table public.fundraisers (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 120),
  description text check (length(description) <= 1000),
  goal_amount numeric(12, 2) check (goal_amount > 0),
  pomagam_url text check (pomagam_url ~ '^https://(www\.)?pomagam\.pl/[A-Za-z0-9_-]+/?$'),
  raised_amount numeric(12, 2) check (raised_amount >= 0),
  raised_updated_at timestamptz,
  is_active boolean not null default false,
  ends_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- Najwyżej jedna aktywna zbiórka naraz.
create unique index fundraisers_one_active_idx on public.fundraisers (is_active) where is_active;

create trigger fundraisers_set_updated
  before insert or update on public.fundraisers
  for each row execute function public.set_updated();

-- ── Teksty edytowalne w panelu ──────────────────────────────────────
-- Klucze: contact, donation, volunteering (struktura w src/lib/content.ts).
create table public.site_content (
  key text primary key check (key ~ '^[a-z_]+$'),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create trigger site_content_set_updated
  before insert or update on public.site_content
  for each row execute function public.set_updated();

-- ── Zapis kota ze zdjęciami w jednej transakcji ─────────────────────
-- security invoker: działa z uprawnieniami zalogowanej osoby, więc RLS obowiązuje.
-- Zwraca ścieżki zdjęć usuniętych z kota; serwer kasuje te pliki ze Storage.
create function public.save_cat(payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid := coalesce(nullif(payload ->> 'id', '')::uuid, gen_random_uuid());
  v_slug text;
  v_removed text[];
  v_photo jsonb;
  v_pos int;
  v_traits text[] := coalesce(array(select jsonb_array_elements_text(coalesce(payload -> 'traits', '[]'::jsonb))), '{}');
  v_home text[] := coalesce(array(select jsonb_array_elements_text(coalesce(payload -> 'preferred_home', '[]'::jsonb))), '{}');
  v_photo_ids uuid[] := coalesce(array(select (p ->> 'id')::uuid from jsonb_array_elements(coalesce(payload -> 'photos', '[]'::jsonb)) p), '{}');
begin
  if exists (select 1 from public.cats where id = v_id) then
    update public.cats set
      name = trim(payload ->> 'name'),
      sex = payload ->> 'sex',
      birth_date = nullif(payload ->> 'birth_date', '')::date,
      birth_date_approx = coalesce((payload ->> 'birth_date_approx')::boolean, false),
      color = nullif(trim(payload ->> 'color'), ''),
      status = payload ->> 'status',
      description_short = nullif(trim(payload ->> 'description_short'), ''),
      description = nullif(trim(payload ->> 'description'), ''),
      intake_date = coalesce(nullif(payload ->> 'intake_date', '')::date, intake_date),
      vaccinated = (payload ->> 'vaccinated')::boolean,
      chipped = (payload ->> 'chipped')::boolean,
      neutered = (payload ->> 'neutered')::boolean,
      dewormed = (payload ->> 'dewormed')::boolean,
      fiv = payload ->> 'fiv',
      felv = payload ->> 'felv',
      good_with_kids = payload ->> 'good_with_kids',
      good_with_dogs = payload ->> 'good_with_dogs',
      good_with_cats = payload ->> 'good_with_cats',
      traits = v_traits,
      preferred_home = v_home,
      special_needs = nullif(trim(payload ->> 'special_needs'), ''),
      featured = coalesce((payload ->> 'featured')::boolean, false)
    where id = v_id
    returning slug into v_slug;

    if v_slug is null then
      raise exception 'Brak uprawnień do edycji tego kota.' using errcode = '42501';
    end if;
  else
    insert into public.cats (
      id, name, sex, birth_date, birth_date_approx, color, status, description_short, description,
      intake_date, vaccinated, chipped, neutered, dewormed, fiv, felv,
      good_with_kids, good_with_dogs, good_with_cats, traits, preferred_home, special_needs, featured
    ) values (
      v_id,
      trim(payload ->> 'name'),
      payload ->> 'sex',
      nullif(payload ->> 'birth_date', '')::date,
      coalesce((payload ->> 'birth_date_approx')::boolean, false),
      nullif(trim(payload ->> 'color'), ''),
      coalesce(payload ->> 'status', 'do_adopcji'),
      nullif(trim(payload ->> 'description_short'), ''),
      nullif(trim(payload ->> 'description'), ''),
      coalesce(nullif(payload ->> 'intake_date', '')::date, current_date),
      coalesce((payload ->> 'vaccinated')::boolean, true),
      coalesce((payload ->> 'chipped')::boolean, true),
      coalesce((payload ->> 'neutered')::boolean, false),
      coalesce((payload ->> 'dewormed')::boolean, true),
      coalesce(payload ->> 'fiv', 'nie_testowany'),
      coalesce(payload ->> 'felv', 'nie_testowany'),
      coalesce(payload ->> 'good_with_kids', 'nie_wiadomo'),
      coalesce(payload ->> 'good_with_dogs', 'nie_wiadomo'),
      coalesce(payload ->> 'good_with_cats', 'nie_wiadomo'),
      v_traits,
      v_home,
      nullif(trim(payload ->> 'special_needs'), ''),
      coalesce((payload ->> 'featured')::boolean, false)
    )
    returning slug into v_slug;
  end if;

  -- Zdjęcia, których nie ma już w formularzu.
  with removed as (
    delete from public.cat_photos
    where cat_id = v_id and not (id = any (v_photo_ids))
    returning storage_path
  )
  select coalesce(array_agg(storage_path), '{}') into v_removed from removed;

  -- Zdjęcia w kolejności z formularza (0 = główne).
  for v_photo, v_pos in
    select p, (o - 1)::int from jsonb_array_elements(coalesce(payload -> 'photos', '[]'::jsonb)) with ordinality as t (p, o)
  loop
    if (v_photo ->> 'storage_path') not like 'cats/' || v_id::text || '/%' then
      raise exception 'Nieprawidłowa ścieżka zdjęcia.' using errcode = '22023';
    end if;

    insert into public.cat_photos (id, cat_id, storage_path, position, width, height)
    values (
      (v_photo ->> 'id')::uuid,
      v_id,
      v_photo ->> 'storage_path',
      v_pos,
      (v_photo ->> 'width')::int,
      (v_photo ->> 'height')::int
    )
    on conflict (id) do update
      set position = excluded.position
      where public.cat_photos.cat_id = v_id;
  end loop;

  return jsonb_build_object('id', v_id, 'slug', v_slug, 'removed_paths', to_jsonb(v_removed));
end;
$$;

-- ── Wylogowanie wszystkich sesji użytkownika (np. zgubiony telefon) ─
-- Tylko dla klucza secret (skrypt `npm run user -- logout <email>`).
create function public.admin_revoke_sessions(target uuid)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  n int;
begin
  delete from auth.sessions where user_id = target;
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke execute on function public.admin_revoke_sessions(uuid) from public, anon, authenticated;
grant execute on function public.admin_revoke_sessions(uuid) to service_role;

-- ── Uprawnienia do tabel (wiersze i tak filtruje RLS) ───────────────
grant usage on schema public to anon, authenticated;
grant select on public.cats, public.cat_photos, public.fundraisers, public.site_content to anon, authenticated;
grant insert, update, delete on public.cats, public.cat_photos, public.fundraisers, public.site_content to authenticated;
grant select, update on public.profiles to authenticated;
revoke execute on function public.save_cat(jsonb) from public, anon;
grant execute on function public.save_cat(jsonb) to authenticated;
grant execute on function public.is_editor(), public.is_admin() to anon, authenticated;

-- ════════════════════════════════════════════════════════════════════
-- RLS
-- ════════════════════════════════════════════════════════════════════
alter table public.profiles enable row level security;
alter table public.cats enable row level security;
alter table public.cat_photos enable row level security;
alter table public.fundraisers enable row level security;
alter table public.site_content enable row level security;

-- profiles: każdy widzi swój profil, admin wszystkie. Rolę zmienia tylko admin.
create policy "profiles: odczyt własnego lub admin" on public.profiles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "profiles: zmiana tylko admin" on public.profiles
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- cats: publicznie tylko niezarchiwizowane; zespół widzi wszystko.
create policy "cats: odczyt" on public.cats
  for select to anon, authenticated
  using (archived_at is null or (select public.is_editor()));

create policy "cats: dodawanie" on public.cats
  for insert to authenticated
  with check ((select public.is_editor()));

create policy "cats: edycja i archiwizacja" on public.cats
  for update to authenticated
  using ((select public.is_editor()))
  with check ((select public.is_editor()));

-- Brak polityki DELETE dla edytorki = trwałe usunięcie odrzuca sama baza.
create policy "cats: trwałe usuwanie tylko admin" on public.cats
  for delete to authenticated
  using ((select public.is_admin()));

-- cat_photos: publicznie zdjęcia kotów niezarchiwizowanych.
create policy "cat_photos: odczyt" on public.cat_photos
  for select to anon, authenticated
  using (
    (select public.is_editor())
    or exists (select 1 from public.cats c where c.id = cat_photos.cat_id and c.archived_at is null)
  );

create policy "cat_photos: dodawanie" on public.cat_photos
  for insert to authenticated
  with check ((select public.is_editor()));

create policy "cat_photos: edycja" on public.cat_photos
  for update to authenticated
  using ((select public.is_editor()))
  with check ((select public.is_editor()));

create policy "cat_photos: usuwanie" on public.cat_photos
  for delete to authenticated
  using ((select public.is_editor()));

-- fundraisers: publicznie aktywna i niezakończona.
create policy "fundraisers: odczyt" on public.fundraisers
  for select to anon, authenticated
  using (
    (is_active and (ends_at is null or ends_at >= current_date))
    or (select public.is_editor())
  );

create policy "fundraisers: dodawanie" on public.fundraisers
  for insert to authenticated
  with check ((select public.is_editor()));

create policy "fundraisers: edycja" on public.fundraisers
  for update to authenticated
  using ((select public.is_editor()))
  with check ((select public.is_editor()));

create policy "fundraisers: usuwanie tylko admin" on public.fundraisers
  for delete to authenticated
  using ((select public.is_admin()));

-- site_content: publiczny odczyt, zapis zespół.
create policy "site_content: odczyt" on public.site_content
  for select to anon, authenticated
  using (true);

create policy "site_content: dodawanie" on public.site_content
  for insert to authenticated
  with check ((select public.is_editor()));

create policy "site_content: edycja" on public.site_content
  for update to authenticated
  using ((select public.is_editor()))
  with check ((select public.is_editor()));

create policy "site_content: usuwanie tylko admin" on public.site_content
  for delete to authenticated
  using ((select public.is_admin()));

-- ════════════════════════════════════════════════════════════════════
-- Storage: bucket na zdjęcia kotów
-- ════════════════════════════════════════════════════════════════════
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cat-photos', 'cat-photos', true, 5242880, array['image/webp', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Odczyt plików jest publiczny (publiczny URL). Zapis, zmiana i usuwanie tylko zespół.
create policy "cat-photos: podgląd dla zespołu" on storage.objects
  for select to authenticated
  using (bucket_id = 'cat-photos' and (select public.is_editor()));

create policy "cat-photos: wysyłanie" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'cat-photos' and (select public.is_editor()));

create policy "cat-photos: zmiana" on storage.objects
  for update to authenticated
  using (bucket_id = 'cat-photos' and (select public.is_editor()))
  with check (bucket_id = 'cat-photos' and (select public.is_editor()));

create policy "cat-photos: usuwanie" on storage.objects
  for delete to authenticated
  using (bucket_id = 'cat-photos' and (select public.is_editor()));
