import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { LocalizationProvider } from '@/localization/localization-provider';
import { useLocalization } from '@/localization/localization-context';

export default function RootLayout() {
  return (
    <LocalizationProvider>
      <LocalizedLayout />
    </LocalizationProvider>
  );
}

function LocalizedLayout() {
  const colorScheme = useColorScheme();
  const { t } = useLocalization();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ headerShown: false, title: t('timer') }}
        />
        <Stack.Screen name="configure" options={{ title: t('configure') }} />
        <Stack.Screen name="presets" options={{ title: t('presets') }} />
        <Stack.Screen name="history" options={{ title: t('history') }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
