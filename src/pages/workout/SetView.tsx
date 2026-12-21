import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Box, Button, Card, CardContent, Chip, IconButton, Stack, Typography } from '@mui/material';
import InfoIcon from '@mui/icons-material/InfoOutlined';
import AddIcon from '@mui/icons-material/AddRounded';
import RemoveIcon from '@mui/icons-material/RemoveRounded';
import SkipIcon from '@mui/icons-material/SkipNextRounded';
import { byId, progressionName } from '../../data/exercises';
import { beep, unlockAudio } from '../../lib/feedback';
import { targetLabel, unitLabel } from '../../lib/program';
import { lastResult, type ActiveWorkout } from '../../lib/workoutSession';
import TimerRing from './TimerRing';
import { useNow } from './useNow';

export default function SetView({ a, onDone, onInfo }: { a: ActiveWorkout; onDone: (v: number | null) => void; onInfo: () => void }) {
  const ex = byId(a.plan[a.idx].exerciseId)!;
  const sets = a.plan[a.idx].sets;
  const prev = useMemo(() => lastResult(ex.id), [ex.id]);
  const thisSession = a.results[a.idx];
  const initial = thisSession[a.setIdx - 1] ?? prev?.[a.setIdx] ?? ex.range[0];
  const [value, setValue] = useState(initial);
  const unit = unitLabel(ex.kind);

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

  const startTimer = () => {
    unlockAudio();
    beep(1, 660);
    beeped.current = false;
    setStartAt(Date.now());
  };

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
      <Card sx={{ bgcolor: 'surfaceContainer', border: 'none' }}>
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
            <TimerRing percent={Math.min(100, (elapsed / ex.range[1]) * 100)} size={200} label={elapsed} />
            <Typography color="text.secondary">목표 {ex.range[0]}~{ex.range[1]}초</Typography>
          </Stack>
        ) : (
          <ValueStepper value={value} setValue={setValue} caption={`${unit}${ex.perSide ? ' (각 쪽)' : ''}`} />
        )}
      </Box>

      <Stack spacing={1}>
        {ex.kind === 'hold' ? (
          startAt === null ? (
            <>
              <Button variant="contained" size="large" onClick={startTimer}>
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

function ValueStepper({ value, setValue, caption }: { value: number; setValue: Dispatch<SetStateAction<number>>; caption: string }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center' }} spacing={3}>
      <IconButton size="large" onClick={() => setValue((v) => Math.max(0, v - 1))} sx={{ bgcolor: 'secondaryContainer', color: 'onSecondaryContainer', width: 64, height: 64 }} aria-label="줄이기">
        <RemoveIcon fontSize="large" />
      </IconButton>
      <Box sx={{ textAlign: 'center', minWidth: 110 }}>
        <Typography variant="h1" sx={{ fontSize: '5rem', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
          {value}
        </Typography>
        <Typography color="text.secondary">{caption}</Typography>
      </Box>
      <IconButton size="large" onClick={() => setValue((v) => v + 1)} sx={{ bgcolor: 'secondaryContainer', color: 'onSecondaryContainer', width: 64, height: 64 }} aria-label="늘리기">
        <AddIcon fontSize="large" />
      </IconButton>
    </Stack>
  );
}
