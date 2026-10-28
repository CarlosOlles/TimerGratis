import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';

import { LocalizationContext } from '@/localization/localization-context';
import { translate } from '@/localization/catalogs';

import { LanguageSelector } from './language-selector';

describe('<LanguageSelector />', () => {
  it('exposes a labelled single-choice group and changes language immediately', async () => {
    const setLocale = jest.fn();
    await render(
      <LocalizationContext.Provider
        value={{
          locale: 'en',
          setLocale,
          t: (key, values) => translate('en', key, values),
        }}
      >
        <LanguageSelector />
      </LocalizationContext.Provider>,
    );
    expect(screen.getByLabelText('Language')).toHaveProp(
      'accessibilityRole',
      'radiogroup',
    );
    expect(screen.getByRole('radio', { name: 'English' })).toHaveProp(
      'accessibilityState',
      { selected: true },
    );
    expect(screen.getByText('EN')).toBeOnTheScreen();
    expect(screen.getByText('ES')).toBeOnTheScreen();
    expect(screen.queryByText('English')).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: 'Spanish' }));
    expect(setLocale).toHaveBeenCalledWith('es');
  });

  it('updates the rendered language immediately', async () => {
    function Harness() {
      const [locale, setLocale] = useState<'en' | 'es'>('en');
      return (
        <LocalizationContext.Provider
          value={{
            locale,
            setLocale,
            t: (key, values) => translate(locale, key, values),
          }}
        >
          <LanguageSelector />
        </LocalizationContext.Provider>
      );
    }
    await render(<Harness />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Spanish' }));
    expect(screen.getByLabelText('Idioma')).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Español' })).toHaveProp(
      'accessibilityState',
      { selected: true },
    );
    expect(screen.getByText('ES')).toBeOnTheScreen();
  });
});
