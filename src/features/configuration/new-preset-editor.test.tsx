import { fireEvent, render, screen } from '@testing-library/react-native';

import {
  createPresetRepository,
  StorageAdapter,
} from '@/services/persistence/preset-repository';

import { NewPresetEditor } from './new-preset-editor';
import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';
import { TimerMachine } from '@/domain/timer/engine';
import { LocalizationContext } from '@/localization/localization-context';
import { translate } from '@/localization/catalogs';

class MemoryStorage implements StorageAdapter {
  private values = new Map<string, string>();

  async getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  async setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

describe('<NewPresetEditor />', () => {
  const userId = '018f70e5-2de9-7b35-8b34-5f773e4bc61a';

  it.each(['builtin', 'override', 'user'] as const)(
    'loads and updates the selected %s without changing identity',
    async (kind) => {
      const repository = createPresetRepository(new MemoryStorage());
      const configuration =
        kind === 'builtin'
          ? CLASSIC_CONFIGURATION
          : {
              ...CLASSIC_CONFIGURATION,
              id: kind === 'user' ? userId : CLASSIC_CONFIGURATION.id,
              name: 'My training',
              preparationSeconds: 7,
              workSeconds: 45,
              restSeconds: 9,
              roundsPerSet: 4,
              setCount: 3,
              restBetweenSetsSeconds: 12,
            };
      if (kind !== 'builtin') await repository.save(configuration);
      await repository.setLastSelectedId(configuration.id);
      const active = TimerMachine.start(configuration, 1_000).machine;
      const onSaved = jest.fn();
      const generateId = jest.fn(() => userId);
      await render(
        <NewPresetEditor
          repository={repository}
          generateId={generateId}
          mode="selected"
          onSaved={onSaved}
        />,
      );
      expect(await screen.findByLabelText('Workout name')).toHaveDisplayValue(
        configuration.name,
      );
      for (const [label, value] of [
        ['Preparation seconds', configuration.preparationSeconds],
        ['Work seconds', configuration.workSeconds],
        ['Rest seconds', configuration.restSeconds],
        ['Rounds per set', configuration.roundsPerSet],
        ['Number of sets', configuration.setCount],
        ['Rest between sets seconds', configuration.restBetweenSetsSeconds],
      ] as const)
        expect(screen.getByLabelText(label)).toHaveDisplayValue(String(value));
      await fireEvent.changeText(screen.getByLabelText('Work seconds'), '60');
      await fireEvent.press(
        screen.getByRole('button', { name: 'Save preset' }),
      );
      await expect(repository.getSelected()).resolves.toEqual({
        ...configuration,
        workSeconds: 60,
      });
      expect(active.configuration.workSeconds).toBe(configuration.workSeconds);
      expect(generateId).not.toHaveBeenCalled();
      expect(onSaved).toHaveBeenCalledTimes(1);
    },
  );

  it('cancels a draft without modifying the preset or selection', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await repository.save({ ...CLASSIC_CONFIGURATION, id: userId });
    await repository.setLastSelectedId(userId);
    const before = await repository.getSelected();
    const onCancel = jest.fn();
    await render(
      <NewPresetEditor
        repository={repository}
        generateId={() => userId}
        mode="selected"
        onSaved={jest.fn()}
        onCancel={onCancel}
      />,
    );
    await fireEvent.changeText(
      await screen.findByLabelText('Workout name'),
      'Unsaved name',
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Cancel editing' }),
    );
    expect(onCancel).toHaveBeenCalledTimes(1);
    await expect(repository.getSelected()).resolves.toEqual(before);
    await expect(repository.getLastSelectedId()).resolves.toBe(userId);
  });

  it.each(['en', 'es'] as const)(
    'offers localized recovery for a missing selection in %s',
    async (locale) => {
      const storage = new MemoryStorage();
      const repository = createPresetRepository(storage);
      const t = (key: Parameters<typeof translate>[1]) =>
        translate(locale, key);
      jest
        .spyOn(repository, 'getSelected')
        .mockRejectedValueOnce(new Error('Missing preset'));
      await render(
        <LocalizationContext.Provider
          value={{ locale, t, setLocale: async () => undefined }}
        >
          <NewPresetEditor
            repository={repository}
            generateId={() => userId}
            mode="selected"
            onSaved={jest.fn()}
          />
        </LocalizationContext.Provider>,
      );
      expect(
        await screen.findByText(t('unableLoadSelection')),
      ).toBeOnTheScreen();
      await fireEvent.press(
        screen.getByRole('button', { name: t('tryAgain') }),
      );
      expect(await screen.findByLabelText(t('workoutName'))).toHaveDisplayValue(
        CLASSIC_CONFIGURATION.name,
      );
    },
  );

  it('does not recreate a selected preset deleted while its form is open', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    await repository.save({ ...CLASSIC_CONFIGURATION, id: userId });
    await repository.setLastSelectedId(userId);
    const onSaved = jest.fn();
    await render(
      <NewPresetEditor
        repository={repository}
        generateId={() => userId}
        mode="selected"
        onSaved={onSaved}
      />,
    );
    await screen.findByLabelText('Workout name');
    await repository.remove(userId);
    await fireEvent.press(screen.getByRole('button', { name: 'Save preset' }));
    expect(await screen.findByText('Unable to save preset')).toBeOnTheScreen();
    expect(onSaved).not.toHaveBeenCalled();
    await expect(repository.list()).resolves.toEqual([]);
  });

  it('saves and selects a new named preset', async () => {
    const repository = createPresetRepository(new MemoryStorage());
    const onSaved = jest.fn();
    const id = '018f70e5-2de9-7b35-8b34-5f773e4bc61a';
    await render(
      <NewPresetEditor
        repository={repository}
        generateId={() => id}
        onSaved={onSaved}
      />,
    );

    await fireEvent.changeText(
      await screen.findByLabelText('Workout name'),
      'Gym intervals',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Save preset' }));

    await expect(repository.list()).resolves.toEqual([
      expect.objectContaining({ id, name: 'Gym intervals' }),
    ]);
    await expect(repository.getLastSelectedId()).resolves.toBe(id);
    expect(onSaved).toHaveBeenCalledTimes(1);
  });
});
