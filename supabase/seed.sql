-- ════════════════════════════════════════════════════════════════════
-- Dane startowe: jeden kot testowy + teksty strony.
-- Uruchom raz, po migracji (SQL Editor → Run). Bezpieczne do powtórzenia.
-- Kota testowego możesz potem zarchiwizować albo usunąć w panelu (admin).
-- ════════════════════════════════════════════════════════════════════

insert into public.cats (
  slug, name, sex, birth_date, birth_date_approx, color, status,
  description_short, description, intake_date,
  vaccinated, chipped, neutered, dewormed, fiv, felv,
  good_with_kids, good_with_dogs, good_with_cats,
  traits, preferred_home, special_needs
) values (
  'rysiu', 'Rysiu', 'kocur', '2026-05-15', false, 'czarno-biały', 'do_adopcji',
  'Kot testowy. Całe rodzeństwo ma już domy, został tylko on. Przyjazny i zawsze chętny do zabawy.',
  E'Rysiu urodził się w maju. To uroczy, przyjazny kocurek, który zawsze ma ochotę na zabawę.\n\nŚwietnie dogaduje się z dorosłymi kotami. Szukamy dla niego kochającego domu niewychodzącego.\n\n(Kot testowy: dane przykładowe.)',
  '2026-08-20',
  false, false, false, true, 'nie_testowany', 'nie_testowany',
  'nie_wiadomo', 'nie_wiadomo', 'tak',
  array['przyjazny', 'zabawowy'], array['dom niewychodzący'], null
)
on conflict (slug) do nothing;

insert into public.site_content (key, value) values
  ('contact', jsonb_build_object(
    'phones', jsonb_build_array(
      jsonb_build_object('number', '668 251 139', 'person', 'Ania'),
      jsonb_build_object('number', '664 721 763', 'person', 'Kasia')
    ),
    'email', 'ztzszczecin@wp.pl'
  )),
  ('donation', jsonb_build_object(
    'bank_account', '85 9396 0007 0017 0934 2000 0001',
    'transfer_title', 'Darowizna na cele statutowe'
  )),
  ('volunteering', jsonb_build_object(
    'text', E'Szukamy osób, które chcą pomagać kotom w Szczecinie.\n\nW czym możesz pomóc:\n- dom tymczasowy dla kota, zanim znajdzie stały dom\n- dowożenie kotów do weterynarza\n- dokarmianie kotów wolno żyjących\n- pomoc przy zbiórkach karmy\n\nNie musisz mieć doświadczenia. Zadzwoń albo napisz, a opowiemy więcej.'
  ))
on conflict (key) do nothing;
