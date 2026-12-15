import { EXERCISES, progressionExercises, type Exercise, type ProgressionId } from '../data/exercises';
import type { AppState, LevelChange, LevelState, Profile, SessionEntry } from './store';

export const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

export function isAvailable(ex: Exercise, profile: Profile | null) {
  if (ex.equipment === 'none') return true;
  if (!profile) return true;
  if (ex.equipment === 'bar') return profile.equipment.bar;
  if (ex.equipment === 'parallel') return profile.equipment.parallel;
  return true;
}

export function availableExercises(p: ProgressionId, profile: Profile | null) {
  return progressionExercises(p).filter((e) => isAvailable(e, profile));
}

/** 현재 레벨에 해당하는 운동. 장비가 없으면 그 아래에서 가능한 가장 높은 단계를 씁니다. */
export function currentExercise(p: ProgressionId, levels: Record<ProgressionId, LevelState>, profile: Profile | null): Exercise {
  const list = availableExercises(p, profile);
  const lv = levels[p]?.level ?? 1;
  let pick = list[0];
  for (const e of list) if (e.level <= lv) pick = e;
  return pick ?? progressionExercises(p)[0];
}

export function nextAvailable(p: ProgressionId, level: number, profile: Profile | null) {
  return availableExercises(p, profile).find((e) => e.level > level);
}
export function prevAvailable(p: ProgressionId, level: number, profile: Profile | null) {
  const list = availableExercises(p, profile).filter((e) => e.level < level);
  return list[list.length - 1];
}

export function setsFor(profile: Profile | null) {
  const m = profile?.sessionMinutes ?? 30;
  return m === 20 ? 2 : m === 30 ? 3 : 4;
}

export function templateProgressions(t: 'A' | 'B', profile: Profile | null): ProgressionId[] {
  const skill = profile?.goal === 'skill';
  if (t === 'A') return ['push', 'pull', 'legs', 'core'];
  const b: ProgressionId[] = ['dip', 'pull', 'legs', 'handstand', 'core'];
  if (profile?.sessionMinutes === 20 && !skill) return ['dip', 'pull', 'legs', 'core'];
  return b;
}

export interface PlannedExercise {
  exercise: Exercise;
  sets: number;
}

export function planSession(state: Pick<AppState, 'levels' | 'profile'>, t: 'A' | 'B'): PlannedExercise[] {
  const sets = setsFor(state.profile);
  return templateProgressions(t, state.profile).map((p) => ({
    exercise: currentExercise(p, state.levels, state.profile),
    sets: p === 'core' ? Math.max(2, sets - 1) : sets,
  }));
}

export function restFor(ex: Exercise, profile: Profile | null) {
  // 근비대 목표는 휴식을 조금 짧게
  if (profile?.goal === 'muscle') return Math.max(45, ex.restSec - 15);
  if (profile?.goal === 'strength') return ex.restSec + 15;
  return ex.restSec;
}

/** 세션 결과로 단계를 올리거나 내립니다 (더블 프로그레션). */
export function evaluateSession(
  entries: SessionEntry[],
  levels: Record<ProgressionId, LevelState>,
  profile: Profile | null,
): { levels: Record<ProgressionId, LevelState>; changes: LevelChange[] } {
  const next = { ...levels };
  const changes: LevelChange[] = [];
  for (const en of entries) {
    const ex = EXERCISES.find((e) => e.id === en.exerciseId);
    if (!ex || en.sets.length === 0) continue;
    const [min, max] = ex.range;
    const cur = next[en.progression];
    const allTop = en.sets.every((v) => v >= max);
    const allLow = en.sets.every((v) => v < min);
    if (allTop) {
      const up = nextAvailable(en.progression, ex.level, profile);
      if (up) {
        next[en.progression] = { level: up.level, failStreak: 0 };
        changes.push({ progression: en.progression, from: ex.level, to: up.level, by: 'auto' });
        continue;
      }
      next[en.progression] = { ...cur, failStreak: 0 };
    } else if (allLow) {
      const streak = cur.failStreak + 1;
      if (streak >= 2) {
        const down = prevAvailable(en.progression, ex.level, profile);
        if (down) {
          next[en.progression] = { level: down.level, failStreak: 0 };
          changes.push({ progression: en.progression, from: ex.level, to: down.level, by: 'auto' });
          continue;
        }
      }
      next[en.progression] = { ...cur, failStreak: streak };
    } else {
      next[en.progression] = { ...cur, failStreak: 0 };
    }
  }
  return { levels: next, changes };
}

// ───── 온보딩 ─────
export interface QuizAnswers {
  pushups: '0' | '1-5' | '6-15' | '16-30' | '30+';
  pullups: 'nobar' | '0' | '1-3' | '4-8' | '9+';
  squats: '<10' | '10-25' | '25-50' | '50+';
  plank: '<30' | '30-60' | '60+';
  parallel: boolean;
}

export function levelsFromQuiz(a: QuizAnswers): Record<ProgressionId, LevelState> {
  const push = { '0': 1, '1-5': 3, '6-15': 4, '16-30': 5, '30+': 6 }[a.pushups];
  const pull = { nobar: 1, '0': 3, '1-3': 5, '4-8': 7, '9+': 8 }[a.pullups];
  const legs = { '<10': 1, '10-25': 2, '25-50': 3, '50+': 4 }[a.squats];
  const core = { '<30': 1, '30-60': 2, '60+': 3 }[a.plank];
  const dip = !a.parallel ? 1 : push >= 6 ? 4 : push >= 5 ? 3 : push >= 4 ? 2 : 1;
  const handstand = push >= 6 ? 2 : 1;
  const mk = (level: number): LevelState => ({ level, failStreak: 0 });
  return { push: mk(push), pull: mk(pull), legs: mk(legs), core: mk(core), dip: mk(dip), handstand: mk(handstand) };
}

export const DEFAULT_DAYS: Record<number, number[]> = {
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 5, 6],
};

// ───── 날짜 도우미 ─────
export function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function startOfWeek(d: Date) {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7; // 월요일 시작
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - day);
  return x;
}

/** 연속으로 계획을 지킨 주 수 */
export function weekStreak(history: { date: string }[], profile: Profile | null) {
  if (!profile || history.length === 0) return 0;
  const target = Math.max(1, Math.min(profile.trainingDays.length, 7));
  const counts = new Map<string, number>();
  for (const h of history) {
    const k = dayKey(startOfWeek(new Date(h.date)));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  let streak = 0;
  const w = startOfWeek(new Date());
  // 이번 주는 진행 중이므로 달성했을 때만 포함
  if ((counts.get(dayKey(w)) ?? 0) >= target) streak++;
  w.setDate(w.getDate() - 7);
  while ((counts.get(dayKey(w)) ?? 0) >= target) {
    streak++;
    w.setDate(w.getDate() - 7);
  }
  return streak;
}

export function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function targetLabel(ex: Exercise) {
  const unit = ex.kind === 'hold' ? '초' : '회';
  return `${ex.range[0]}–${ex.range[1]}${unit}${ex.perSide ? ' (각 쪽)' : ''}`;
}
