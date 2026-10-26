import { fireEvent, render, screen } from '@testing-library/react-native';

import {
  createPresetRepository,
  StorageAdapter,
} from '@/services/persistence/preset-repository';

import { NewPresetEditor } from './new-preset-editor';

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
