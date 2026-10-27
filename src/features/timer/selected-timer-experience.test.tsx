import { fireEvent, render, screen } from '@testing-library/react-native';

import { TimerMachine } from '@/domain/timer/engine';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import { createActiveSessionRepository } from '@/services/persistence/active-session-repository';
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

  async removeItem(key: string) {
    this.values.delete(key);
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

    expect(screen.getByText('WORK')).toBeOnTheScreen();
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

  it('reconciles and restores an active session before rendering', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(1_015_000);
    const storage = new MemoryStorage();
    const repository = createPresetRepository(storage);
    const recoveryRepository = createActiveSessionRepository(storage);
    await recoveryRepository.save({
      id: '018f70e5-2de9-7b35-8b34-5f773e4bc61a',
      startedAt: new Date(1_000_000).toISOString(),
      machine: TimerMachine.start(CLASSIC_CONFIGURATION, 1_000_000).machine,
    });

    await render(
      <SelectedTimerExperience
        repository={repository}
        recoveryRepository={recoveryRepository}
      />,
    );

    expect(await screen.findByText('WORK')).toBeOnTheScreen();
    expect(screen.getByLabelText('15 seconds remaining')).toBeOnTheScreen();
    jest.useRealTimers();
  });
});
