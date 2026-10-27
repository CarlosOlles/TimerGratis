import {
  deviceLocale,
  loadLanguage,
  saveLanguage,
  LanguageStorage,
} from './language-preference';

class MemoryStorage implements LanguageStorage {
  value: string | null = null;
  async getItem() {
    return this.value;
  }
  async setItem(_key: string, value: string) {
    this.value = value;
  }
}

describe('language preference', () => {
  it.each([
    ['es', 'es'],
    ['en', 'en'],
    ['fr', 'en'],
    [null, 'en'],
  ] as const)('maps device language %s to %s', (input, expected) =>
    expect(deviceLocale(input)).toBe(expected),
  );
  it('persists and restores a versioned explicit choice', async () => {
    const storage = new MemoryStorage();
    await saveLanguage(storage, 'es');
    await expect(loadLanguage(storage, 'en')).resolves.toBe('es');
    expect(JSON.parse(storage.value ?? '')).toEqual({
      version: 1,
      locale: 'es',
    });
  });
  it('falls back safely for malformed stored data', async () => {
    const storage = new MemoryStorage();
    storage.value = '{broken';
    await expect(loadLanguage(storage, 'es')).resolves.toBe('es');
  });
});
