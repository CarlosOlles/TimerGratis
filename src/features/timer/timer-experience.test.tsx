import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { TimerExperience } from './timer-experience';

describe('<TimerExperience />', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(1_000_000);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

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
  });
});
