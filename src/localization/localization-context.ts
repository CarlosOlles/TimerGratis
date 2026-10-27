import { createContext, useContext } from 'react';

import { AppLocale, MessageKey, translate } from './catalogs';

export type LocalizationValue = {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  t: (key: MessageKey, values?: Record<string, string | number>) => string;
};

export const LocalizationContext = createContext<LocalizationValue>({
  locale: 'en',
  setLocale: () => undefined,
  t: (key, values) => translate('en', key, values),
});

export function useLocalization(): LocalizationValue {
  return useContext(LocalizationContext);
}
