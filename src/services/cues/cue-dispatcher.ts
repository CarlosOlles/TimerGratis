import { TabataConfiguration, TimerEvent } from '@/domain/timer/model';

export type TimerCueService = {
  deliver(event: TimerEvent): Promise<void>;
};

export type TimerCueServices = {
  sound?: TimerCueService;
  haptics?: TimerCueService;
};

function currentEvents(events: readonly TimerEvent[]): TimerEvent[] {
  const lastPhaseIndex = events.findLastIndex(
    (event) => event.type === 'phaseStarted',
  );
  return events.filter(
    (event, index) => event.type !== 'phaseStarted' || index === lastPhaseIndex,
  );
}

export async function dispatchTimerEvents(
  events: readonly TimerEvent[],
  configuration: Readonly<TabataConfiguration>,
  services: TimerCueServices,
): Promise<void> {
  const enabled = [
    configuration.soundEnabled ? services.sound : undefined,
    configuration.hapticsEnabled ? services.haptics : undefined,
  ].filter((service): service is TimerCueService => service !== undefined);

  for (const event of currentEvents(events)) {
    await Promise.allSettled(enabled.map((service) => service.deliver(event)));
  }
}
