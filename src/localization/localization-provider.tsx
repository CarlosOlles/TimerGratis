import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { AppLocale, translate } from './catalogs';
import {
  deviceLocale,
  loadLanguage,
  saveLanguage,
} from './language-preference';
import { LocalizationContext, LocalizationValue } from './localization-context';

export function LocalizationProvider({ children }: { children: ReactNode }) {
  const detected = deviceLocale(getLocales()[0]?.languageCode);
  const [locale, setLocaleState] = useState<AppLocale>(detected);
  const explicitlyChanged = useRef(false);

  useEffect(() => {
    let active = true;
    void loadLanguage(AsyncStorage, detected)
      .then((stored) => {
        if (active && !explicitlyChanged.current) setLocaleState(stored);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [detected]);

  const value = useMemo<LocalizationValue>(
    () => ({
      locale,
      setLocale: (next) => {
        explicitlyChanged.current = true;
        setLocaleState(next);
        void saveLanguage(AsyncStorage, next).catch(() => undefined);
      },
      t: (key, values) => translate(locale, key, values),
    }),
    [locale],
  );

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  );
}
