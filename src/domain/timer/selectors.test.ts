import { remainingMilliseconds, remainingSeconds } from './selectors';

describe('timer selectors', () => {
  it('derives running time from the absolute deadline', () => {
    const state = {
      status: 'running' as const,
      phase: { kind: 'preparation' as const },
      phaseEndsAtMs: 10_250,
    };

    expect(remainingMilliseconds(state, 7_000)).toBe(3_250);
    expect(remainingSeconds(state, 7_000)).toBe(4);
  });

  it('uses the captured paused time regardless of the current clock', () => {
    const state = {
      status: 'paused' as const,
      phase: { kind: 'work' as const, round: 1, set: 1 },
      remainingMs: 2_001,
    };

    expect(remainingMilliseconds(state, 999_999)).toBe(2_001);
    expect(remainingSeconds(state, 999_999)).toBe(3);
  });

  it('never returns negative time', () => {
    const state = {
      status: 'running' as const,
      phase: { kind: 'preparation' as const },
      phaseEndsAtMs: 1_000,
    };

    expect(remainingMilliseconds(state, 2_000)).toBe(0);
  });
});
