import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/design/tokens';
import { TabataConfiguration } from '@/domain/timer/model';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import { ConfigurationEditor } from '@/features/configuration/configuration-editor';

const newConfigurationDefaults: Readonly<TabataConfiguration> = {
  ...CLASSIC_CONFIGURATION,
  id: 'unsaved-configuration',
  name: 'My workout',
};

export default function ConfigureScreen() {
  const [validated, setValidated] = useState<TabataConfiguration | null>(null);

  return (
    <View style={styles.screen}>
      <ConfigurationEditor
        initialConfiguration={newConfigurationDefaults}
        onSubmit={setValidated}
      />
      {validated ? (
        <Text accessibilityLiveRegion="polite" style={styles.success}>
          Configuration is valid. Preset saving is coming next.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  success: {
    color: colors.text,
    backgroundColor: colors.work,
    padding: spacing.md,
    textAlign: 'center',
    fontWeight: '700',
  },
});
