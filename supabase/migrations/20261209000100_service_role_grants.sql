-- ════════════════════════════════════════════════════════════════════
-- Poprawka do migracji init: uprawnienia dla service_role + brakujące profile.
--
-- Nowe projekty Supabase nie nadają automatycznie uprawnień do nowych tabel
-- roli service_role (klucz secret). Bez tego skrypty (npm run user) i dzienny
-- cron dostają „permission denied”.
--
-- Uruchomienie: SQL Editor → New query → wklej całość → Run.
-- Bezpieczne do powtórzenia.
-- ════════════════════════════════════════════════════════════════════

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Tabele dodawane w przyszłych migracjach też od razu dostępne dla service_role.
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;

-- Konta założone PRZED migracją init nie dostały profilu (trigger jeszcze nie istniał).
-- Dostają go teraz z rolą editor. Rolę admina nadaj potem: npm run user -- role <email> admin
insert into public.profiles (user_id, display_name)
select u.id, coalesce(nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''), split_part(u.email, '@', 1), 'Wolontariusz')
from auth.users u
where not exists (select 1 from public.profiles p where p.user_id = u.id);
