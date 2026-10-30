import {
  fireEvent,
  renderRouter,
  screen,
  testRouter,
} from 'expo-router/testing-library';
import { Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import HomeScreen from '@/app/index';
import ConfigureScreen from '@/app/configure';
import PresetsScreen from '@/app/presets';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import { PRESET_STORAGE_KEY } from '@/services/persistence/preset-repository';

jest.mock('expo-crypto', () => ({
  randomUUID: () => '018f70e5-2de9-7b35-8b34-5f773e4bc61b',
}));

jest.mock('expo-audio', () => ({
  createAudioPlayer: jest.fn(() => ({
    play: jest.fn(),
    pause: jest.fn(),
    seekTo: jest.fn(async () => undefined),
  })),
  setAudioModeAsync: jest.fn(async () => undefined),
}));
jest.mock('@react-native-async-storage/async-storage', () => {
  const values = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key: string) => values.get(key) ?? null),
      setItem: jest.fn(async (key: string, value: string) => {
        values.set(key, value);
      }),
      removeItem: jest.fn(async (key: string) => {
        values.delete(key);
      }),
      clear: jest.fn(async () => {
        values.clear();
      }),
    },
  };
});

const selected = {
  ...CLASSIC_CONFIGURATION,
  id: '018f70e5-2de9-7b35-8b34-5f773e4bc61a',
  name: 'Sprints',
  preparationSeconds: 0,
  workSeconds: 45,
};
const routes = {
  _layout: () => <Stack />,
  index: HomeScreen,
  configure: ConfigureScreen,
  presets: PresetsScreen,
};

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(
    PRESET_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      presets: [selected],
      lastSelectedPresetId: null,
    }),
  );
});
afterEach(() => jest.useRealTimers());

it('selects a preset, unwinds to the existing home, and starts its configuration', async () => {
  const view = await renderRouter(routes);
  await screen.findByText('Classic Tabata');
  await fireEvent.press(screen.getByText('Saved presets'));
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Edit Sprints' }),
  );
  expect(view.getPathname()).toBe('/presets');
  await fireEvent.press(screen.getByText('Cancel editing'));
  await fireEvent.press(await screen.findByLabelText('Sprints'));
  expect(await screen.findByText('Start workout')).toBeOnTheScreen();
  expect(view.getPathname()).toBe('/');
  expect(testRouter.canGoBack()).toBe(false);
  expect(
    view.getRouterState()?.routes[0].state?.routes.map(({ name }) => name),
  ).toEqual(['index']);
  await fireEvent.press(screen.getByText('Start workout'));
  expect(screen.getByLabelText('45 seconds remaining')).toBeOnTheScreen();
});

it('keeps an active recovery snapshot unchanged after editing its selected preset', async () => {
  await AsyncStorage.setItem(
    PRESET_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      presets: [selected],
      lastSelectedPresetId: selected.id,
    }),
  );
  await renderRouter(routes);
  await fireEvent.press(await screen.findByText('Start workout'));
  await fireEvent.press(screen.getByText('Pause workout'));
  await testRouter.push('/configure');
  await fireEvent.changeText(
    await screen.findByLabelText('Work seconds'),
    '60',
  );
  await fireEvent.press(screen.getByText('Save preset'));
  expect(await screen.findByText('Resume workout')).toBeOnTheScreen();
  expect(screen.getByLabelText('45 seconds remaining')).toBeOnTheScreen();
  expect(
    JSON.parse((await AsyncStorage.getItem(PRESET_STORAGE_KEY))!).presets[0]
      .workSeconds,
  ).toBe(60);
});

it('opens selected configuration from home and returns after save or cancel', async () => {
  await AsyncStorage.setItem(
    PRESET_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      presets: [selected],
      lastSelectedPresetId: selected.id,
    }),
  );
  const view = await renderRouter(routes);
  await fireEvent.press(await screen.findByText('Configure workout'));
  expect(await screen.findByLabelText('Workout name')).toHaveDisplayValue(
    'Sprints',
  );
  await fireEvent.changeText(screen.getByLabelText('Workout name'), 'Unsaved');
  await fireEvent.press(screen.getByText('Cancel editing'));
  expect(await screen.findByText('Sprints')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Configure workout'));
  await fireEvent.changeText(
    await screen.findByLabelText('Work seconds'),
    '60',
  );
  await fireEvent.press(screen.getByText('Save preset'));
  expect(
    await screen.findByLabelText('60 seconds remaining'),
  ).toBeOnTheScreen();
  expect(view.getPathname()).toBe('/');
  expect(testRouter.canGoBack()).toBe(false);
});

it('retains explicit new-preset creation from the presets flow', async () => {
  const view = await renderRouter(routes);
  await fireEvent.press(await screen.findByText('Saved presets'));
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Add preset' }),
  );
  expect(await screen.findByLabelText('Workout name')).toHaveDisplayValue(
    'New preset',
  );
  await fireEvent.press(screen.getByText('Cancel editing'));
  expect(view.getPathname()).toBe('/presets');
  await testRouter.back('/');
  expect(testRouter.canGoBack()).toBe(false);
});
