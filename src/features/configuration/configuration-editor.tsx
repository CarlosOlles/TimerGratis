import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors, spacing } from '@/design/tokens';
import { MessageKey } from '@/localization/catalogs';
import { useLocalization } from '@/localization/localization-context';
import { TabataConfiguration } from '@/domain/timer/model';
import {
  ConfigurationValidationError,
  validateConfiguration,
} from '@/domain/timer/validation';

type NumericField =
  | 'preparationSeconds'
  | 'workSeconds'
  | 'restSeconds'
  | 'roundsPerSet'
  | 'setCount'
  | 'restBetweenSetsSeconds';

type ConfigurationDraft = {
  name: string;
} & Record<NumericField, string>;

type ConfigurationEditorProps = {
  initialConfiguration: Readonly<TabataConfiguration>;
  onSubmit: (configuration: TabataConfiguration) => void;
  submitLabel?: string;
};

const numericFields: readonly { field: NumericField; label: MessageKey }[] = [
  { field: 'preparationSeconds', label: 'preparationSeconds' },
  { field: 'workSeconds', label: 'workSeconds' },
  { field: 'restSeconds', label: 'restSeconds' },
  { field: 'roundsPerSet', label: 'roundsPerSet' },
  { field: 'setCount', label: 'numberOfSets' },
  { field: 'restBetweenSetsSeconds', label: 'restBetweenSetsSeconds' },
];

const errorLabels: Partial<Record<keyof TabataConfiguration, MessageKey>> = {
  id: 'fieldIdentifier',
  name: 'fieldName',
  preparationSeconds: 'fieldPreparation',
  workSeconds: 'fieldWork',
  restSeconds: 'fieldRest',
  roundsPerSet: 'fieldRounds',
  setCount: 'fieldSets',
  restBetweenSetsSeconds: 'fieldRestBetweenSets',
};

function createDraft(configuration: TabataConfiguration): ConfigurationDraft {
  return {
    name: configuration.name,
    preparationSeconds: String(configuration.preparationSeconds),
    workSeconds: String(configuration.workSeconds),
    restSeconds: String(configuration.restSeconds),
    roundsPerSet: String(configuration.roundsPerSet),
    setCount: String(configuration.setCount),
    restBetweenSetsSeconds: String(configuration.restBetweenSetsSeconds),
  };
}

function parseNumber(value: string): number {
  return value.trim() === '' ? Number.NaN : Number(value);
}

export function ConfigurationEditor({
  initialConfiguration,
  onSubmit,
  submitLabel,
}: ConfigurationEditorProps) {
  const { t } = useLocalization();
  const [draft, setDraft] = useState(() => createDraft(initialConfiguration));
  const [errors, setErrors] = useState<ConfigurationValidationError[]>([]);

  const errorFor = (field: keyof TabataConfiguration) =>
    errors.find((error) => error.field === field);

  const updateNumeric = (field: NumericField, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const submit = () => {
    const configuration: TabataConfiguration = {
      ...initialConfiguration,
      name: draft.name,
      preparationSeconds: parseNumber(draft.preparationSeconds),
      workSeconds: parseNumber(draft.workSeconds),
      restSeconds: parseNumber(draft.restSeconds),
      roundsPerSet: parseNumber(draft.roundsPerSet),
      setCount: parseNumber(draft.setCount),
      restBetweenSetsSeconds: parseNumber(draft.restBetweenSetsSeconds),
      soundEnabled: true,
      hapticsEnabled: true,
    };
    const validation = validateConfiguration(configuration);
    setErrors(validation.errors);
    if (validation.valid) onSubmit(configuration);
  };

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      testID="configuration-scroll-view"
    >
      <Text accessibilityRole="header" style={styles.title}>
        {t('newConfiguration')}
      </Text>
      <View style={styles.field}>
        <Text style={styles.label}>{t('workoutName')}</Text>
        <TextInput
          accessibilityLabel={t('workoutName')}
          accessibilityHint={errorFor('name')?.message}
          autoCorrect={false}
          onChangeText={(name) => setDraft((current) => ({ ...current, name }))}
          style={styles.input}
          value={draft.name}
        />
        <FieldError error={errorFor('name')} />
      </View>

      {numericFields.map(({ field, label }) => (
        <View key={field} style={styles.field}>
          <Text style={styles.label}>{t(label)}</Text>
          <TextInput
            accessibilityLabel={t(label)}
            accessibilityHint={errorFor(field)?.message}
            inputMode="numeric"
            keyboardType="number-pad"
            onChangeText={(value) => updateNumeric(field, value)}
            style={styles.input}
            value={draft[field]}
          />
          <FieldError error={errorFor(field)} />
        </View>
      ))}

      <Pressable
        accessibilityRole="button"
        onPress={submit}
        style={styles.button}
      >
        <Text style={styles.buttonLabel}>
          {submitLabel ?? t('useConfiguration')}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function FieldError({ error }: { error?: ConfigurationValidationError }) {
  const { t } = useLocalization();
  if (!error) return null;
  const labelKey = errorLabels[error.field];
  const range = error.message.match(
    /^must be between (\d+) and (\d+)( seconds)?$/,
  );
  const detail =
    error.message === 'is required'
      ? t('required')
      : error.message === 'must be a whole number'
        ? t('wholeNumber')
        : range
          ? t('between', {
              minimum: range[1] ?? '',
              maximum: range[2] ?? '',
              unit: range[3] ? t('secondsUnit') : '',
            })
          : error.message;
  return (
    <Text accessibilityLiveRegion="polite" style={styles.error}>
      {labelKey ? t(labelKey) : error.field} {detail}
    </Text>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    backgroundColor: colors.background,
    gap: spacing.md,
    maxWidth: 720,
    padding: spacing.lg,
    width: '100%',
  },
  title: { color: colors.text, fontSize: 32, fontWeight: '800' },
  field: { gap: spacing.xs },
  label: { color: colors.text, fontSize: 18, fontWeight: '600' },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 18,
    paddingHorizontal: spacing.md,
  },
  error: { color: '#ff9c9c', fontSize: 15 },
  button: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.work,
    paddingHorizontal: spacing.md,
  },
  buttonLabel: { color: colors.text, fontSize: 20, fontWeight: '800' },
});
