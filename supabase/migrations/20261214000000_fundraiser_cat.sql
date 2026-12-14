-- ════════════════════════════════════════════════════════════════════
-- ZTZ Szczecin: zbiórka powiązana z kotem, tekst wolontariatu
--
-- 1. Zbiórka może dotyczyć jednego kota (zdjęcie i link na stronie „Jak pomóc”).
--    Usunięcie kota zostawia zbiórkę, tylko bez kota.
-- 2. Tekst o wolontariacie bez domu tymczasowego (ma własną kartę na stronie
--    „Jak pomóc”) i bez zachęty do dzwonienia. Zmieniamy go tylko wtedy, gdy nikt
--    go jeszcze nie poprawił w panelu.
--
-- Uruchomienie: SQL Editor → New query → wklej całość → Run.
-- ════════════════════════════════════════════════════════════════════

alter table public.fundraisers
  add column cat_id uuid references public.cats (id) on delete set null;

update public.site_content
set value = jsonb_build_object(
  'text', E'Szukamy osób, które chcą pomagać kotom w Szczecinie.\n\nW czym możesz pomóc:\n- dowożenie kotów do weterynarza\n- dokarmianie kotów wolno żyjących\n- pomoc przy zbiórkach karmy\n\nNie musisz mieć doświadczenia.'
)
where key = 'volunteering'
  and value ->> 'text' = E'Szukamy osób, które chcą pomagać kotom w Szczecinie.\n\nW czym możesz pomóc:\n- dom tymczasowy dla kota, zanim znajdzie stały dom\n- dowożenie kotów do weterynarza\n- dokarmianie kotów wolno żyjących\n- pomoc przy zbiórkach karmy\n\nNie musisz mieć doświadczenia. Zadzwoń albo napisz, a opowiemy więcej.';
