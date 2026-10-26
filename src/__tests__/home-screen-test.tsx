import { render, screen } from '@testing-library/react-native';

import HomeScreen from '@/app/index';

describe('<HomeScreen />', () => {
  it('offers navigation to every planned MVP destination', async () => {
    await render(<HomeScreen />);

    expect(screen.getByText('Configure workout')).toBeOnTheScreen();
    expect(screen.getByText('Saved presets')).toBeOnTheScreen();
    expect(screen.getByText('Workout history')).toBeOnTheScreen();
  });
});
