/**
 * Teksty strony edytowane w panelu (site_content): telefony, e-mail, dane do przelewu, wolontariat.
 * Wspólne dla formularzy (przeglądarka) i /api/panel/content, więc bez importów z astro:*.
 */

export const PHONES_MAX = 5;
export const VOLUNTEERING_MAX = 3000;
export const TRANSFER_TITLE_MAX = 140;
export const RECIPIENT_MAX = 200;

const digits = (text: string) => text.replace(/\D/g, '');

/** Numer telefonu: co najmniej 9 cyfr, poza tym tylko spacje, myślniki, nawiasy i „+”. */
export const isPhone = (text: string) => /^[\d\s()+-]{9,20}$/.test(text.trim()) && digits(text).length >= 9;

export const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim()) && text.trim().length <= 200;

/** Numer konta w Polsce: 26 cyfr. Zwraca zapis w grupach („85 9396 0007 …”) albo null. */
export function formatAccount(text: string): string | null {
  const d = digits(text.replace(/^PL/i, ''));
  if (d.length !== 26) return null;
  return [d.slice(0, 2), ...d.slice(2).match(/.{4}/g)!].join(' ');
}

export interface ContactFormValue {
  phones: { number: string; person: string }[];
  email: string;
  bankAccount: string;
  transferTitle: string;
  recipient: string;
}

export type ContactErrors = Partial<Record<'email' | 'bankAccount' | 'transferTitle' | 'recipient', string>> & {
  phones?: Record<number, string>;
};

export function validateContact(form: ContactFormValue): ContactErrors {
  const errors: ContactErrors = {};
  const phoneErrors: Record<number, string> = {};
  form.phones.forEach((phone, i) => {
    if (!isPhone(phone.number)) phoneErrors[i] = 'Wpisz cały numer, np. 668 251 139.';
    else if (phone.person.trim().length > 40) phoneErrors[i] = 'Imię może mieć najwyżej 40 znaków.';
  });
  if (Object.keys(phoneErrors).length) errors.phones = phoneErrors;
  if (!isEmail(form.email)) errors.email = 'Wpisz adres e-mail, np. ztzszczecin@wp.pl.';
  if (!formatAccount(form.bankAccount)) errors.bankAccount = 'Numer konta ma 26 cyfr. Sprawdź, czy żadnej nie brakuje ani nie ma za dużo.';
  if (!form.transferTitle.trim()) errors.transferTitle = 'Wpisz tytuł przelewu.';
  else if (form.transferTitle.trim().length > TRANSFER_TITLE_MAX) errors.transferTitle = `Tytuł może mieć najwyżej ${TRANSFER_TITLE_MAX} znaków.`;
  if (form.recipient.trim().length > RECIPIENT_MAX) errors.recipient = `Nazwa może mieć najwyżej ${RECIPIENT_MAX} znaków.`;
  return errors;
}

export const hasErrors = (errors: ContactErrors) => Object.keys(errors).length > 0;
