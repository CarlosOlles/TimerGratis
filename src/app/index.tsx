import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/design/tokens';
import { SelectedTimerExperience } from '@/features/timer/selected-timer-experience';
import { deviceHapticCueService } from '@/services/cues/device-haptic-cue-service';
import { deviceSoundCueService } from '@/services/cues/device-sound-cue-service';
import { createDeviceActiveSessionRepository } from '@/services/persistence/device-active-session-repository';
import { createDevicePresetRepository } from '@/services/persistence/device-preset-repository';
import { LanguageSelector } from '@/features/settings/language-selector';
import { useLocalization } from '@/localization/localization-context';

const presetRepository = createDevicePresetRepository();
const recoveryRepository = createDeviceActiveSessionRepository();

export default function HomeScreen() {
  const [selectionVersion, setSelectionVersion] = useState(0);
  const { t } = useLocalization();
  const destinations = [
    { href: '/configure' as const, label: t('configureWorkout') },
    { href: '/presets' as const, label: t('savedPresets') },
    { href: '/history' as const, label: t('workoutHistory') },
  ];

  useFocusEffect(
    useCallback(() => {
      setSelectionVersion((version) => version + 1);
    }, []),
  );

  return (
    <SelectedTimerExperience
      key={selectionVersion}
      repository={presetRepository}
      recoveryRepository={recoveryRepository}
      cueServices={{
        sound: deviceSoundCueService,
        haptics: deviceHapticCueService,
      }}
      idleContent={
        <View style={styles.actions}>
          <LanguageSelector />
          {destinations.map((destination) => (
            <Link key={destination.href} href={destination.href} asChild>
              <Pressable accessibilityRole="button" style={styles.button}>
                <Text style={styles.buttonLabel}>{destination.label}</Text>
              </Pressable>
            </Link>
          ))}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  buttonLabel: { color: colors.text, fontSize: 16, fontWeight: '600' },
});
