/**
 * Zarządzanie kontami panelu (dla admina). Uruchamiaj na swoim komputerze:
 *
 *   npm run user -- list                          lista kont z rolami
 *   npm run user -- create <email> <Imię>         nowe konto (editor) z wygenerowanym hasłem
 *   npm run user -- set-password <email> [hasło]  nowe hasło (bez podania: wygenerowane) + wylogowanie wszędzie
 *   npm run user -- logout <email>                wylogowanie ze wszystkich urządzeń (zgubiony telefon)
 *   npm run user -- role <email> admin|editor     zmiana roli
 *   npm run user -- name <email> <Imię>           imię widoczne w panelu („Dzień dobry, …”)
 *   npm run user -- delete <email>                usunięcie konta (koty i zdjęcia zostają)
 */
import { randomInt } from 'node:crypto';
import { adminClient, fail } from './_admin';

const admin = adminClient();
const [command, email, extra] = process.argv.slice(2);

/** Hasło łatwe do przekazania przez telefon, np. „kot-mleko-sowa-47”. */
function generatePassword(): string {
  const words = ['kot', 'mleko', 'sowa', 'lato', 'dom', 'las', 'chmura', 'ryba', 'mysz', 'okno', 'kwiat', 'piasek',
    'zima', 'rower', 'jablko', 'morze', 'gwiazda', 'kubek', 'trawa', 'ptak', 'most', 'deszcz', 'koc', 'lampa'];
  const pick = () => words[randomInt(words.length)];
  return `${pick()}-${pick()}-${pick()}-${randomInt(10, 100)}`;
}

async function findUser(address: string) {
  for (let page = 1; ; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) fail(error.message);
    const user = data.users.find((u) => u.email?.toLowerCase() === address.toLowerCase());
    if (user) return user;
    if (data.users.length < 200) fail(`Nie ma konta ${address}.`);
  }
}

async function revokeSessions(userId: string): Promise<number> {
  const { data, error } = await admin.rpc('admin_revoke_sessions', { target: userId });
  if (error) fail(`Nie udało się wylogować: ${error.message}`);
  return data as number;
}

switch (command) {
  case 'list': {
    const { data, error } = await admin.auth.admin.listUsers({ perPage: 200 });
    if (error) fail(error.message);
    const { data: profiles, error: profilesError } = await admin.from('profiles').select('user_id, display_name, role');
    if (profilesError) fail(`Nie udało się odczytać profili: ${profilesError.message}`);
    const byId = new Map((profiles ?? []).map((p) => [p.user_id, p]));
    for (const user of data.users) {
      const profile = byId.get(user.id);
      const last = user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString('pl-PL') : 'nigdy';
      console.log(`${(profile?.role ?? 'BRAK PROFILU').padEnd(12)} ${user.email?.padEnd(36)} ${profile?.display_name ?? ''}  (ostatnio: ${last})`);
    }
    break;
  }
  case 'create': {
    if (!email || !extra) fail('Użycie: npm run user -- create <email> <Imię>');
    const password = generatePassword();
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: extra },
    });
    if (error) fail(error.message);
    console.log(`✓ Konto ${data.user.email} (${extra}, rola: editor).\n  Hasło do przekazania osobiście: ${password}`);
    break;
  }
  case 'set-password': {
    if (!email) fail('Użycie: npm run user -- set-password <email> [hasło]');
    const password = extra ?? generatePassword();
    if (password.length < 8) fail('Hasło musi mieć co najmniej 8 znaków.');
    const user = await findUser(email);
    const { error } = await admin.auth.admin.updateUserById(user.id, { password });
    if (error) fail(error.message);
    const sessions = await revokeSessions(user.id);
    console.log(`✓ Nowe hasło dla ${email}: ${password}\n  Wylogowano z urządzeń: ${sessions}`);
    break;
  }
  case 'logout': {
    if (!email) fail('Użycie: npm run user -- logout <email>');
    const user = await findUser(email);
    const sessions = await revokeSessions(user.id);
    console.log(`✓ ${email}: wylogowano ze wszystkich urządzeń (sesji: ${sessions}).`);
    break;
  }
  case 'role': {
    if (!email || (extra !== 'admin' && extra !== 'editor')) fail('Użycie: npm run user -- role <email> admin|editor');
    const user = await findUser(email);
    const { error } = await admin.from('profiles').update({ role: extra }).eq('user_id', user.id);
    if (error) fail(error.message);
    console.log(`✓ ${email}: rola ${extra}.`);
    break;
  }
  case 'name': {
    const displayName = process.argv.slice(4).join(' ').trim();
    if (!email || !displayName) fail('Użycie: npm run user -- name <email> <Imię>');
    const user = await findUser(email);
    const { error } = await admin.from('profiles').update({ display_name: displayName }).eq('user_id', user.id);
    if (error) fail(error.message);
    console.log(`✓ ${email}: imię „${displayName}”.`);
    break;
  }
  case 'delete': {
    if (!email) fail('Użycie: npm run user -- delete <email>');
    const user = await findUser(email);
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) fail(error.message);
    console.log(`✓ Usunięto konto ${email}.`);
    break;
  }
  default:
    console.log('Polecenia: list | create <email> <Imię> | set-password <email> [hasło] | logout <email> | role <email> admin|editor | name <email> <Imię> | delete <email>');
}
