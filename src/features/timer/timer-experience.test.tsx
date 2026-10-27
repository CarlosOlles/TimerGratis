import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { Alert, AppState, AppStateStatus } from 'react-native';

import { ActiveSessionRepository } from '@/services/persistence/active-session-repository';
import { TimerCueService } from '@/services/cues/cue-dispatcher';

import { TimerExperience } from './timer-experience';
import { CLASSIC_CONFIGURATION } from './timer-screen.constants';

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));

describe('<TimerExperience />', () => {
  let alertSpy: jest.SpiedFunction<typeof Alert.alert>;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(1_000_000);
    jest.mocked(useKeepAwake).mockClear();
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
    expect(screen.getByText('PREPARE')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Skip phase' }));
    expect(screen.getByText('WORK')).toBeOnTheScreen();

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
    expect(screen.getByText('WORK')).toBeOnTheScreen();
  });

  it('keeps the screen awake only after a workout starts', async () => {
    await render(<TimerExperience />);
    expect(useKeepAwake).not.toHaveBeenCalled();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );

    expect(useKeepAwake).toHaveBeenCalledWith('active-workout');
  });

  it('reconciles from the absolute deadline after a delayed refresh', async () => {
    await render(<TimerExperience refreshIntervalMs={60_000} />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );

    await act(() => jest.advanceTimersByTime(60_000));

    expect(screen.getByText('REST')).toBeOnTheScreen();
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
    expect(screen.getByText('WORK')).toBeOnTheScreen();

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

  it('persists transitions and reconciles immediately on foreground', async () => {
    let onAppStateChange: ((status: AppStateStatus) => void) | undefined;
    const appStateSpy = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_type, listener) => {
        onAppStateChange = listener;
        return { remove: jest.fn() };
      });
    const recoveryRepository = {
      load: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
      clear: jest.fn().mockResolvedValue(undefined),
    } as unknown as ActiveSessionRepository;

    await render(
      <TimerExperience
        recoveryRepository={recoveryRepository}
        createSessionId={() => '018f70e5-2de9-7b35-8b34-5f773e4bc61a'}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );
    expect(recoveryRepository.save).toHaveBeenCalledTimes(1);

    jest.setSystemTime(1_065_000);
    await act(() => onAppStateChange?.('active'));

    expect(screen.getByText('REST')).toBeOnTheScreen();
    expect(screen.getByText('Round 2 of 8')).toBeOnTheScreen();
    expect(recoveryRepository.save).toHaveBeenCalledTimes(2);
    appStateSpy.mockRestore();
  });

  it('dispatches live domain events using the active configuration', async () => {
    const sound: jest.Mocked<TimerCueService> = {
      deliver: jest.fn().mockResolvedValue(undefined),
    };
    const haptics: jest.Mocked<TimerCueService> = {
      deliver: jest.fn().mockResolvedValue(undefined),
    };

    await render(<TimerExperience cueServices={{ sound, haptics }} />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Skip phase' }));

    expect(sound.deliver).toHaveBeenCalledWith({
      type: 'phaseStarted',
      phase: { kind: 'preparation' },
    });
    expect(haptics.deliver).toHaveBeenCalledWith({
      type: 'phaseStarted',
      phase: { kind: 'work', round: 1, set: 1 },
    });
  });
});
