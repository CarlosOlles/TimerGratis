import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/design/tokens';
import { TimerExperience } from '@/features/timer/timer-experience';

const destinations = [
  { href: '/configure' as const, label: 'Configure workout' },
  { href: '/presets' as const, label: 'Saved presets' },
  { href: '/history' as const, label: 'Workout history' },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <TimerExperience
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
