import { ReactNode, useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { TimerMachine, TimerMachineState } from '@/domain/timer/engine';
import { TabataConfiguration } from '@/domain/timer/model';

import { TimerScreen } from './timer-screen';
import { CLASSIC_CONFIGURATION } from './timer-screen.constants';

type ControllerState = {
  machine: TimerMachineState | null;
  nowMs: number;
};

type TimerExperienceProps = {
  refreshIntervalMs?: number;
  idleContent?: ReactNode;
  configuration?: Readonly<TabataConfiguration>;
};

export function TimerExperience({
  refreshIntervalMs = 250,
  idleContent,
  configuration = CLASSIC_CONFIGURATION,
}: TimerExperienceProps) {
  const [controller, setController] = useState<ControllerState>({
    machine: null,
    nowMs: 0,
  });
  const status = controller.machine?.state.status ?? 'idle';

  useEffect(() => {
    if (status !== 'running') return;

    const interval = setInterval(() => {
      const nowMs = Date.now();
      setController((current) => {
        if (!current.machine) return current;
        return {
          machine: TimerMachine.tick(current.machine, nowMs).machine,
          nowMs,
        };
      });
    }, refreshIntervalMs);

    return () => clearInterval(interval);
  }, [refreshIntervalMs, status]);

  const updateMachine = (
    update: (machine: TimerMachineState, nowMs: number) => TimerMachineState,
  ) => {
    const nowMs = Date.now();
    setController((current) =>
      current.machine
        ? { machine: update(current.machine, nowMs), nowMs }
        : current,
    );
  };

  const start = () => {
    const nowMs = Date.now();
    setController({
      machine: TimerMachine.start({ ...configuration }, nowMs).machine,
      nowMs,
    });
  };

  const reset = () => {
    Alert.alert(
      'Reset workout?',
      'Your current progress will be cleared and the timer will return to ready.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () =>
            setController((current) =>
              current.machine
                ? {
                    machine: TimerMachine.reset(current.machine).machine,
                    nowMs: Date.now(),
                  }
                : current,
            ),
        },
      ],
    );
  };

  const abandon = () => {
    Alert.alert(
      'End workout?',
      'This workout will end before all planned rounds are complete.',
      [
        { text: 'Keep going', style: 'cancel' },
        {
          text: 'End workout',
          style: 'destructive',
          onPress: () => setController({ machine: null, nowMs: Date.now() }),
        },
      ],
    );
  };

  return (
    <TimerScreen
      configuration={controller.machine?.configuration ?? configuration}
      state={controller.machine?.state ?? { status: 'idle' }}
      nowMs={controller.nowMs}
      onStart={start}
      onPause={() =>
        updateMachine(
          (machine, nowMs) => TimerMachine.pause(machine, nowMs).machine,
        )
      }
      onResume={() =>
        updateMachine(
          (machine, nowMs) => TimerMachine.resume(machine, nowMs).machine,
        )
      }
      onSkip={() =>
        updateMachine(
          (machine, nowMs) => TimerMachine.skip(machine, nowMs).machine,
        )
      }
      onReset={reset}
      onAbandon={abandon}
      onDone={() => setController({ machine: null, nowMs: Date.now() })}
      idleContent={idleContent}
    />
  );
}
