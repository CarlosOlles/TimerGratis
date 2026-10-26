import { CLASSIC_CONFIGURATION, validateConfiguration } from './validation';

describe('validateConfiguration', () => {
  it('accepts the classic Tabata configuration', () => {
    expect(validateConfiguration(CLASSIC_CONFIGURATION)).toEqual({
      valid: true,
      errors: [],
    });
  });

  it.each([
    ['preparationSeconds', -1, 'must be between 0 and 300 seconds'],
    ['workSeconds', 0, 'must be between 1 and 3600 seconds'],
    ['restSeconds', 3601, 'must be between 0 and 3600 seconds'],
    ['roundsPerSet', 101, 'must be between 1 and 100'],
    ['setCount', 0, 'must be between 1 and 20'],
    ['restBetweenSetsSeconds', 3601, 'must be between 0 and 3600 seconds'],
  ] as const)('rejects an invalid %s', (field, value, message) => {
    const result = validateConfiguration({
      ...CLASSIC_CONFIGURATION,
      [field]: value,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual({ field, message });
  });

  it('rejects fractional durations and counts', () => {
    const result = validateConfiguration({
      ...CLASSIC_CONFIGURATION,
      workSeconds: 1.5,
    });

    expect(result.errors).toContainEqual({
      field: 'workSeconds',
      message: 'must be a whole number',
    });
  });

  it('requires an id and a non-blank name', () => {
    const result = validateConfiguration({
      ...CLASSIC_CONFIGURATION,
      id: '',
      name: '   ',
    });

    expect(result.errors).toEqual([
      { field: 'id', message: 'is required' },
      { field: 'name', message: 'is required' },
    ]);
  });
});
