import { PlaceholderScreen } from '@/components/placeholder-screen';
import { useLocalization } from '@/localization/localization-context';

export default function HistoryScreen() {
  const { t } = useLocalization();
  return (
    <PlaceholderScreen
      title={t('workoutHistory')}
      description={t('historyDescription')}
    />
  );
}
