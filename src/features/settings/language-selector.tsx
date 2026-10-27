import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/design/tokens';
import { AppLocale } from '@/localization/catalogs';
import { useLocalization } from '@/localization/localization-context';

export function LanguageSelector() {
  const { locale, setLocale, t } = useLocalization();
  return (
    <View
      accessibilityLabel={t('language')}
      accessibilityRole="radiogroup"
      style={styles.group}
    >
      <Text style={styles.label}>{t('language')}</Text>
      <View style={styles.options}>
        <LanguageOption
          label={t('english')}
          locale="en"
          selected={locale === 'en'}
          onPress={setLocale}
        />
        <LanguageOption
          label={t('spanish')}
          locale="es"
          selected={locale === 'es'}
          onPress={setLocale}
        />
      </View>
    </View>
  );
}

function LanguageOption({
  label,
  locale,
  selected,
  onPress,
}: {
  label: string;
  locale: AppLocale;
  selected: boolean;
  onPress: (locale: AppLocale) => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={() => onPress(locale)}
      style={[styles.option, selected && styles.selected]}
    >
      <Text style={styles.optionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  label: { color: colors.text, fontSize: 18, fontWeight: '700' },
  options: { flexDirection: 'row', gap: spacing.sm },
  option: {
    minHeight: 48,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
  },
  selected: {
    borderColor: colors.work,
    backgroundColor: colors.selectedSurface,
  },
  optionLabel: { color: colors.text, fontSize: 17, fontWeight: '700' },
});
