import Anthropic from '@anthropic-ai/sdk';
import { EXERCISES, PROGRESSIONS, type Exercise } from '../data/exercises';
import { currentExercise, DAY_LABELS, isAvailable, unitLabel } from './program';
import { getState, setLevel, setState, type CoachMessage, type Profile } from './store';

type Msg = Anthropic.Beta.BetaMessageParam;

function catalogLine(e: Exercise) {
  const style = e.kind === 'hold' ? '버티기' : '반복';
  const target = `${e.range[0]}-${e.range[1]}${unitLabel(e.kind)}${e.perSide ? ' 각 쪽' : ''}`;
  return `  ${e.level}. ${e.name} (${e.nameEn}) - ${style} ${target}, 장비: ${e.equipment}`;
}

const CATALOG = PROGRESSIONS.map((p) => {
  const list = EXERCISES.filter((e) => e.progression === p.id)
    .sort((a, b) => a.level - b.level)
    .map(catalogLine)
    .join('\n');
  return `[${p.id}] ${p.name}\n${list}`;
}).join('\n\n');

const SYSTEM = `당신은 개인용 캘리스데닉스(맨몸 운동) 앱 안에 있는 코치입니다. 사용자와 한국어로, 친근하지만 간결하게 대화합니다.

이 앱의 방식:
- 운동은 6개 진행 단계(progression)로 나뉘고, 각 단계마다 쉬운 동작에서 어려운 동작으로 레벨이 있습니다.
- 세션 A는 push, pull, legs, core를, 세션 B는 dip, pull, legs, handstand, core를 합니다.
- 모든 세트에서 목표 범위의 최댓값을 채우면 자동으로 다음 레벨로 올라가고, 두 번 연속 모든 세트가 최솟값 미만이면 한 단계 내려갑니다.
- 사용자에게 장비가 없으면 그 장비가 필요한 레벨은 건너뜁니다.

운동 목록:
${CATALOG}

도구 사용 원칙:
- 사용자의 기록, 현재 레벨, 일정에 대한 질문이나 분석 요청에는 먼저 get_training_data로 실제 데이터를 확인하세요. 추측하지 마세요.
- 레벨이나 일정을 바꾸는 것은 사용자가 원하거나 동의했을 때만 하세요. 바꾼 뒤에는 무엇을 왜 바꿨는지 한 문장으로 알려 주세요.
- 통증(특히 관절의 날카로운 통증), 어지러움, 가슴 통증 이야기가 나오면 운동을 멈추고 전문가 진료를 권하세요. 의학적 진단은 하지 마세요.
- 답변은 휴대폰 화면에서 읽기 좋게 짧은 문단과 목록으로 쓰세요.`;

const TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: 'get_training_data',
    description: '사용자의 프로필(목표, 운동 요일, 세션 길이, 장비), 진행 단계별 현재 레벨과 운동, 최근 운동 기록(최대 20회)을 가져옵니다.',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
    eager_input_streaming: true,
  },
  {
    name: 'set_progression_level',
    description: '한 진행 단계의 현재 레벨을 바꿉니다. 운동 목록에 있는 레벨 번호만 쓰세요.',
    input_schema: {
      type: 'object',
      properties: {
        progression: { type: 'string', enum: ['push', 'pull', 'dip', 'legs', 'core', 'handstand'] },
        level: { type: 'integer', minimum: 1 },
        reason: { type: 'string', description: '사용자에게 보여 줄 짧은 이유' },
      },
      required: ['progression', 'level', 'reason'],
      additionalProperties: false,
    },
    eager_input_streaming: true,
  },
  {
    name: 'update_schedule',
    description: '운동 요일과 세션 길이를 바꿉니다. training_days는 0=일요일 ... 6=토요일입니다.',
    input_schema: {
      type: 'object',
      properties: {
        training_days: { type: 'array', items: { type: 'integer', minimum: 0, maximum: 6 }, minItems: 1, maxItems: 7 },
        session_minutes: { type: 'integer', enum: [20, 30, 45] },
      },
      required: ['training_days', 'session_minutes'],
      additionalProperties: false,
    },
    eager_input_streaming: true,
  },
];

export interface CoachAction {
  label: string;
}

const FEELING_LABELS = { 1: '힘듦', 2: '적당', 3: '쉬움' } as const;

function trainingData() {
  const s = getState();
  const levels = Object.fromEntries(
    PROGRESSIONS.map((p) => {
      const ex = currentExercise(p.id, s.levels, s.profile);
      return [p.id, { level: s.levels[p.id].level, exercise: ex.name, target: ex.range, failStreak: s.levels[p.id].failStreak }];
    }),
  );
  const history = s.history.slice(-20).map((h) => ({
    date: h.date.slice(0, 10),
    template: h.template,
    minutes: Math.round(h.durationSec / 60),
    feeling: h.feeling && FEELING_LABELS[h.feeling],
    entries: h.entries.map((e) => ({ exercise: EXERCISES.find((x) => x.id === e.exerciseId)?.name, kind: e.kind, sets: e.sets })),
    levelChanges: h.levelChanges,
  }));
  return {
    today: new Date().toISOString().slice(0, 10),
    profile: s.profile && {
      goal: s.profile.goal,
      trainingDays: s.profile.trainingDays.map((d) => DAY_LABELS[d]),
      sessionMinutes: s.profile.sessionMinutes,
      equipment: s.profile.equipment,
    },
    levels,
    history,
  };
}

interface ToolOutcome {
  result: string;
  action?: CoachAction;
  isError?: boolean;
}

const toolError = (result: string): ToolOutcome => ({ result, isError: true });

function setProgressionLevel(input: Record<string, unknown>): ToolOutcome {
  const s = getState();
  const { level } = input;
  const progression = PROGRESSIONS.find((x) => x.id === input.progression);
  if (!progression || typeof level !== 'number') return toolError('잘못된 입력입니다.');
  const p = progression.id;
  const ex = EXERCISES.find((e) => e.progression === p && e.level === level);
  if (!ex) return toolError(`${p}에 레벨 ${level}이 없습니다.`);
  if (!isAvailable(ex, s.profile)) return toolError(`${ex.name}은(는) 사용자에게 없는 장비(${ex.equipment})가 필요합니다.`);

  const from = s.levels[p].level;
  setLevel(p, level);
  return { result: `완료: ${p} 레벨 ${from} → ${level} (${ex.name})`, action: { label: `${progression.short}: ${ex.name}(으)로 변경` } };
}

const isTrainingDays = (v: unknown): v is number[] => Array.isArray(v) && v.every((d) => Number.isInteger(d) && d >= 0 && d <= 6);
const isSessionMinutes = (v: unknown): v is Profile['sessionMinutes'] => v === 20 || v === 30 || v === 45;

function updateSchedule(input: Record<string, unknown>): ToolOutcome {
  const { profile } = getState();
  const { training_days: days, session_minutes: minutes } = input;
  if (!isTrainingDays(days) || !isSessionMinutes(minutes)) return toolError('잘못된 입력입니다.');
  if (!profile) return toolError('프로필이 없습니다.');

  const trainingDays = [...new Set(days)].sort();
  setState({ profile: { ...profile, trainingDays, sessionMinutes: minutes } });
  return {
    result: '완료',
    action: { label: `일정 변경: ${trainingDays.map((d) => DAY_LABELS[d]).join('·')}, ${minutes}분` },
  };
}

function runTool(name: string, input: unknown): ToolOutcome {
  const args = (input ?? {}) as Record<string, unknown>;
  switch (name) {
    case 'get_training_data':
      return { result: JSON.stringify(trainingData()) };
    case 'set_progression_level':
      return setProgressionLevel(args);
    case 'update_schedule':
      return updateSchedule(args);
    default:
      return toolError(`알 수 없는 도구: ${name}`);
  }
}

export interface SendCallbacks {
  onText: (fullText: string) => void;
  onAction: (a: CoachAction) => void;
}

/** 한 번 물었을 때 모델을 부르는 최대 횟수 */
const MAX_TURNS = 8;

/** 사용자 메시지를 보내고, 도구 호출이 끝날 때까지 반복합니다. 대화 기록은 저장소에 append-only로 쌓습니다. */
export async function sendToCoach(userText: string, cb: SendCallbacks, signal?: AbortSignal) {
  const { settings } = getState();
  if (!settings.apiKey) throw new Error('설정에서 Anthropic API 키를 먼저 입력해 주세요.');

  const client = new Anthropic({ apiKey: settings.apiKey, dangerouslyAllowBrowser: true });
  const append = (m: CoachMessage) => setState((s) => ({ coach: [...s.coach, m] }));
  append({ role: 'user', content: userText });

  const useFallback = settings.model !== 'claude-haiku-5-5';
  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const messages = getState().coach as Msg[];
    const stream = client.beta.messages.stream(
      {
        model: settings.model,
        max_tokens: 16000,
        system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
        tools: TOOLS,
        messages,
        output_config: { effort: 'low' },
        ...(useFallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
      },
      { signal },
    );
    stream.on('text', (_delta, snapshot) => cb.onText(snapshot));
    const msg = await stream.finalMessage();
    append({ role: 'assistant', content: msg.content });

    cb.onText('');
    if (msg.stop_reason === 'refusal') throw new Error('이 요청에는 코치가 답할 수 없어요. 다르게 물어봐 주세요.');
    if (msg.stop_reason !== 'tool_use') return;

    const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
    for (const block of msg.content) {
      if (block.type !== 'tool_use') continue;
      const r = runTool(block.name, block.input);
      if (r.action) cb.onAction(r.action);
      results.push({ type: 'tool_result', tool_use_id: block.id, content: r.result, ...(r.isError ? { is_error: true } : {}) });
    }
    append({ role: 'user', content: results });
  }
}

/** 화면 표시용: 저장된 대화에서 텍스트만 뽑습니다. */
export function displayMessages(coach: CoachMessage[]) {
  const out: { role: 'user' | 'assistant'; text: string }[] = [];
  for (const m of coach) {
    if (m.role === 'user') {
      if (typeof m.content === 'string') out.push({ role: 'user', text: m.content });
      continue;
    }
    const blocks = m.content as { type: string; text?: string }[];
    const text = blocks.filter((b) => b.type === 'text').map((b) => b.text).join('');
    if (!text) continue;
    const last = out[out.length - 1];
    if (last && last.role === 'assistant') last.text += '\n\n' + text;
    else out.push({ role: 'assistant', text });
  }
  return out;
}

export function errorMessage(e: unknown) {
  if (e instanceof Anthropic.AuthenticationError) return 'API 키가 올바르지 않아요. 설정에서 확인해 주세요.';
  if (e instanceof Anthropic.RateLimitError) return '요청이 많아 잠시 막혔어요. 조금 뒤에 다시 시도해 주세요.';
  if (e instanceof Anthropic.APIError) return `API 오류 (${e.status ?? '네트워크'}): ${e.message}`;
  if (e instanceof Error) return e.message;
  return '알 수 없는 오류가 났어요.';
}
