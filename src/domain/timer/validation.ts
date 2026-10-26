import { TabataConfiguration } from './model';

export const CLASSIC_CONFIGURATION: TabataConfiguration = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Classic Tabata',
  preparationSeconds: 10,
  workSeconds: 20,
  restSeconds: 10,
  roundsPerSet: 8,
  setCount: 1,
  restBetweenSetsSeconds: 0,
  soundEnabled: true,
  hapticsEnabled: true,
};

type NumericField =
  | 'preparationSeconds'
  | 'workSeconds'
  | 'restSeconds'
  | 'roundsPerSet'
  | 'setCount'
  | 'restBetweenSetsSeconds';

export type ConfigurationValidationError = {
  field: keyof TabataConfiguration;
  message: string;
};

export type ConfigurationValidationResult =
  | { valid: true; errors: [] }
  | { valid: false; errors: ConfigurationValidationError[] };

const limits: Record<
  NumericField,
  { minimum: number; maximum: number; unit: string }
> = {
  preparationSeconds: { minimum: 0, maximum: 300, unit: ' seconds' },
  workSeconds: { minimum: 1, maximum: 3600, unit: ' seconds' },
  restSeconds: { minimum: 0, maximum: 3600, unit: ' seconds' },
  roundsPerSet: { minimum: 1, maximum: 100, unit: '' },
  setCount: { minimum: 1, maximum: 20, unit: '' },
  restBetweenSetsSeconds: { minimum: 0, maximum: 3600, unit: ' seconds' },
};

export function validateConfiguration(
  configuration: TabataConfiguration,
): ConfigurationValidationResult {
  const errors: ConfigurationValidationError[] = [];

  if (configuration.id.trim().length === 0)
    errors.push({ field: 'id', message: 'is required' });
  if (configuration.name.trim().length === 0)
    errors.push({ field: 'name', message: 'is required' });

  for (const field of Object.keys(limits) as NumericField[]) {
    const value = configuration[field];
    const { minimum, maximum, unit } = limits[field];

    if (!Number.isInteger(value)) {
      errors.push({ field, message: 'must be a whole number' });
    } else if (value < minimum || value > maximum) {
      errors.push({
        field,
        message: `must be between ${minimum} and ${maximum}${unit}`,
      });
    }
  }

  return errors.length === 0
    ? { valid: true, errors: [] }
    : { valid: false, errors };
}
