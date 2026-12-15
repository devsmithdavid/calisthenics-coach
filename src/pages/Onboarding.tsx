import { useState } from 'react';
import { Box, Button, Card, CardActionArea, Chip, LinearProgress, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/CheckCircleRounded';
import { useNavigate } from 'react-router-dom';
import { PROGRESSIONS } from '../data/exercises';
import { currentExercise, DAY_LABELS, DEFAULT_DAYS, levelsFromQuiz, targetLabel, type QuizAnswers } from '../lib/program';
import { setState, type Goal, type Profile } from '../lib/store';

type Opt<T> = { value: T; label: string; sub?: string };

function Choice<T extends string>({ options, value, onPick }: { options: Opt<T>[]; value?: T; onPick: (v: T) => void }) {
  return (
    <Stack spacing={1.5}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Card key={o.value} sx={{ borderColor: on ? 'primary.main' : 'divider', borderWidth: on ? 2 : 1, bgcolor: on ? 'action.selected' : 'background.paper' }}>
            <CardActionArea onClick={() => onPick(o.value)} sx={{ p: 2, display: 'flex', justifyContent: 'space-between' }}>
              <Box>
                <Typography sx={{ fontWeight: 600 }}>{o.label}</Typography>
                {o.sub && (
                  <Typography variant="body2" color="text.secondary">
                    {o.sub}
                  </Typography>
                )}
              </Box>
              {on && <CheckIcon color="primary" />}
            </CardActionArea>
          </Card>
        );
      })}
    </Stack>
  );
}

const GOALS: Opt<Goal>[] = [
  { value: 'strength', label: '근력 키우기', sub: '더 어려운 동작을 해내고 싶어요' },
  { value: 'muscle', label: '근육 만들기', sub: '탄탄한 몸을 만들고 싶어요' },
  { value: 'skill', label: '기술 배우기', sub: '물구나무, L-싯 같은 기술에 관심 있어요' },
  { value: 'fitness', label: '기초 체력', sub: '꾸준히 건강하게 운동하고 싶어요' },
];

export default function Onboarding() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal>();
  const [days, setDays] = useState<number[]>(DEFAULT_DAYS[3]);
  const [minutes, setMinutes] = useState<20 | 30 | 45>(30);
  const [bar, setBar] = useState<boolean>();
  const [parallel, setParallel] = useState<boolean>();
  const [q, setQ] = useState<Partial<QuizAnswers>>({});

  const steps = ['goal', 'days', 'equip', 'push', 'pull', 'legs', 'core', 'result'] as const;
  const cur = steps[step];
  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const pickAndNext = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v);
    setTimeout(next, 180);
  };

  const answers: QuizAnswers = {
    pushups: q.pushups ?? '0',
    pullups: bar ? (q.pullups ?? '0') : 'nobar',
    squats: q.squats ?? '<10',
    plank: q.plank ?? '<30',
    parallel: !!parallel,
  };
  const profile: Profile = {
    goal: goal ?? 'fitness',
    trainingDays: [...days].sort(),
    sessionMinutes: minutes,
    equipment: { bar: !!bar, parallel: !!parallel },
    createdAt: new Date().toISOString(),
  };
  const levels = levelsFromQuiz(answers);

  const finish = () => {
    setState({ profile, levels, nextTemplate: 'A' });
    nav('/', { replace: true });
  };

  const canNext =
    (cur === 'goal' && goal) ||
    (cur === 'days' && days.length > 0) ||
    (cur === 'equip' && bar !== undefined && parallel !== undefined) ||
    (cur === 'push' && q.pushups) ||
    (cur === 'pull' && (q.pullups || !bar)) ||
    (cur === 'legs' && q.squats) ||
    (cur === 'core' && q.plank);

  return (
    <Box sx={{ p: 2, pt: 'calc(16px + env(safe-area-inset-top))', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <LinearProgress variant="determinate" value={((step + 1) / steps.length) * 100} sx={{ borderRadius: 4, height: 6, mb: 3 }} />

      <Box sx={{ flex: 1 }}>
        {cur === 'goal' && (
          <>
            <Typography variant="h5" gutterBottom>
              어떤 목표로 운동하나요?
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              목표에 맞게 휴식 시간과 구성을 조정해요.
            </Typography>
            <Choice options={GOALS} value={goal} onPick={pickAndNext(setGoal)} />
          </>
        )}

        {cur === 'days' && (
          <>
            <Typography variant="h5" gutterBottom>
              언제, 얼마나 운동할까요?
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              주 3회를 추천해요. 운동한 다음 날은 쉬는 게 좋아요.
            </Typography>
            <Typography sx={{ fontWeight: 600, mb: 1 }}>운동 요일</Typography>
            <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap', rowGap: 1 }}>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <Chip
                  key={d}
                  label={DAY_LABELS[d]}
                  color={days.includes(d) ? 'primary' : 'default'}
                  variant={days.includes(d) ? 'filled' : 'outlined'}
                  onClick={() => setDays((xs) => (xs.includes(d) ? xs.filter((x) => x !== d) : [...xs, d]))}
                  sx={{ width: 44, height: 44, borderRadius: 22, fontSize: 16 }}
                />
              ))}
            </Stack>
            <Typography sx={{ fontWeight: 600, mb: 1 }}>한 번에 운동할 시간</Typography>
            <ToggleButtonGroup exclusive fullWidth value={minutes} onChange={(_, v) => v && setMinutes(v)} color="primary">
              <ToggleButton value={20}>20분</ToggleButton>
              <ToggleButton value={30}>30분</ToggleButton>
              <ToggleButton value={45}>45분</ToggleButton>
            </ToggleButtonGroup>
          </>
        )}

        {cur === 'equip' && (
          <>
            <Typography variant="h5" gutterBottom>
              쓸 수 있는 장비가 있나요?
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              없어도 괜찮아요. 장비 없이 할 수 있는 동작으로 바꿔 드려요.
            </Typography>
            <Typography sx={{ fontWeight: 600, mb: 1 }}>철봉 (문틀 철봉, 놀이터 철봉 포함)</Typography>
            <ToggleButtonGroup exclusive fullWidth value={bar} onChange={(_, v) => v !== null && setBar(v)} color="primary" sx={{ mb: 3 }}>
              <ToggleButton value={true}>있어요</ToggleButton>
              <ToggleButton value={false}>없어요</ToggleButton>
            </ToggleButtonGroup>
            <Typography sx={{ fontWeight: 600, mb: 1 }}>평행봉 또는 딥스 스탠드</Typography>
            <ToggleButtonGroup exclusive fullWidth value={parallel} onChange={(_, v) => v !== null && setParallel(v)} color="primary">
              <ToggleButton value={true}>있어요</ToggleButton>
              <ToggleButton value={false}>없어요</ToggleButton>
            </ToggleButtonGroup>
          </>
        )}

        {cur === 'push' && (
          <>
            <Typography variant="h5" gutterBottom>
              바닥 푸시업을 쉬지 않고 몇 개 할 수 있나요?
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              가슴이 바닥 가까이 내려가는 정확한 자세 기준이에요.
            </Typography>
            <Choice
              value={q.pushups}
              onPick={pickAndNext((v: QuizAnswers['pushups']) => setQ({ ...q, pushups: v }))}
              options={[
                { value: '0', label: '아직 못 해요' },
                { value: '1-5', label: '1~5개' },
                { value: '6-15', label: '6~15개' },
                { value: '16-30', label: '16~30개' },
                { value: '30+', label: '30개 이상' },
              ]}
            />
          </>
        )}

        {cur === 'pull' && (
          <>
            <Typography variant="h5" gutterBottom>
              {bar ? '턱걸이(풀업)를 몇 개 할 수 있나요?' : '당기기 운동'}
            </Typography>
            {bar ? (
              <Choice
                value={q.pullups}
                onPick={pickAndNext((v: QuizAnswers['pullups']) => setQ({ ...q, pullups: v }))}
                options={[
                  { value: '0', label: '아직 못 해요' },
                  { value: '1-3', label: '1~3개' },
                  { value: '4-8', label: '4~8개' },
                  { value: '9+', label: '9개 이상' },
                ]}
              />
            ) : (
              <Typography color="text.secondary">
                철봉이 없어서 엎드려 Y-T-W 레이즈와 테이블 로우로 등 운동을 할게요. 나중에 철봉이 생기면 설정에서 바꿀 수 있어요. 문틀 철봉 하나만 있어도 훨씬 많은 동작을 할 수 있어요.
              </Typography>
            )}
          </>
        )}

        {cur === 'legs' && (
          <>
            <Typography variant="h5" gutterBottom>
              맨몸 스쿼트를 연속으로 몇 개 할 수 있나요?
            </Typography>
            <Choice
              value={q.squats}
              onPick={pickAndNext((v: QuizAnswers['squats']) => setQ({ ...q, squats: v }))}
              options={[
                { value: '<10', label: '10개 미만' },
                { value: '10-25', label: '10~25개' },
                { value: '25-50', label: '25~50개' },
                { value: '50+', label: '50개 이상' },
              ]}
            />
          </>
        )}

        {cur === 'core' && (
          <>
            <Typography variant="h5" gutterBottom>
              플랭크를 얼마나 버틸 수 있나요?
            </Typography>
            <Choice
              value={q.plank}
              onPick={pickAndNext((v: QuizAnswers['plank']) => setQ({ ...q, plank: v }))}
              options={[
                { value: '<30', label: '30초 미만' },
                { value: '30-60', label: '30초~1분' },
                { value: '60+', label: '1분 이상' },
              ]}
            />
          </>
        )}

        {cur === 'result' && (
          <>
            <Typography variant="h5" gutterBottom>
              맞춤 프로그램이 준비됐어요
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              주 {days.length}회 · {minutes}분 · 모든 세트에서 목표 최댓값을 채우면 다음 단계로 자동으로 올라가요.
            </Typography>
            <Stack spacing={1}>
              {PROGRESSIONS.map((p) => {
                const ex = currentExercise(p.id, levels, profile);
                return (
                  <Card key={p.id} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip label={p.short} size="small" color="primary" variant="outlined" sx={{ minWidth: 64 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 600 }}>{ex.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        목표 {targetLabel(ex)}
                      </Typography>
                    </Box>
                  </Card>
                );
              })}
            </Stack>
          </>
        )}
      </Box>

      <Stack direction="row" spacing={1} sx={{ pt: 3, pb: 'env(safe-area-inset-bottom)' }}>
        {step > 0 && (
          <Button size="large" onClick={() => setStep(step - 1)}>
            이전
          </Button>
        )}
        <Box sx={{ flex: 1 }} />
        {cur === 'result' ? (
          <Button size="large" variant="contained" onClick={finish}>
            시작하기
          </Button>
        ) : (
          <Button size="large" variant="contained" disabled={!canNext} onClick={next}>
            다음
          </Button>
        )}
      </Stack>
    </Box>
  );
}
