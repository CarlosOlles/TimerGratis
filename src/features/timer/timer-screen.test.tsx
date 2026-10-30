import { fireEvent, render, screen } from '@testing-library/react-native';

import { TimerScreen } from './timer-screen';
import { LocalizationContext } from '@/localization/localization-context';
import { translate } from '@/localization/catalogs';
import { CLASSIC_CONFIGURATION } from './timer-screen.constants';
import { colors } from '@/design/tokens';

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
    [{ kind: 'preparation' } as const, 'PREPARE', 'Round 1 of 8', 'Set 1 of 1'],
    [
      { kind: 'work', round: 3, set: 1 } as const,
      'WORK',
      'Round 3 of 8',
      'Set 1 of 1',
    ],
    [
      { kind: 'rest', round: 3, set: 1 } as const,
      'REST',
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

  it.each([
    [{ kind: 'work', round: 1, set: 1 } as const, '#2f9e62'],
    [{ kind: 'rest', round: 1, set: 1 } as const, '#b83b3b'],
    [{ kind: 'betweenSets', completedSet: 1 } as const, '#b83b3b'],
  ])('colors the full active screen for the %s phase', async (phase, color) => {
    const configuration = { ...CLASSIC_CONFIGURATION, setCount: 2 };
    await render(
      <TimerScreen
        configuration={configuration}
        state={{ status: 'running', phase, phaseEndsAtMs: 10_000 }}
        nowMs={4_000}
      />,
    );

    expect(screen.getByTestId('timer-screen')).toHaveStyle({
      backgroundColor: color,
    });
  });

  it.each([
    [{ kind: 'preparation' } as const, colors.preparation],
    [{ kind: 'work', round: 1, set: 1 } as const, colors.work],
    [{ kind: 'rest', round: 1, set: 1 } as const, colors.rest],
    [{ kind: 'betweenSets', completedSet: 1 } as const, colors.rest],
  ])(
    'keeps %s orange throughout 3, 2, and 1 seconds',
    async (phase, normalColor) => {
      const { rerender } = await render(
        <TimerScreen
          configuration={CLASSIC_CONFIGURATION}
          state={{ status: 'running', phase, phaseEndsAtMs: 10_000 }}
          nowMs={6_000}
        />,
      );
      expect(screen.getByTestId('timer-screen')).toHaveStyle({
        backgroundColor: normalColor,
      });

      for (const nowMs of [7_000, 7_500, 8_000, 8_500, 9_000, 9_500]) {
        await rerender(
          <TimerScreen
            configuration={CLASSIC_CONFIGURATION}
            state={{ status: 'running', phase, phaseEndsAtMs: 10_000 }}
            nowMs={nowMs}
          />,
        );
        expect(screen.getByTestId('timer-screen')).toHaveStyle({
          backgroundColor: colors.countdownOrange,
        });
        expect(
          screen.getByLabelText(
            `${Math.ceil((10_000 - nowMs) / 1000)} seconds remaining`,
          ),
        ).toBeOnTheScreen();
      }
    },
  );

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

    expect(screen.getByText('REST')).toBeOnTheScreen();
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
    expect(screen.getByText('WORK')).toBeOnTheScreen();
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
        selectMotivationMessage={() => 'yihaa'}
      />,
    );

    expect(screen.getByText('Workout complete')).toBeOnTheScreen();
    expect(screen.getByLabelText('0 seconds remaining')).toHaveTextContent(
      '00:00',
    );
    expect(screen.getByText('8 rounds finished')).toBeOnTheScreen();
    expect(screen.getByText('yihaa')).toBeOnTheScreen();
  });

  it('shows one stable Spanish completion message without changing Done behavior', async () => {
    const onDone = jest.fn();
    const selectMessage = jest.fn(() => 'terminado');
    const view = await render(
      <LocalizationContext.Provider
        value={{
          locale: 'es',
          setLocale: jest.fn(),
          t: (key, values) => translate('es', key, values),
        }}
      >
        <TimerScreen
          configuration={CLASSIC_CONFIGURATION}
          state={{ status: 'completed', completedAtMs: 100_000 }}
          nowMs={100_000}
          onDone={onDone}
          selectMotivationMessage={selectMessage}
        />
      </LocalizationContext.Provider>,
    );
    expect(screen.getByText('Entrenamiento completado')).toBeOnTheScreen();
    expect(screen.getByText('terminado')).toBeOnTheScreen();
    view.rerender(
      <LocalizationContext.Provider
        value={{
          locale: 'es',
          setLocale: jest.fn(),
          t: (key, values) => translate('es', key, values),
        }}
      >
        <TimerScreen
          configuration={CLASSIC_CONFIGURATION}
          state={{ status: 'completed', completedAtMs: 100_000 }}
          nowMs={101_000}
          onDone={onDone}
          selectMotivationMessage={selectMessage}
        />
      </LocalizationContext.Provider>,
    );
    expect(screen.getAllByText('terminado')).toHaveLength(1);
    expect(selectMessage).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Hecho' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
