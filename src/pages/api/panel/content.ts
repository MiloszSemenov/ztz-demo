/**
 * Zapis tekstów strony (site_content): dane kontaktowe i do przelewu albo tekst o wolontariacie.
 * Sprawdzamy dane jak formularz w panelu i tym samym parserem, którym czyta je strona.
 */
import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { parseContent } from '../../../lib/content';
import { dbErrorMessage, fail, json, readJson, requireTeam } from '../../../lib/panel/api';
import {
  formatAccount,
  isEmail,
  isPhone,
  PHONES_MAX,
  RECIPIENT_MAX,
  TRANSFER_TITLE_MAX,
  VOLUNTEERING_MAX,
} from '../../../lib/panel/content-model';

const bodySchema = z.discriminatedUnion('section', [
  z.object({
    section: z.literal('contact'),
    phones: z
      .array(z.object({ number: z.string().refine(isPhone), person: z.string().trim().max(40) }))
      .max(PHONES_MAX),
    email: z.string().trim().refine(isEmail),
    bankAccount: z.string().refine((v) => formatAccount(v) !== null),
    transferTitle: z.string().trim().min(1).max(TRANSFER_TITLE_MAX),
    recipient: z.string().trim().max(RECIPIENT_MAX),
  }),
  z.object({ section: z.literal('volunteering'), text: z.string().trim().min(1).max(VOLUNTEERING_MAX) }),
]);

export const POST: APIRoute = async ({ request, locals }) => {
  const auth = requireTeam(locals);
  if (auth instanceof Response) return auth;
  const { supabase, user } = auth;

  const parsed = bodySchema.safeParse(await readJson(request));
  if (!parsed.success) return fail('Niektóre dane są nieprawidłowe. Sprawdź formularz.');
  const body = parsed.data;

  const rows =
    body.section === 'contact'
      ? [
          {
            key: 'contact',
            value: {
              phones: body.phones.map((p) => ({ number: p.number.trim().replace(/\s+/g, ' '), person: p.person })),
              email: body.email,
            },
          },
          {
            key: 'donation',
            value: { bank_account: formatAccount(body.bankAccount), transfer_title: body.transferTitle, recipient: body.recipient || null },
          },
        ]
      : [{ key: 'volunteering', value: { text: body.text.replace(/\r\n/g, '\n') } }];

  // Strona pokaże tylko to, co umie przeczytać: ten sam sprawdzian co przy wyświetlaniu.
  for (const row of rows) {
    if (!parseContent(row.key as 'contact' | 'donation' | 'volunteering', row.value)) return fail('Niektóre dane są nieprawidłowe. Sprawdź formularz.');
  }

  const { error } = await supabase.from('site_content').upsert(rows.map((row) => ({ ...row, updated_by: user.id })));
  if (error) return fail(dbErrorMessage(error));
  return json({ ok: true });
};
