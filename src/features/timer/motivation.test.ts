import { motivationCatalogs, selectMotivation } from './motivation';

describe('selectMotivation', () => {
  it('keeps language catalogs isolated', () => {
    expect(selectMotivation(motivationCatalogs.en, () => 0)).toBe('yihaa');
    expect(selectMotivation(motivationCatalogs.es, () => 0)).toBe(
      'enhorabuena',
    );
  });
  it('returns no message for empty or malformed catalogs', () =>
    expect(selectMotivation([null, 42, ''], () => 0)).toBeNull());
  it('preserves arbitrary Unicode without indexing into the string', () =>
    expect(selectMotivation(['Vamos 🏋🏽‍♀️'], () => 0.9)).toBe('Vamos 🏋🏽‍♀️'));
});
