import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { TimerExperience } from './timer-experience';
import { CLASSIC_CONFIGURATION } from './timer-screen.constants';

describe('<TimerExperience />', () => {
  let alertSpy: jest.SpiedFunction<typeof Alert.alert>;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(1_000_000);
    alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    alertSpy.mockRestore();
    jest.useRealTimers();
  });

  async function confirmAlert(buttonText: string) {
    const buttons = alertSpy.mock.calls.at(-1)?.[2];
    const button = buttons?.find(({ text }) => text === buttonText);
    if (!button?.onPress) throw new Error(`Missing ${buttonText} alert action`);
    await act(() => button.onPress?.());
  }

  it('starts, pauses, resumes, and skips the Classic workout', async () => {
    await render(<TimerExperience />);

    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );
    expect(screen.getByText('Prepare')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Skip phase' }));
    expect(screen.getByText('Work')).toBeOnTheScreen();

    await act(() => jest.advanceTimersByTime(2_500));
    await fireEvent.press(
      screen.getByRole('button', { name: 'Pause workout' }),
    );
    expect(screen.getByText('Paused')).toBeOnTheScreen();
    expect(screen.getByLabelText('18 seconds remaining')).toBeOnTheScreen();

    await act(() => jest.advanceTimersByTime(5_000));
    expect(screen.getByLabelText('18 seconds remaining')).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Resume workout' }),
    );
    expect(screen.getByText('Work')).toBeOnTheScreen();
  });

  it('reconciles from the absolute deadline after a delayed refresh', async () => {
    await render(<TimerExperience refreshIntervalMs={60_000} />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );

    await act(() => jest.advanceTimersByTime(60_000));

    expect(screen.getByText('Rest')).toBeOnTheScreen();
    expect(screen.getByText('Round 2 of 8')).toBeOnTheScreen();
    expect(screen.getByLabelText('10 seconds remaining')).toBeOnTheScreen();
  });

  it('can complete the entire Classic workout from a single late refresh', async () => {
    await render(<TimerExperience refreshIntervalMs={240_000} />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );

    await act(() => jest.advanceTimersByTime(240_000));

    expect(screen.getByText('Workout complete')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByText('Ready')).toBeOnTheScreen();
  });

  it('confirms reset and uses the domain reset transition', async () => {
    await render(<TimerExperience />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Skip phase' }));

    await fireEvent.press(
      screen.getByRole('button', { name: 'Reset workout' }),
    );
    expect(alertSpy).toHaveBeenCalledWith(
      'Reset workout?',
      expect.any(String),
      expect.any(Array),
    );
    expect(screen.getByText('Work')).toBeOnTheScreen();

    await confirmAlert('Reset');
    expect(screen.getByText('Ready')).toBeOnTheScreen();
  });

  it('confirms abandonment through a distinct exit action', async () => {
    await render(<TimerExperience />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );

    await fireEvent.press(screen.getByRole('button', { name: 'End workout' }));
    expect(alertSpy).toHaveBeenCalledWith(
      'End workout?',
      expect.any(String),
      expect.any(Array),
    );

    await confirmAlert('End workout');
    expect(screen.getByText('Ready')).toBeOnTheScreen();
  });

  it('captures an immutable configuration snapshot when starting', async () => {
    const selected = {
      ...CLASSIC_CONFIGURATION,
      name: 'Selected sprints',
      preparationSeconds: 0,
      workSeconds: 45,
    };
    const view = await render(<TimerExperience configuration={selected} />);

    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );
    expect(screen.getByText('Selected sprints')).toBeOnTheScreen();
    expect(screen.getByLabelText('45 seconds remaining')).toBeOnTheScreen();

    await view.rerender(
      <TimerExperience
        configuration={{ ...selected, name: 'Edited later', workSeconds: 99 }}
      />,
    );
    expect(screen.getByText('Selected sprints')).toBeOnTheScreen();
    expect(screen.getByLabelText('45 seconds remaining')).toBeOnTheScreen();
    expect(screen.queryByText('Edited later')).not.toBeOnTheScreen();
  });
});
