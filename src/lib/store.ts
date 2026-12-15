import { useSyncExternalStore } from 'react';
import type { ProgressionId } from '../data/exercises';

export type Goal = 'strength' | 'muscle' | 'skill' | 'fitness';
export type ModelId = 'claude-opus-5-5' | 'claude-sonnet-5-5' | 'claude-haiku-5-5';

export interface Profile {
  goal: Goal;
  trainingDays: number[]; // 0=일 ... 6=토
  sessionMinutes: 20 | 30 | 45;
  equipment: { bar: boolean; parallel: boolean };
  createdAt: string;
}

export interface LevelState {
  level: number;
  failStreak: number;
}

export interface SessionEntry {
  exerciseId: string;
  progression: ProgressionId;
  level: number;
  kind: 'reps' | 'hold';
  sets: number[];
}

export interface LevelChange {
  progression: ProgressionId;
  from: number;
  to: number;
  by: 'auto' | 'manual' | 'coach';
}

export interface SessionLog {
  id: string;
  date: string; // ISO
  template: 'A' | 'B';
  durationSec: number;
  entries: SessionEntry[];
  levelChanges: LevelChange[];
  feeling?: 1 | 2 | 3; // 1 힘듦, 2 적당, 3 쉬움
}

export interface CoachMessage {
  role: 'user' | 'assistant';
  content: unknown; // Anthropic content blocks 그대로 저장
}

export interface Settings {
  apiKey: string;
  model: ModelId;
  sound: boolean;
}

export interface AppState {
  version: 1;
  profile: Profile | null;
  levels: Record<ProgressionId, LevelState>;
  nextTemplate: 'A' | 'B';
  history: SessionLog[];
  settings: Settings;
  coach: CoachMessage[];
}

const KEY = 'cc.state.v1';

export const defaultLevels = (): Record<ProgressionId, LevelState> => ({
  push: { level: 1, failStreak: 0 },
  pull: { level: 1, failStreak: 0 },
  dip: { level: 1, failStreak: 0 },
  legs: { level: 1, failStreak: 0 },
  core: { level: 1, failStreak: 0 },
  handstand: { level: 1, failStreak: 0 },
});

const initial = (): AppState => ({
  version: 1,
  profile: null,
  levels: defaultLevels(),
  nextTemplate: 'A',
  history: [],
  settings: { apiKey: '', model: 'claude-opus-5-5', sound: true },
  coach: [],
});

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial();
    const parsed = JSON.parse(raw) as AppState;
    const base = initial();
    return { ...base, ...parsed, settings: { ...base.settings, ...parsed.settings }, levels: { ...base.levels, ...parsed.levels } };
  } catch {
    return initial();
  }
}

let state: AppState = load();
const listeners = new Set<() => void>();

export function getState() {
  return state;
}

export function setState(update: Partial<AppState> | ((s: AppState) => Partial<AppState>)) {
  const patch = typeof update === 'function' ? update(state) : update;
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.error('저장 실패', e);
  }
  listeners.forEach((l) => l());
}

export function replaceState(next: AppState) {
  const base = initial();
  setState({ ...base, ...next, settings: { ...base.settings, ...next.settings } });
}

export function resetAll() {
  state = initial();
  localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState);
}

export function setLevel(p: ProgressionId, level: number) {
  setState((s) => ({ levels: { ...s.levels, [p]: { level, failStreak: 0 } } }));
}

// 운동 중 진행 상황 (새로고침해도 이어가기)
const ACTIVE_KEY = 'cc.active.v1';
export function saveActive(v: unknown) {
  localStorage.setItem(ACTIVE_KEY, JSON.stringify(v));
}
export function loadActive<T>(): T | null {
  try {
    const raw = localStorage.getItem(ACTIVE_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
export function clearActive() {
  localStorage.removeItem(ACTIVE_KEY);
}
