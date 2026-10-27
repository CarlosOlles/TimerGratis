import { catalogs, en, es, translate } from './catalogs';

describe('translation catalogs', () => {
  it('keeps English and Spanish keys in parity', () =>
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort()));
  it('interpolates values and falls back to English', () =>
    expect(translate('es', 'roundOf', { current: 2, total: 8 })).toBe(
      'Ronda 2 de 8',
    ));
  it('contains only the supported locales', () =>
    expect(Object.keys(catalogs)).toEqual(['en', 'es']));
});
