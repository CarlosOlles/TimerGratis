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
          code="EN"
          label={t('english')}
          locale="en"
          selected={locale === 'en'}
          onPress={setLocale}
        />
        <LanguageOption
          code="ES"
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
  code,
  label,
  locale,
  selected,
  onPress,
}: {
  code: string;
  label: string;
  locale: AppLocale;
  selected: boolean;
  onPress: (locale: AppLocale) => void;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={() => onPress(locale)}
      style={[styles.option, selected && styles.selected]}
    >
      <Text style={styles.optionLabel}>{code}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  options: { flexDirection: 'row', gap: spacing.sm },
  option: {
    minHeight: 44,
    minWidth: 52,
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
  optionLabel: { color: colors.text, fontSize: 16, fontWeight: '800' },
});
