import type { ModelId } from './store';

export const MODELS: { id: ModelId; label: string; note: string }[] = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5', note: '가장 똑똑함 (기본값)' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', note: '빠르고 균형 잡힘' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', note: '가장 저렴함' },
];
