import { byId, WARMUP } from '../data/exercises';
import { evaluateSession, planSession, restFor } from './program';
import { getState, type AppState, type Profile, type SessionLog } from './store';

/** 진행 중인 운동. 새로고침해도 이어가도록 localStorage에 그대로 저장하므로 형식을 바꾸면 안 됩니다. */
export interface ActiveWorkout {
  template: 'A' | 'B';
  startedAt: number;
  plan: { exerciseId: string; sets: number }[];
  idx: number;
  setIdx: number;
  results: number[][];
  phase: 'warmup' | 'set' | 'rest' | 'done';
  restEndsAt?: number;
  warmup: boolean[];
}

export type UpdateWorkout = (f: (a: ActiveWorkout) => ActiveWorkout) => void;

export function newActive(): ActiveWorkout {
  const s = getState();
  const plan = planSession(s, s.nextTemplate).map((p) => ({ exerciseId: p.exercise.id, sets: p.sets }));
  return {
    template: s.nextTemplate,
    startedAt: Date.now(),
    plan,
    idx: 0,
    setIdx: 0,
    results: plan.map(() => []),
    phase: 'warmup',
    warmup: WARMUP.map(() => false),
  };
}

/** 이 운동을 가장 최근에 했을 때의 세트 기록 */
export function lastResult(exerciseId: string): number[] | undefined {
  const h = getState().history;
  for (let i = h.length - 1; i >= 0; i--) {
    const e = h[i].entries.find((x) => x.exerciseId === exerciseId && x.sets.length > 0);
    if (e) return e.sets;
  }
}

/** 세트 하나를 기록하고 다음 세트로 넘어갑니다. value가 null이면 이 운동의 남은 세트를 건너뜁니다. */
export function advanceWorkout(cur: ActiveWorkout, value: number | null, profile: Profile | null): ActiveWorkout {
  const results = cur.results.map((r) => [...r]);
  if (value !== null) results[cur.idx].push(value);

  const exerciseDone = value === null || cur.setIdx + 1 >= cur.plan[cur.idx].sets;
  const idx = exerciseDone ? cur.idx + 1 : cur.idx;
  const setIdx = exerciseDone ? 0 : cur.setIdx + 1;

  if (idx >= cur.plan.length) return { ...cur, results, phase: 'done' };
  if (value === null) return { ...cur, results, idx, setIdx, phase: 'set' };
  const finishedEx = byId(cur.plan[cur.idx].exerciseId)!;
  return { ...cur, results, idx, setIdx, phase: 'rest', restEndsAt: Date.now() + restFor(finishedEx, profile) * 1000 };
}

export function endRest(a: ActiveWorkout): ActiveWorkout {
  return { ...a, phase: 'set', restEndsAt: undefined };
}

/** 운동 결과를 기록 한 건으로 만들고 단계 변경을 계산합니다. */
export function summarizeWorkout(a: ActiveWorkout, s: AppState, feeling: SessionLog['feeling']): { log: SessionLog; levels: AppState['levels'] } {
  const entries = a.plan
    .map((p, i) => {
      const e = byId(p.exerciseId)!;
      return { exerciseId: e.id, progression: e.progression, level: e.level, kind: e.kind, sets: a.results[i] };
    })
    .filter((e) => e.sets.length > 0);
  // 계획한 세트를 다 한 운동만 단계 평가
  const complete = entries.filter((e) => e.sets.length >= (a.plan.find((p) => p.exerciseId === e.exerciseId)?.sets ?? 99));
  const { levels, changes } = evaluateSession(complete, s.levels, s.profile);
  const log: SessionLog = {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    template: a.template,
    durationSec: Math.round((Date.now() - a.startedAt) / 1000),
    entries,
    levelChanges: changes,
    feeling,
  };
  return { log, levels };
}
