import { TabataConfiguration } from '@/domain/timer/model';

export const CLASSIC_CONFIGURATION: Readonly<TabataConfiguration> =
  Object.freeze({
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Classic Tabata',
    preparationSeconds: 10,
    workSeconds: 20,
    restSeconds: 10,
    roundsPerSet: 8,
    setCount: 1,
    restBetweenSetsSeconds: 0,
    soundEnabled: true,
    hapticsEnabled: true,
  });
