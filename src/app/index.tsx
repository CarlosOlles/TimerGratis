import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const destinations = [
  { href: '/configure' as const, label: 'Configure workout' },
  { href: '/presets' as const, label: 'Saved presets' },
  { href: '/history' as const, label: 'Workout history' },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          Tabata Gym Timer
        </Text>
        <Text style={styles.subtitle}>
          Your workout timer will appear here.
        </Text>
        <View style={styles.actions}>
          {destinations.map((destination) => (
            <Link key={destination.href} href={destination.href} asChild>
              <Pressable accessibilityRole="button" style={styles.button}>
                <Text style={styles.buttonLabel}>{destination.label}</Text>
              </Pressable>
            </Link>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#101214' },
  content: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  title: { color: '#ffffff', fontSize: 36, fontWeight: '800' },
  subtitle: { color: '#c5cbd3', fontSize: 18, marginBottom: 16 },
  actions: { gap: 12 },
  button: {
    minHeight: 56,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#2b3036',
    paddingHorizontal: 20,
  },
  buttonLabel: { color: '#ffffff', fontSize: 18, fontWeight: '600' },
});
