import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/design/tokens';
import { SelectedTimerExperience } from '@/features/timer/selected-timer-experience';
import { deviceHapticCueService } from '@/services/cues/device-haptic-cue-service';
import { deviceSoundCueService } from '@/services/cues/device-sound-cue-service';
import { createDeviceActiveSessionRepository } from '@/services/persistence/device-active-session-repository';
import { createDevicePresetRepository } from '@/services/persistence/device-preset-repository';

const destinations = [
  { href: '/configure' as const, label: 'Configure workout' },
  { href: '/presets' as const, label: 'Saved presets' },
  { href: '/history' as const, label: 'Workout history' },
];

const presetRepository = createDevicePresetRepository();
const recoveryRepository = createDeviceActiveSessionRepository();

export default function HomeScreen() {
  const [selectionVersion, setSelectionVersion] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setSelectionVersion((version) => version + 1);
    }, []),
  );

  return (
    <SafeAreaView style={styles.screen}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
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
