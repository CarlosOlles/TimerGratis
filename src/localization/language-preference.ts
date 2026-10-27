import { AppLocale } from './catalogs';

export const LANGUAGE_STORAGE_KEY = 'tabata.language.v1';

export type LanguageStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

export function deviceLocale(
  languageCode: string | null | undefined,
): AppLocale {
  return languageCode === 'es' ? 'es' : 'en';
}

export async function loadLanguage(
  storage: LanguageStorage,
  detected: AppLocale,
): Promise<AppLocale> {
  const stored = await storage.getItem(LANGUAGE_STORAGE_KEY);
  if (!stored) return detected;
  try {
    const value: unknown = JSON.parse(stored);
    if (
      typeof value === 'object' &&
      value !== null &&
      'version' in value &&
      'locale' in value &&
      value.version === 1 &&
      (value.locale === 'en' || value.locale === 'es')
    )
      return value.locale;
  } catch {}
  return detected;
}

export async function saveLanguage(
  storage: LanguageStorage,
  locale: AppLocale,
): Promise<void> {
  await storage.setItem(
    LANGUAGE_STORAGE_KEY,
    JSON.stringify({ version: 1, locale }),
  );
}
