import { randomUUID } from 'expo-crypto';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';

import { TimerMachine, TimerMachineState } from '@/domain/timer/engine';
import { TabataConfiguration } from '@/domain/timer/model';
import {
  ActiveSessionRepository,
  RecoverableTimerSession,
} from '@/services/persistence/active-session-repository';

import { reconcileRecoveredSession } from './reconcile-recovered-session';
import { TimerScreen } from './timer-screen';
import { CLASSIC_CONFIGURATION } from './timer-screen.constants';

type ControllerState = {
  session: RecoverableTimerSession | null;
  nowMs: number;
};

type TimerExperienceProps = {
  refreshIntervalMs?: number;
  idleContent?: ReactNode;
  configuration?: Readonly<TabataConfiguration>;
  recoveryRepository?: ActiveSessionRepository;
  initialSession?: RecoverableTimerSession | null;
  initialNowMs?: number;
  createSessionId?: () => string;
};

export function TimerExperience({
  refreshIntervalMs = 250,
  idleContent,
  configuration = CLASSIC_CONFIGURATION,
  recoveryRepository,
  initialSession = null,
  initialNowMs = 0,
  createSessionId = randomUUID,
}: TimerExperienceProps) {
  const [controller, setController] = useState<ControllerState>({
    session: initialSession,
    nowMs: initialNowMs,
  });
  const controllerRef = useRef(controller);
  const machine = controller.session?.machine ?? null;
  const status = machine?.state.status ?? 'idle';

  useEffect(() => {
    controllerRef.current = controller;
  }, [controller]);

  const save = useCallback(
    (session: RecoverableTimerSession) => {
      if (
        session.machine.state.status === 'running' ||
        session.machine.state.status === 'paused'
      ) {
        void recoveryRepository?.save(session).catch(() => undefined);
      } else {
        void recoveryRepository?.clear().catch(() => undefined);
      }
    },
    [recoveryRepository],
  );

  useEffect(() => {
    if (status !== 'running') return;

    const interval = setInterval(() => {
      const nowMs = Date.now();
      setController((current) => {
        if (!current.session) return current;
        const update = TimerMachine.tick(current.session.machine, nowMs);
        const next = {
          session: { ...current.session, machine: update.machine },
          nowMs,
        };
        if (update.machine !== current.session.machine) save(next.session);
        return next;
      });
    }, refreshIntervalMs);

    return () => clearInterval(interval);
  }, [refreshIntervalMs, save, status]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const current = controllerRef.current;
      if (!current.session) return;

      if (nextState !== 'active') {
        save(current.session);
        return;
      }

      const nowMs = Date.now();
      const recovered = reconcileRecoveredSession(current.session, nowMs);
      const next = { session: recovered.session, nowMs };
      controllerRef.current = next;
      setController(next);
      save(recovered.session);
    });
    return () => subscription.remove();
  }, [save]);

  const updateMachine = (
    update: (machine: TimerMachineState, nowMs: number) => TimerMachineState,
  ) => {
    const nowMs = Date.now();
    setController((current) => {
      if (!current.session) return current;
      const next = {
        session: {
          ...current.session,
          machine: update(current.session.machine, nowMs),
        },
        nowMs,
      };
      save(next.session);
      return next;
    });
  };

  const start = () => {
    const nowMs = Date.now();
    const session = {
      id: createSessionId(),
      startedAt: new Date(nowMs).toISOString(),
      machine: TimerMachine.start({ ...configuration }, nowMs).machine,
    };
    save(session);
    setController({ session, nowMs });
  };

  const clear = () => {
    void recoveryRepository?.clear().catch(() => undefined);
    setController({ session: null, nowMs: Date.now() });
  };

  const reset = () => {
    Alert.alert(
      'Reset workout?',
      'Your current progress will be cleared and the timer will return to ready.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: clear },
      ],
    );
  };

  const abandon = () => {
    Alert.alert(
      'End workout?',
      'This workout will end before all planned rounds are complete.',
      [
        { text: 'Keep going', style: 'cancel' },
        { text: 'End workout', style: 'destructive', onPress: clear },
      ],
    );
  };

  return (
    <TimerScreen
      configuration={machine?.configuration ?? configuration}
      state={machine?.state ?? { status: 'idle' }}
      nowMs={controller.nowMs}
      onStart={start}
      onPause={() =>
        updateMachine(
          (current, nowMs) => TimerMachine.pause(current, nowMs).machine,
        )
      }
      onResume={() =>
        updateMachine(
          (current, nowMs) => TimerMachine.resume(current, nowMs).machine,
        )
      }
      onSkip={() =>
        updateMachine(
          (current, nowMs) => TimerMachine.skip(current, nowMs).machine,
        )
      }
      onReset={reset}
      onAbandon={abandon}
      onDone={clear}
      idleContent={idleContent}
    />
  );
}
