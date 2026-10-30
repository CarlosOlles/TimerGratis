import { randomUUID } from 'expo-crypto';
import { Stack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { PresetManager } from '@/features/presets/preset-manager';
import { createDevicePresetRepository } from '@/services/persistence/device-preset-repository';
import { useLocalization } from '@/localization/localization-context';
import { spacing } from '@/design/tokens';

const presetRepository = createDevicePresetRepository();

export default function PresetsScreen() {
  const router = useRouter();
  const { t } = useLocalization();
  return (
    <>
      <Stack.Screen
        options={{
          title: t('presets'),
          headerBackButtonDisplayMode: 'minimal',
          headerRight: ({ tintColor }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('addPreset')}
              onPress={() =>
                router.push({
                  pathname: '/configure',
                  params: { returnTo: 'presets', mode: 'create' },
                })
              }
              style={styles.headerAction}
            >
              <Text style={[styles.headerActionLabel, { color: tintColor }]}>
                {t('addPreset')}
              </Text>
            </Pressable>
          ),
        }}
      />
      <PresetManager
        repository={presetRepository}
        generateId={randomUUID}
        showPageHeader={false}
        onSelected={() => router.dismissTo('/')}
      />
    </>
  );
}

const styles = StyleSheet.create({
  headerAction: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  headerActionLabel: { fontSize: 16, fontWeight: '700' },
});
