import { fireEvent, render, screen } from '@testing-library/react-native';

import { TimerScreen } from './timer-screen';
import { CLASSIC_CONFIGURATION } from './timer-screen.constants';

describe('<TimerScreen /> presentation', () => {
  it('presents the idle Classic workout', async () => {
    await render(
      <TimerScreen
        configuration={CLASSIC_CONFIGURATION}
        state={{ status: 'idle' }}
        nowMs={0}
      />,
    );

    expect(
      screen.getByRole('header', { name: 'Classic Tabata' }),
    ).toBeOnTheScreen();
    expect(screen.getByText('Ready')).toBeOnTheScreen();
    expect(screen.getByLabelText('10 seconds remaining')).toHaveTextContent(
      '00:10',
    );
    expect(screen.getByText('Round 1 of 8')).toBeOnTheScreen();
    expect(screen.getByText('Set 1 of 1')).toBeOnTheScreen();
  });

  it('offers the control appropriate to each interactive state', async () => {
    const onStart = jest.fn();
    const onPause = jest.fn();
    const onResume = jest.fn();
    const onSkip = jest.fn();
    const onReset = jest.fn();
    const onAbandon = jest.fn();
    const onDone = jest.fn();
    const { rerender } = await render(
      <TimerScreen
        configuration={CLASSIC_CONFIGURATION}
        state={{ status: 'idle' }}
        nowMs={0}
        onStart={onStart}
        onPause={onPause}
        onResume={onResume}
        onSkip={onSkip}
        onReset={onReset}
        onAbandon={onAbandon}
        onDone={onDone}
      />,
    );

    await fireEvent.press(
      screen.getByRole('button', { name: 'Start workout' }),
    );
    expect(onStart).toHaveBeenCalledTimes(1);

    await rerender(
      <TimerScreen
        configuration={CLASSIC_CONFIGURATION}
        state={{
          status: 'running',
          phase: { kind: 'work', round: 1, set: 1 },
          phaseEndsAtMs: 20_000,
        }}
        nowMs={0}
        onPause={onPause}
        onSkip={onSkip}
        onReset={onReset}
        onAbandon={onAbandon}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Pause workout' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Skip phase' }));
    await fireEvent.press(
      screen.getByRole('button', { name: 'Reset workout' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'End workout' }));
    expect(onPause).toHaveBeenCalledTimes(1);
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(onAbandon).toHaveBeenCalledTimes(1);

    await rerender(
      <TimerScreen
        configuration={CLASSIC_CONFIGURATION}
        state={{
          status: 'paused',
          phase: { kind: 'work', round: 1, set: 1 },
          remainingMs: 12_000,
        }}
        nowMs={8_000}
        onResume={onResume}
        onSkip={onSkip}
        onReset={onReset}
        onAbandon={onAbandon}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Resume workout' }),
    );
    expect(onResume).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: 'Skip phase' }),
    ).toBeOnTheScreen();

    await rerender(
      <TimerScreen
        configuration={CLASSIC_CONFIGURATION}
        state={{ status: 'completed', completedAtMs: 20_000 }}
        nowMs={20_000}
        onDone={onDone}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it.each([
    [{ kind: 'preparation' } as const, 'Prepare', 'Round 1 of 8', 'Set 1 of 1'],
    [
      { kind: 'work', round: 3, set: 1 } as const,
      'Work',
      'Round 3 of 8',
      'Set 1 of 1',
    ],
    [
      { kind: 'rest', round: 3, set: 1 } as const,
      'Rest',
      'Round 3 of 8',
      'Set 1 of 1',
    ],
  ])('presents the active %s phase', async (phase, label, round, set) => {
    await render(
      <TimerScreen
        configuration={CLASSIC_CONFIGURATION}
        state={{ status: 'running', phase, phaseEndsAtMs: 5_000 }}
        nowMs={2_000}
      />,
    );

    expect(screen.getByText(label)).toBeOnTheScreen();
    expect(screen.getByText(round)).toBeOnTheScreen();
    expect(screen.getByText(set)).toBeOnTheScreen();
    expect(screen.getByLabelText('3 seconds remaining')).toHaveTextContent(
      '00:03',
    );
  });

  it('presents between-set rest without relying on color', async () => {
    const configuration = { ...CLASSIC_CONFIGURATION, setCount: 2 };
    await render(
      <TimerScreen
        configuration={configuration}
        state={{
          status: 'running',
          phase: { kind: 'betweenSets', completedSet: 1 },
          phaseEndsAtMs: 10_000,
        }}
        nowMs={4_000}
      />,
    );

    expect(screen.getByText('Between sets')).toBeOnTheScreen();
    expect(screen.getByText('Next: Round 1 of 8')).toBeOnTheScreen();
    expect(screen.getByText('Next: Set 2 of 2')).toBeOnTheScreen();
  });

  it('labels a paused phase explicitly', async () => {
    await render(
      <TimerScreen
        configuration={CLASSIC_CONFIGURATION}
        state={{
          status: 'paused',
          phase: { kind: 'work', round: 2, set: 1 },
          remainingMs: 12_400,
        }}
        nowMs={99_000}
      />,
    );

    expect(screen.getByText('Paused')).toBeOnTheScreen();
    expect(screen.getByText('Work')).toBeOnTheScreen();
    expect(screen.getByLabelText('13 seconds remaining')).toHaveTextContent(
      '00:13',
    );
  });

  it('presents a completed workout as terminal', async () => {
    await render(
      <TimerScreen
        configuration={CLASSIC_CONFIGURATION}
        state={{ status: 'completed', completedAtMs: 100_000 }}
        nowMs={100_000}
      />,
    );

    expect(screen.getByText('Workout complete')).toBeOnTheScreen();
    expect(screen.getByLabelText('0 seconds remaining')).toHaveTextContent(
      '00:00',
    );
    expect(screen.getByText('8 rounds finished')).toBeOnTheScreen();
  });
});
