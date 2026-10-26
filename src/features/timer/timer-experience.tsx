import { ReactNode, useEffect, useState } from 'react';

import { TimerMachine, TimerMachineState } from '@/domain/timer/engine';

import { TimerScreen } from './timer-screen';
import { CLASSIC_CONFIGURATION } from './timer-screen.constants';

type ControllerState = {
  machine: TimerMachineState | null;
  nowMs: number;
};

type TimerExperienceProps = {
  refreshIntervalMs?: number;
  idleContent?: ReactNode;
};

export function TimerExperience({
  refreshIntervalMs = 250,
  idleContent,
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
      machine: TimerMachine.start({ ...CLASSIC_CONFIGURATION }, nowMs).machine,
      nowMs,
    });
  };

  return (
    <TimerScreen
      configuration={controller.machine?.configuration ?? CLASSIC_CONFIGURATION}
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
      idleContent={idleContent}
    />
  );
}
