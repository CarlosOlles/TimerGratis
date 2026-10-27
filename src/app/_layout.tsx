import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ headerShown: false, title: 'Timer' }}
        />
        <Stack.Screen name="configure" options={{ title: 'Configure' }} />
        <Stack.Screen name="presets" options={{ title: 'Presets' }} />
        <Stack.Screen name="history" options={{ title: 'History' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
