import { fireEvent, render, screen } from '@testing-library/react-native';

import { CLASSIC_CONFIGURATION } from '@/domain/timer/validation';

import { ConfigurationEditor } from './configuration-editor';

describe('<ConfigurationEditor />', () => {
  it('shows every configuration field with Classic defaults', async () => {
    await render(
      <ConfigurationEditor
        initialConfiguration={CLASSIC_CONFIGURATION}
        onSubmit={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('Workout name')).toHaveDisplayValue(
      'Classic Tabata',
    );
    expect(screen.getByLabelText('Preparation seconds')).toHaveDisplayValue(
      '10',
    );
    expect(screen.getByLabelText('Work seconds')).toHaveDisplayValue('20');
    expect(screen.getByLabelText('Rest seconds')).toHaveDisplayValue('10');
    expect(screen.getByLabelText('Rounds per set')).toHaveDisplayValue('8');
    expect(screen.getByLabelText('Number of sets')).toHaveDisplayValue('1');
    expect(
      screen.getByLabelText('Rest between sets seconds'),
    ).toHaveDisplayValue('0');
    expect(screen.getByRole('switch', { name: 'Sound cues' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Haptic cues' })).toBeChecked();
  });

  it('submits a new configuration without mutating the input', async () => {
    const initial = { ...CLASSIC_CONFIGURATION };
    const onSubmit = jest.fn();
    await render(
      <ConfigurationEditor
        initialConfiguration={initial}
        onSubmit={onSubmit}
      />,
    );

    await fireEvent.changeText(
      screen.getByLabelText('Workout name'),
      'Long rounds',
    );
    await fireEvent.changeText(screen.getByLabelText('Work seconds'), '45');
    await fireEvent(
      screen.getByRole('switch', { name: 'Sound cues' }),
      'valueChange',
      false,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Use configuration' }),
    );

    expect(onSubmit).toHaveBeenCalledWith({
      ...CLASSIC_CONFIGURATION,
      name: 'Long rounds',
      workSeconds: 45,
      soundEnabled: false,
    });
    expect(initial).toEqual(CLASSIC_CONFIGURATION);
  });

  it('blocks submission and reports field-level domain errors', async () => {
    const onSubmit = jest.fn();
    await render(
      <ConfigurationEditor
        initialConfiguration={CLASSIC_CONFIGURATION}
        onSubmit={onSubmit}
      />,
    );

    await fireEvent.changeText(screen.getByLabelText('Workout name'), '');
    await fireEvent.changeText(
      screen.getByLabelText('Preparation seconds'),
      '301',
    );
    await fireEvent.changeText(screen.getByLabelText('Work seconds'), '0');
    await fireEvent.changeText(screen.getByLabelText('Rounds per set'), '1.5');
    await fireEvent.changeText(screen.getByLabelText('Number of sets'), '');
    await fireEvent.press(
      screen.getByRole('button', { name: 'Use configuration' }),
    );

    expect(screen.getByText('Name is required')).toBeOnTheScreen();
    expect(
      screen.getByText('Preparation must be between 0 and 300 seconds'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('Work must be between 1 and 3600 seconds'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Rounds must be a whole number')).toBeOnTheScreen();
    expect(screen.getByText('Sets must be a whole number')).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('updates sound and haptic settings independently', async () => {
    const onSubmit = jest.fn();
    await render(
      <ConfigurationEditor
        initialConfiguration={CLASSIC_CONFIGURATION}
        onSubmit={onSubmit}
      />,
    );

    await fireEvent(
      screen.getByRole('switch', { name: 'Haptic cues' }),
      'valueChange',
      false,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Use configuration' }),
    );

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ soundEnabled: true, hapticsEnabled: false }),
    );
  });
});
