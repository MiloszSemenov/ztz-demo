-- ════════════════════════════════════════════════════════════════════
-- ZTZ Szczecin: ankiety przedadopcyjne
--
-- Ankietę wysyła każdy ze strony /adopcja (przez serwer, kluczem publicznym).
-- Czytać, rozpatrywać i zmieniać mogą tylko zalogowani z zespołu, usuwać tylko admin.
-- Stare ankiety kasuje dzienny cron (okres: SURVEY_RETENTION_MONTHS w src/lib/survey/config.ts).
--
-- Uruchomienie: SQL Editor → New query → wklej całość → Run.
-- ════════════════════════════════════════════════════════════════════

create table public.adoption_surveys (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  cat_id uuid references public.cats (id) on delete set null,
  cat_name text check (length(cat_name) <= 60),
  full_name text not null check (length(trim(full_name)) between 2 and 120),
  phone text not null check (length(phone) between 9 and 20),
  email text check (length(email) <= 200),
  address text not null check (length(trim(address)) between 3 and 300),
  age int not null check (age between 18 and 120),
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 65536),
  consent_at timestamptz not null default now(),
  status text not null default 'nowa' check (status in ('nowa', 'pozytywna', 'odrzucona')),
  decided_at timestamptz,
  decided_by uuid references auth.users (id) on delete set null,
  decided_by_name text check (length(decided_by_name) <= 120),
  ip_hash text check (length(ip_hash) <= 64),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

comment on table public.adoption_surveys is 'Ankiety przedadopcyjne ze strony /adopcja. Dane osobowe: widoczne tylko dla zespołu, kasowane automatycznie.';
comment on column public.adoption_surveys.cat_name is 'Imię kota w chwili wysłania (zostaje, gdy kot zostanie usunięty).';
comment on column public.adoption_surveys.answers is 'Odpowiedzi na pytania 1–30 (klucze i typy w src/lib/survey/questions.ts).';
comment on column public.adoption_surveys.decided_by_name is 'Kto rozpatrzył (nazwa z profilu w chwili decyzji): edytorki nie widzą cudzych profili.';
comment on column public.adoption_surveys.ip_hash is 'Skrót adresu IP (HMAC) tylko do limitu wysyłek. Cron czyści go po 1 dniu.';

create index adoption_surveys_status_idx on public.adoption_surveys (status, created_at desc);
create index adoption_surveys_ip_idx on public.adoption_surveys (ip_hash, created_at);
create index adoption_surveys_created_idx on public.adoption_surveys (created_at);

-- Przy wysłaniu: pola, których wysyłający nie może ustawić, i limit wysyłek.
-- security definer: limit liczy wszystkie ankiety, a gość nie ma prawa ich czytać.
create function public.adoption_surveys_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.status := 'nowa';
  new.decided_at := null;
  new.decided_by := null;
  new.decided_by_name := null;
  new.created_at := now();
  new.consent_at := now();
  new.updated_at := now();
  new.updated_by := null;

  -- Kot tylko z tych, które da się adoptować; inaczej ankieta bez kota.
  if new.cat_id is not null then
    select c.name into new.cat_name
    from public.cats c
    where c.id = new.cat_id and c.archived_at is null and c.status <> 'adoptowany';
    if new.cat_name is null then
      new.cat_id := null;
    end if;
  else
    new.cat_name := null;
  end if;

  -- Limit: 3 na godzinę z jednego urządzenia (skrót IP), 30 na godzinę łącznie.
  if (
    select count(*) from public.adoption_surveys s
    where s.ip_hash is not distinct from new.ip_hash and s.created_at > now() - interval '1 hour'
  ) >= 3 or (
    select count(*) from public.adoption_surveys s
    where s.created_at > now() - interval '1 hour'
  ) >= 30 then
    raise exception 'ankieta_limit' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger adoption_surveys_before_insert
  before insert on public.adoption_surveys
  for each row execute function public.adoption_surveys_before_insert();

create trigger adoption_surveys_set_updated
  before update on public.adoption_surveys
  for each row execute function public.set_updated();

-- ── Uprawnienia (wiersze i tak filtruje RLS) ────────────────────────
-- Gość wstawia tylko wybrane kolumny: statusu ani decyzji nie da się podrobić.
grant insert (cat_id, full_name, phone, email, address, age, answers, ip_hash)
  on public.adoption_surveys to anon, authenticated;
grant select, update, delete on public.adoption_surveys to authenticated;
grant all on public.adoption_surveys to service_role;
revoke execute on function public.adoption_surveys_before_insert() from public, anon, authenticated;

alter table public.adoption_surveys enable row level security;

create policy "ankiety: wysyłanie" on public.adoption_surveys
  for insert to anon, authenticated
  with check (true);

create policy "ankiety: odczyt zespół" on public.adoption_surveys
  for select to authenticated
  using ((select public.is_editor()));

create policy "ankiety: rozpatrywanie zespół" on public.adoption_surveys
  for update to authenticated
  using ((select public.is_editor()))
  with check ((select public.is_editor()));

create policy "ankiety: usuwanie tylko admin" on public.adoption_surveys
  for delete to authenticated
  using ((select public.is_admin()));
