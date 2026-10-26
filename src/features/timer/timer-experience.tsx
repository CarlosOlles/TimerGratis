import { randomUUID } from 'expo-crypto';
import {
  Fragment,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Alert, AppState } from 'react-native';

import { TimerMachine, TimerUpdate } from '@/domain/timer/engine';
import { TabataConfiguration } from '@/domain/timer/model';
import {
  ActiveSessionRepository,
  RecoverableTimerSession,
} from '@/services/persistence/active-session-repository';
import {
  dispatchTimerEvents,
  TimerCueServices,
} from '@/services/cues/cue-dispatcher';

import { reconcileRecoveredSession } from './reconcile-recovered-session';
import { ActiveWorkoutKeepAwake } from './active-workout-keep-awake';
import { TimerScreen } from './timer-screen';
import { CLASSIC_CONFIGURATION } from './timer-screen.constants';

type ControllerState = {
  session: RecoverableTimerSession | null;
  nowMs: number;
};

const EMPTY_CUE_SERVICES: TimerCueServices = {};

type TimerExperienceProps = {
  refreshIntervalMs?: number;
  idleContent?: ReactNode;
  configuration?: Readonly<TabataConfiguration>;
  recoveryRepository?: ActiveSessionRepository;
  initialSession?: RecoverableTimerSession | null;
  initialNowMs?: number;
  createSessionId?: () => string;
  cueServices?: TimerCueServices;
};

export function TimerExperience({
  refreshIntervalMs = 250,
  idleContent,
  configuration = CLASSIC_CONFIGURATION,
  recoveryRepository,
  initialSession = null,
  initialNowMs = 0,
  createSessionId = randomUUID,
  cueServices,
}: TimerExperienceProps) {
  const activeCueServices = cueServices ?? EMPTY_CUE_SERVICES;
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
        void dispatchTimerEvents(
          update.events,
          update.machine.configuration,
          activeCueServices,
        );
        const next = {
          session: { ...current.session, machine: update.machine },
          nowMs,
        };
        if (update.machine !== current.session.machine) save(next.session);
        return next;
      });
    }, refreshIntervalMs);

    return () => clearInterval(interval);
  }, [activeCueServices, refreshIntervalMs, save, status]);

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
      void dispatchTimerEvents(
        recovered.events,
        recovered.session.machine.configuration,
        activeCueServices,
      );
      const next = { session: recovered.session, nowMs };
      controllerRef.current = next;
      setController(next);
      save(recovered.session);
    });
    return () => subscription?.remove();
  }, [activeCueServices, save]);

  const updateMachine = (
    transition: (
      machine: RecoverableTimerSession['machine'],
      nowMs: number,
    ) => TimerUpdate,
  ) => {
    const nowMs = Date.now();
    setController((current) => {
      if (!current.session) return current;
      const update = transition(current.session.machine, nowMs);
      void dispatchTimerEvents(
        update.events,
        update.machine.configuration,
        activeCueServices,
      );
      const next = {
        session: {
          ...current.session,
          machine: update.machine,
        },
        nowMs,
      };
      save(next.session);
      return next;
    });
  };

  const start = () => {
    const nowMs = Date.now();
    const update = TimerMachine.start({ ...configuration }, nowMs);
    const session = {
      id: createSessionId(),
      startedAt: new Date(nowMs).toISOString(),
      machine: update.machine,
    };
    void dispatchTimerEvents(
      update.events,
      update.machine.configuration,
      activeCueServices,
    );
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
    <Fragment>
      {(status === 'running' || status === 'paused') && (
        <ActiveWorkoutKeepAwake />
      )}
      <TimerScreen
        configuration={machine?.configuration ?? configuration}
        state={machine?.state ?? { status: 'idle' }}
        nowMs={controller.nowMs}
        onStart={start}
        onPause={() =>
          updateMachine((current, nowMs) => TimerMachine.pause(current, nowMs))
        }
        onResume={() =>
          updateMachine((current, nowMs) => TimerMachine.resume(current, nowMs))
        }
        onSkip={() =>
          updateMachine((current, nowMs) => TimerMachine.skip(current, nowMs))
        }
        onReset={reset}
        onAbandon={abandon}
        onDone={clear}
        idleContent={idleContent}
      />
    </Fragment>
  );
}
