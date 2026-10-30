import { render, screen } from '@testing-library/react-native';
import { EffectCallback } from 'react';

import HomeScreen from '@/app/index';

jest.mock('expo-audio', () => ({
  createAudioPlayer: jest.fn(() => ({
    play: jest.fn(),
    pause: jest.fn(),
    seekTo: jest.fn(async () => undefined),
  })),
  setAudioModeAsync: jest.fn(async () => undefined),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => undefined),
  },
}));

jest.mock('expo-router', () => {
  const actual =
    jest.requireActual<typeof import('expo-router')>('expo-router');
  const React = jest.requireActual<typeof import('react')>('react');
  return {
    ...actual,
    useFocusEffect: (effect: EffectCallback) =>
      React.useEffect(effect, [effect]),
  };
});

describe('<HomeScreen />', () => {
  it('offers configuration and presets without a history entry', async () => {
    await render(<HomeScreen />);

    expect(await screen.findByText('Configure workout')).toBeOnTheScreen();
    expect(screen.getByText('Saved presets')).toBeOnTheScreen();
    expect(screen.queryByText('Workout history')).not.toBeOnTheScreen();
  });
});
