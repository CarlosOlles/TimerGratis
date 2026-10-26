import { fireEvent, render, screen } from '@testing-library/react-native';

import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import {
  createPresetRepository,
  StorageAdapter,
} from '@/services/persistence/preset-repository';

import { SelectedTimerExperience } from './selected-timer-experience';

class MemoryStorage implements StorageAdapter {
  private values = new Map<string, string>();

  async getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  async setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

describe('<SelectedTimerExperience />', () => {
  it('starts with the restored selected preset', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    const selected = {
      ...CLASSIC_CONFIGURATION,
      id: '018f70e5-2de9-7b35-8b34-5f773e4bc61a',
      name: 'Selected intervals',
      preparationSeconds: 0,
      workSeconds: 45,
    };
    await repository.save(selected);
    await repository.setLastSelectedId(selected.id);

    await render(<SelectedTimerExperience repository={repository} />);
    expect(await screen.findByText('Selected intervals')).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );

    expect(screen.getByText('Work')).toBeOnTheScreen();
    expect(screen.getByLabelText('45 seconds remaining')).toBeOnTheScreen();
  });

  it('uses a permanently edited Classic override', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await repository.save({
      ...CLASSIC_CONFIGURATION,
      name: 'Renamed Classic',
      workSeconds: 30,
    });

    await render(<SelectedTimerExperience repository={repository} />);

    expect(await screen.findByText('Renamed Classic')).toBeOnTheScreen();
    expect(screen.getByLabelText('10 seconds remaining')).toBeOnTheScreen();
  });
});
