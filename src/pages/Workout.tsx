import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  LinearProgress,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/CloseRounded';
import InfoIcon from '@mui/icons-material/InfoOutlined';
import AddIcon from '@mui/icons-material/AddRounded';
import RemoveIcon from '@mui/icons-material/RemoveRounded';
import SkipIcon from '@mui/icons-material/SkipNextRounded';
import TrophyIcon from '@mui/icons-material/EmojiEventsRounded';
import { useNavigate } from 'react-router-dom';
import ExerciseInfo from '../components/ExerciseInfo';
import { byId, progressionName, WARMUP } from '../data/exercises';
import { beep, keepAwake, unlockAudio } from '../lib/feedback';
import { currentExercise, evaluateSession, formatDuration, planSession, restFor, targetLabel } from '../lib/program';
import { clearActive, getState, loadActive, saveActive, setState, useAppState, type LevelChange, type SessionLog } from '../lib/store';

interface Active {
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

function newActive(): Active {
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

function lastResult(exerciseId: string): number[] | undefined {
  const h = getState().history;
  for (let i = h.length - 1; i >= 0; i--) {
    const e = h[i].entries.find((x) => x.exerciseId === exerciseId && x.sets.length > 0);
    if (e) return e.sets;
  }
}

function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

export default function Workout() {
  const nav = useNavigate();
  const { profile } = useAppState();
  const [a, setA] = useState<Active>(() => loadActive<Active>() ?? newActive());
  const [info, setInfo] = useState(false);
  const [quit, setQuit] = useState(false);
  const [saved, setSaved] = useState<{ log: SessionLog; changes: LevelChange[] } | null>(null);
  const [feeling, setFeeling] = useState<1 | 2 | 3>(2);

  useEffect(() => {
    if (a.phase !== 'done') saveActive(a);
  }, [a]);

  useEffect(() => {
    void keepAwake(true);
    const onVis = () => document.visibilityState === 'visible' && void keepAwake(true);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      void keepAwake(false);
    };
  }, []);

  const ex = byId(a.plan[a.idx]?.exerciseId ?? '')!;
  const totalSets = a.plan.reduce((n, p) => n + p.sets, 0);
  const doneSets = a.results.reduce((n, r) => n + r.length, 0);

  // ─── 다음 세트로 이동 ───
  const advance = (value: number | null) => {
    unlockAudio();
    setA((cur) => {
      const results = cur.results.map((r) => [...r]);
      if (value !== null) results[cur.idx].push(value);
      let idx = cur.idx;
      let setIdx = cur.setIdx + 1;
      if (value === null || setIdx >= cur.plan[idx].sets) {
        idx += 1;
        setIdx = 0;
      }
      if (idx >= cur.plan.length) return { ...cur, results, phase: 'done' };
      const thisEx = byId(cur.plan[cur.idx].exerciseId)!;
      if (value === null) return { ...cur, results, idx, setIdx, phase: 'set' };
      return { ...cur, results, idx, setIdx, phase: 'rest', restEndsAt: Date.now() + restFor(thisEx, profile) * 1000 };
    });
  };

  const finish = (keep: boolean) => {
    if (!keep) {
      clearActive();
      nav('/', { replace: true });
      return;
    }
    const s = getState();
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
    setState({ history: [...s.history, log], levels, nextTemplate: a.template === 'A' ? 'B' : 'A' });
    clearActive();
    setSaved({ log, changes });
    if (changes.some((c) => c.to > c.from)) beep(3, 1046);
  };

  // ─── 완료 화면 ───
  if (saved) {
    return (
      <Box sx={{ p: 2, pt: 'calc(24px + env(safe-area-inset-top))', pb: 'calc(16px + var(--bottom-inset))', textAlign: 'center' }}>
        <TrophyIcon color="primary" sx={{ fontSize: 72 }} />
        <Typography variant="h4" gutterBottom>
          운동 완료!
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {formatDuration(saved.log.durationSec)} · {saved.log.entries.reduce((n, e) => n + e.sets.length, 0)}세트
        </Typography>
        {saved.changes.length > 0 && (
          <Card sx={{ mb: 2, textAlign: 'left' }}>
            <CardContent>
              <Typography sx={{ fontWeight: 700, mb: 1 }}>단계 변경</Typography>
              {saved.changes.map((c) => {
                const toEx = currentExercise(c.progression, getState().levels, profile);
                return (
                  <Typography key={c.progression} sx={{ mb: 0.5 }}>
                    {c.to > c.from ? '🎉 ' : '↘︎ '}
                    {progressionName(c.progression)}: Lv.{c.from} → Lv.{c.to} ({toEx.name})
                  </Typography>
                );
              })}
              {saved.changes.some((c) => c.to < c.from) && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  두 번 연속 목표에 못 미친 동작은 한 단계 쉽게 바꿨어요. 자세를 다지고 다시 올라가요.
                </Typography>
              )}
            </CardContent>
          </Card>
        )}
        <Card sx={{ mb: 3, textAlign: 'left' }}>
          <CardContent>
            {saved.log.entries.map((e) => (
              <Stack key={e.exerciseId} direction="row" sx={{ justifyContent: 'space-between', py: 0.5 }}>
                <Typography>{byId(e.exerciseId)?.name}</Typography>
                <Typography color="text.secondary">
                  {e.sets.join(' / ')}
                  {e.kind === 'hold' ? '초' : '회'}
                </Typography>
              </Stack>
            ))}
          </CardContent>
        </Card>
        <Button variant="contained" size="large" fullWidth onClick={() => nav('/', { replace: true })}>
          홈으로
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', pb: 'var(--bottom-inset)' }}>
      <Stack direction="row" sx={{ alignItems: 'center', px: 1, pt: 'calc(8px + env(safe-area-inset-top))' }}>
        <IconButton onClick={() => setQuit(true)} aria-label="운동 끝내기">
          <CloseIcon />
        </IconButton>
        <Box sx={{ flex: 1, px: 1 }}>
          <LinearProgress variant="determinate" value={(doneSets / totalSets) * 100} sx={{ height: 8, borderRadius: 4 }} />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ px: 1 }}>
          {doneSets}/{totalSets}
        </Typography>
      </Stack>

      <Box sx={{ flex: 1, p: 2, display: 'flex', flexDirection: 'column' }}>
        {a.phase === 'warmup' && <Warmup a={a} setA={setA} />}
        {a.phase === 'set' && ex && <SetView key={`${a.idx}-${a.setIdx}`} a={a} onDone={advance} onInfo={() => setInfo(true)} />}
        {a.phase === 'rest' && <RestView a={a} setA={setA} />}
        {a.phase === 'done' && (
          <Stack spacing={2} sx={{ flex: 1, justifyContent: 'center' }}>
            <Typography variant="h4" sx={{ textAlign: 'center' }}>
              마지막 세트까지 끝!
            </Typography>
            <Typography sx={{ textAlign: 'center' }} color="text.secondary">
              오늘 운동은 어땠나요?
            </Typography>
            <ToggleButtonGroup exclusive fullWidth color="primary" value={feeling} onChange={(_, v) => v && setFeeling(v)}>
              <ToggleButton value={1}>힘들었어요</ToggleButton>
              <ToggleButton value={2}>적당했어요</ToggleButton>
              <ToggleButton value={3}>쉬웠어요</ToggleButton>
            </ToggleButtonGroup>
            <Button variant="contained" size="large" onClick={() => finish(true)}>
              기록 저장
            </Button>
          </Stack>
        )}
      </Box>

      <Dialog open={info} onClose={() => setInfo(false)} fullWidth scroll="paper">
        <DialogTitle>{ex?.name}</DialogTitle>
        <DialogContent dividers>{ex && <ExerciseInfo ex={ex} />}</DialogContent>
        <DialogActions>
          <Button onClick={() => setInfo(false)}>닫기</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={quit} onClose={() => setQuit(false)}>
        <DialogTitle>운동을 끝낼까요?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">지금까지 한 세트를 저장할 수 있어요. 계획한 세트를 다 끝낸 동작만 단계 평가에 들어가요.</Typography>
        </DialogContent>
        <DialogActions sx={{ flexWrap: 'wrap' }}>
          <Button color="error" onClick={() => finish(false)}>
            저장 안 함
          </Button>
          <Button onClick={() => setQuit(false)}>계속하기</Button>
          <Button variant="contained" disabled={doneSets === 0} onClick={() => finish(true)}>
            저장하고 끝내기
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function Warmup({ a, setA }: { a: Active; setA: (f: (a: Active) => Active) => void }) {
  return (
    <Stack spacing={2} sx={{ flex: 1 }}>
      <Typography variant="h5">워밍업 (약 5분)</Typography>
      <Typography color="text.secondary">관절을 풀어 두면 부상이 줄고 운동이 잘 돼요.</Typography>
      <Card>
        <CardContent sx={{ py: 1 }}>
          {WARMUP.map((w, i) => (
            <FormControlLabel
              key={w.name}
              sx={{ display: 'flex', py: 0.5 }}
              control={<Checkbox checked={a.warmup[i]} onChange={(e) => setA((c) => ({ ...c, warmup: c.warmup.map((v, j) => (j === i ? e.target.checked : v)) }))} />}
              label={
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>{w.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {w.detail}
                  </Typography>
                </Box>
              }
            />
          ))}
        </CardContent>
      </Card>
      <Box sx={{ flex: 1 }} />
      <Button
        variant="contained"
        size="large"
        onClick={() => {
          unlockAudio();
          setA((c) => ({ ...c, phase: 'set' }));
        }}
      >
        {a.warmup.every(Boolean) ? '본 운동 시작' : '워밍업 끝내고 시작'}
      </Button>
    </Stack>
  );
}

function SetView({ a, onDone, onInfo }: { a: Active; onDone: (v: number | null) => void; onInfo: () => void }) {
  const ex = byId(a.plan[a.idx].exerciseId)!;
  const sets = a.plan[a.idx].sets;
  const prev = useMemo(() => lastResult(ex.id), [ex.id]);
  const thisSession = a.results[a.idx];
  const initial = thisSession[a.setIdx - 1] ?? prev?.[a.setIdx] ?? ex.range[0];
  const [value, setValue] = useState(initial);
  const unit = ex.kind === 'hold' ? '초' : '회';

  // 버티기 타이머
  const [startAt, setStartAt] = useState<number | null>(null);
  const now = useNow(startAt !== null);
  const beeped = useRef(false);
  const elapsed = startAt ? Math.floor((now - startAt) / 1000) : 0;
  useEffect(() => {
    if (startAt && elapsed >= ex.range[1] && !beeped.current) {
      beeped.current = true;
      beep(2);
    }
  }, [elapsed, startAt, ex.range]);

  return (
    <Stack spacing={2} sx={{ flex: 1 }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
        <Chip size="small" label={progressionName(ex.progression)} color="primary" variant="outlined" />
        <Chip size="small" label={`Lv.${ex.level}`} variant="outlined" />
        <Box sx={{ flex: 1 }} />
        <Typography color="text.secondary">
          운동 {a.idx + 1}/{a.plan.length}
        </Typography>
      </Stack>
      <Stack direction="row" sx={{ alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flex: 1 }}>
          {ex.name}
        </Typography>
        <IconButton onClick={onInfo} aria-label="자세 설명">
          <InfoIcon />
        </IconButton>
      </Stack>
      <Typography color="text.secondary">
        세트 {a.setIdx + 1}/{sets} · 목표 {targetLabel(ex)}
        {prev ? ` · 지난번 ${prev.join('/')}${unit}` : ''}
      </Typography>
      <Card sx={{ bgcolor: 'action.hover', border: 'none' }}>
        <CardContent>
          <Stack component="ul" spacing={0.5} sx={{ m: 0, pl: 2.5 }}>
            {ex.cues.map((c) => (
              <Typography component="li" key={c} variant="body2">
                {c}
              </Typography>
            ))}
          </Stack>
        </CardContent>
      </Card>

      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
        {ex.kind === 'hold' && startAt !== null ? (
          <Stack sx={{ alignItems: 'center' }} spacing={2}>
            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
              <CircularProgress variant="determinate" value={Math.min(100, (elapsed / ex.range[1]) * 100)} size={200} thickness={3} />
              <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                <Typography variant="h2" sx={{ fontWeight: 700 }}>
                  {elapsed}
                </Typography>
              </Box>
            </Box>
            <Typography color="text.secondary">목표 {ex.range[0]}~{ex.range[1]}초</Typography>
          </Stack>
        ) : (
          <Stack direction="row" sx={{ alignItems: 'center' }} spacing={3}>
            <IconButton size="large" onClick={() => setValue((v) => Math.max(0, v - 1))} sx={{ bgcolor: 'action.selected', width: 64, height: 64 }} aria-label="줄이기">
              <RemoveIcon fontSize="large" />
            </IconButton>
            <Box sx={{ textAlign: 'center', minWidth: 110 }}>
              <Typography variant="h1" sx={{ fontWeight: 700, lineHeight: 1 }}>
                {value}
              </Typography>
              <Typography color="text.secondary">
                {unit}
                {ex.perSide ? ' (각 쪽)' : ''}
              </Typography>
            </Box>
            <IconButton size="large" onClick={() => setValue((v) => v + 1)} sx={{ bgcolor: 'action.selected', width: 64, height: 64 }} aria-label="늘리기">
              <AddIcon fontSize="large" />
            </IconButton>
          </Stack>
        )}
      </Box>

      <Stack spacing={1}>
        {ex.kind === 'hold' ? (
          startAt === null ? (
            <>
              <Button
                variant="contained"
                size="large"
                onClick={() => {
                  unlockAudio();
                  beep(1, 660);
                  beeped.current = false;
                  setStartAt(Date.now());
                }}
              >
                타이머 시작
              </Button>
              <Button onClick={() => onDone(value)}>타이머 없이 {value}초로 기록</Button>
            </>
          ) : (
            <Button variant="contained" size="large" color="secondary" onClick={() => onDone(elapsed)}>
              멈추고 {elapsed}초 기록
            </Button>
          )
        ) : (
          <Button variant="contained" size="large" onClick={() => onDone(value)}>
            세트 완료
          </Button>
        )}
        <Button startIcon={<SkipIcon />} color="inherit" onClick={() => onDone(null)}>
          이 운동 건너뛰기
        </Button>
      </Stack>
    </Stack>
  );
}

function RestView({ a, setA }: { a: Active; setA: (f: (a: Active) => Active) => void }) {
  const now = useNow(true);
  const left = Math.max(0, Math.ceil(((a.restEndsAt ?? 0) - now) / 1000));
  const fired = useRef(false);
  const nextEx = byId(a.plan[a.idx].exerciseId)!;
  const prevIdx = a.setIdx === 0 ? a.idx - 1 : a.idx;
  const restTotal = restFor(byId(a.plan[Math.max(0, prevIdx)].exerciseId)!, getState().profile);

  useEffect(() => {
    if (left === 3 || left === 2 || left === 1) beep(1, 660);
    if (left === 0 && !fired.current) {
      fired.current = true;
      beep(2);
      setA((c) => ({ ...c, phase: 'set', restEndsAt: undefined }));
    }
  }, [left, setA]);

  return (
    <Stack spacing={3} sx={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Typography variant="h5">휴식</Typography>
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress variant="determinate" value={(left / restTotal) * 100} size={220} thickness={3} />
        <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
          <Typography variant="h2" sx={{ fontWeight: 700 }}>
            {formatDuration(left)}
          </Typography>
        </Box>
      </Box>
      <Stack direction="row" spacing={1}>
        <Button variant="outlined" onClick={() => setA((c) => ({ ...c, restEndsAt: (c.restEndsAt ?? Date.now()) + 15000 }))}>
          +15초
        </Button>
        <Button variant="contained" onClick={() => setA((c) => ({ ...c, phase: 'set', restEndsAt: undefined }))}>
          바로 시작
        </Button>
      </Stack>
      <Card sx={{ width: '100%' }}>
        <CardContent>
          <Typography variant="overline" color="text.secondary">
            다음
          </Typography>
          <Typography variant="h6">{nextEx.name}</Typography>
          <Typography color="text.secondary">
            세트 {a.setIdx + 1}/{a.plan[a.idx].sets} · 목표 {targetLabel(nextEx)}
          </Typography>
        </CardContent>
      </Card>
    </Stack>
  );
}
