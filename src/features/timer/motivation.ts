import { AppLocale } from '@/localization/catalogs';

export const motivationCatalogs: Record<AppLocale, readonly string[]> = {
  en: ['yihaa', 'finished as expected'],
  es: ['enhorabuena', 'terminado'],
};

export function selectMotivation(
  messages: readonly unknown[],
  random: () => number = Math.random,
): string | null {
  const valid = messages.filter(
    (message): message is string =>
      typeof message === 'string' && message.length > 0,
  );
  if (valid.length === 0) return null;
  const index = Math.min(Math.floor(random() * valid.length), valid.length - 1);
  return valid[index] ?? null;
}
