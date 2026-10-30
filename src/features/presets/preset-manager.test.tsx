import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import {
  createPresetRepository,
  StorageAdapter,
} from '@/services/persistence/preset-repository';

import { PresetManager } from './preset-manager';
import { SelectedTimerExperience } from '@/features/timer/selected-timer-experience';

class MemoryStorage implements StorageAdapter {
  private values = new Map<string, string>();

  async getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  async setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

const USER_ID = '018f70e5-2de9-7b35-8b34-5f773e4bc61a';

describe('<PresetManager />', () => {
  let alertSpy: jest.SpiedFunction<typeof Alert.alert>;

  beforeEach(() => {
    alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => alertSpy.mockRestore());

  it('returns home only after selection is durable and Start uses that preset', async () => {
    const storage = new MemoryStorage();
    const repository = createPresetRepository(storage);
    await repository.save({
      ...CLASSIC_CONFIGURATION,
      id: USER_ID,
      name: 'Sprints',
      preparationSeconds: 0,
      workSeconds: 45,
    });
    const original = repository.setLastSelectedId;
    let finish!: () => void;
    const gate = new Promise<void>((resolve) => {
      finish = resolve;
    });
    jest
      .spyOn(repository, 'setLastSelectedId')
      .mockImplementation(async (id) => {
        await gate;
        await original(id);
      });
    const onSelected = jest.fn();
    const view = await render(
      <PresetManager
        repository={repository}
        generateId={() => USER_ID}
        onSelected={onSelected}
      />,
    );
    await fireEvent.press(await screen.findByLabelText('Sprints'));
    expect(onSelected).not.toHaveBeenCalled();
    await act(async () => {
      finish();
      await gate;
    });
    expect(onSelected).toHaveBeenCalledTimes(1);
    await view.unmount();
    await render(
      <SelectedTimerExperience repository={createPresetRepository(storage)} />,
    );
    expect(await screen.findByText('Sprints')).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );
    expect(screen.getByLabelText('45 seconds remaining')).toBeOnTheScreen();
  });

  it('stays on the preset screen with an error when selection fails', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await repository.save({
      ...CLASSIC_CONFIGURATION,
      id: USER_ID,
      name: 'Sprints',
    });
    jest
      .spyOn(repository, 'setLastSelectedId')
      .mockRejectedValue(new Error('Storage full'));
    const onSelected = jest.fn();
    await render(
      <PresetManager
        repository={repository}
        generateId={() => USER_ID}
        onSelected={onSelected}
      />,
    );
    await fireEvent.press(await screen.findByLabelText('Sprints'));
    expect(
      await screen.findByText('Unable to select preset'),
    ).toBeOnTheScreen();
    expect(onSelected).not.toHaveBeenCalled();
    await expect(repository.getLastSelectedId()).resolves.toBeNull();
  });

  it('always presents editable but non-deletable Classic', async () => {
    await render(
      <PresetManager
        repository={createPresetRepository(new MemoryStorage())}
        generateId={() => USER_ID}
      />,
    );

    expect(await screen.findByText('Classic Tabata')).toBeOnTheScreen();
    expect(screen.queryByText('Selected')).not.toBeOnTheScreen();
    expect(screen.getByLabelText('Classic Tabata, selected preset')).toHaveProp(
      'accessibilityState',
      { selected: true },
    );
    expect(
      screen.getByRole('button', { name: 'Edit Classic Tabata' }),
    ).toBeOnTheScreen();
    expect(
      screen.queryByRole('button', { name: 'Delete Classic Tabata' }),
    ).not.toBeOnTheScreen();
  });

  it('permanently edits Classic, including its name', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await render(
      <PresetManager repository={repository} generateId={() => USER_ID} />,
    );
    await screen.findByText('Classic Tabata');

    await fireEvent.press(
      screen.getByRole('button', { name: 'Edit Classic Tabata' }),
    );
    await fireEvent.changeText(
      screen.getByLabelText('Workout name'),
      'My permanent Classic',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Save preset' }));

    expect(await screen.findByText('My permanent Classic')).toBeOnTheScreen();
    await expect(repository.list()).resolves.toEqual([
      { ...CLASSIC_CONFIGURATION, name: 'My permanent Classic' },
    ]);
  });

  it('creates and renames a saved preset', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await render(
      <PresetManager repository={repository} generateId={() => USER_ID} />,
    );
    await screen.findByText('Classic Tabata');

    await fireEvent.press(screen.getByRole('button', { name: 'Add preset' }));
    await fireEvent.changeText(
      screen.getByLabelText('Workout name'),
      'Intervals',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Save preset' }));
    expect(await screen.findByText('Intervals')).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Edit Intervals' }),
    );
    await fireEvent.changeText(
      screen.getByLabelText('Workout name'),
      'Sprints',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Save preset' }));

    expect(await screen.findByText('Sprints')).toBeOnTheScreen();
    expect(screen.queryByText('Intervals')).not.toBeOnTheScreen();
  });

  it('can omit its in-content header when the route supplies the page header', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await render(
      <PresetManager
        repository={repository}
        generateId={() => USER_ID}
        showPageHeader={false}
      />,
    );
    await screen.findByText('Classic Tabata');
    expect(
      screen.queryByRole('header', { name: 'Presets' }),
    ).not.toBeOnTheScreen();
    expect(
      screen.queryByRole('button', { name: 'Add preset' }),
    ).not.toBeOnTheScreen();
  });

  it('lets the native header inset its scrollable content', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await render(
      <PresetManager
        repository={repository}
        generateId={() => USER_ID}
        showPageHeader={false}
      />,
    );

    await screen.findByText('Classic Tabata');
    expect(screen.getByTestId('preset-list')).toHaveProp(
      'contentInsetAdjustmentBehavior',
      'automatic',
    );
  });

  it('selects a preset and restores that selection on remount', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await repository.save({
      ...CLASSIC_CONFIGURATION,
      id: USER_ID,
      name: 'Sprints',
    });
    const first = await render(
      <PresetManager repository={repository} generateId={() => USER_ID} />,
    );
    await screen.findByText('Sprints');

    expect(
      screen.queryByRole('button', { name: 'Select Sprints' }),
    ).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText('Sprints'));
    await expect(repository.getLastSelectedId()).resolves.toBe(USER_ID);

    await first.unmount();
    await render(
      <PresetManager repository={repository} generateId={() => USER_ID} />,
    );
    expect(
      await screen.findByLabelText('Sprints, selected preset'),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Sprints, selected preset')).toHaveStyle({
      backgroundColor: '#243b31',
    });
    expect(screen.getByLabelText('Sprints, selected preset')).toHaveProp(
      'accessibilityState',
      { selected: true },
    );
  });

  it('does not select a preset when its Edit control is pressed', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await repository.save({
      ...CLASSIC_CONFIGURATION,
      id: USER_ID,
      name: 'Sprints',
    });
    await render(
      <PresetManager repository={repository} generateId={() => USER_ID} />,
    );
    await screen.findByText('Sprints');

    await fireEvent.press(screen.getByRole('button', { name: 'Edit Sprints' }));

    await expect(repository.getLastSelectedId()).resolves.toBeNull();
    expect(screen.getByLabelText('Workout name')).toBeOnTheScreen();
  });

  it('confirms deletion of user-created presets', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await repository.save({
      ...CLASSIC_CONFIGURATION,
      id: USER_ID,
      name: 'Sprints',
    });
    await render(
      <PresetManager repository={repository} generateId={() => USER_ID} />,
    );
    await screen.findByText('Sprints');

    await fireEvent.press(
      screen.getByRole('button', { name: 'Delete Sprints' }),
    );
    await expect(repository.getLastSelectedId()).resolves.toBeNull();
    expect(alertSpy).toHaveBeenCalledWith(
      'Delete Sprints?',
      expect.any(String),
      expect.any(Array),
    );
    const deleteAction = alertSpy.mock.calls
      .at(-1)?.[2]
      ?.find(({ text }) => text === 'Delete');
    if (!deleteAction?.onPress) throw new Error('Missing Delete alert action');
    await act(() => deleteAction.onPress?.());

    expect(screen.queryByText('Sprints')).not.toBeOnTheScreen();
    await expect(repository.list()).resolves.toEqual([]);
  });
});
