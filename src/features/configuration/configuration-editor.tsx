import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors, spacing } from '@/design/tokens';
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
  soundEnabled: boolean;
  hapticsEnabled: boolean;
} & Record<NumericField, string>;

type ConfigurationEditorProps = {
  initialConfiguration: Readonly<TabataConfiguration>;
  onSubmit: (configuration: TabataConfiguration) => void;
  submitLabel?: string;
};

const numericFields: readonly { field: NumericField; label: string }[] = [
  { field: 'preparationSeconds', label: 'Preparation seconds' },
  { field: 'workSeconds', label: 'Work seconds' },
  { field: 'restSeconds', label: 'Rest seconds' },
  { field: 'roundsPerSet', label: 'Rounds per set' },
  { field: 'setCount', label: 'Number of sets' },
  { field: 'restBetweenSetsSeconds', label: 'Rest between sets seconds' },
];

const errorLabels: Record<keyof TabataConfiguration, string> = {
  id: 'Identifier',
  name: 'Name',
  preparationSeconds: 'Preparation',
  workSeconds: 'Work',
  restSeconds: 'Rest',
  roundsPerSet: 'Rounds',
  setCount: 'Sets',
  restBetweenSetsSeconds: 'Rest between sets',
  soundEnabled: 'Sound cues',
  hapticsEnabled: 'Haptic cues',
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
    soundEnabled: configuration.soundEnabled,
    hapticsEnabled: configuration.hapticsEnabled,
  };
}

function parseNumber(value: string): number {
  return value.trim() === '' ? Number.NaN : Number(value);
}

export function ConfigurationEditor({
  initialConfiguration,
  onSubmit,
  submitLabel = 'Use configuration',
}: ConfigurationEditorProps) {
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
      soundEnabled: draft.soundEnabled,
      hapticsEnabled: draft.hapticsEnabled,
    };
    const validation = validateConfiguration(configuration);
    setErrors(validation.errors);
    if (validation.valid) onSubmit(configuration);
  };

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text accessibilityRole="header" style={styles.title}>
        New configuration
      </Text>
      <View style={styles.field}>
        <Text style={styles.label}>Workout name</Text>
        <TextInput
          accessibilityLabel="Workout name"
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
          <Text style={styles.label}>{label}</Text>
          <TextInput
            accessibilityLabel={label}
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

      <CueSwitch
        label="Sound cues"
        value={draft.soundEnabled}
        onValueChange={(soundEnabled) =>
          setDraft((current) => ({ ...current, soundEnabled }))
        }
      />
      <CueSwitch
        label="Haptic cues"
        value={draft.hapticsEnabled}
        onValueChange={(hapticsEnabled) =>
          setDraft((current) => ({ ...current, hapticsEnabled }))
        }
      />

      <Pressable
        accessibilityRole="button"
        onPress={submit}
        style={styles.button}
      >
        <Text style={styles.buttonLabel}>{submitLabel}</Text>
      </Pressable>
    </ScrollView>
  );
}

function FieldError({ error }: { error?: ConfigurationValidationError }) {
  if (!error) return null;
  return (
    <Text accessibilityLiveRegion="polite" style={styles.error}>
      {errorLabels[error.field]} {error.message}
    </Text>
  );
}

function CueSwitch({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.label}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        onValueChange={onValueChange}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    backgroundColor: colors.background,
    gap: spacing.md,
    padding: spacing.lg,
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
  switchRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  button: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.work,
    paddingHorizontal: spacing.md,
  },
  buttonLabel: { color: colors.text, fontSize: 20, fontWeight: '800' },
});
