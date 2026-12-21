import { useEffect, useRef } from 'react';
import { Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { byId } from '../../data/exercises';
import { beep } from '../../lib/feedback';
import { formatDuration, restFor, targetLabel } from '../../lib/program';
import { getState } from '../../lib/store';
import { endRest, type ActiveWorkout, type UpdateWorkout } from '../../lib/workoutSession';
import TimerRing from './TimerRing';
import { useNow } from './useNow';

export default function RestView({ a, setA }: { a: ActiveWorkout; setA: UpdateWorkout }) {
  const now = useNow(true);
  const left = Math.max(0, Math.ceil(((a.restEndsAt ?? 0) - now) / 1000));
  const fired = useRef(false);
  const nextEx = byId(a.plan[a.idx].exerciseId)!;
  const prevIdx = a.setIdx === 0 ? a.idx - 1 : a.idx;
  const restTotal = restFor(byId(a.plan[Math.max(0, prevIdx)].exerciseId)!, getState().profile);

  useEffect(() => {
    if (left >= 1 && left <= 3) beep(1, 660);
    if (left === 0 && !fired.current) {
      fired.current = true;
      beep(2);
      setA(endRest);
    }
  }, [left, setA]);

  return (
    <Stack spacing={3} sx={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Typography variant="h5">휴식</Typography>
      <TimerRing percent={(left / restTotal) * 100} size={220} label={formatDuration(left)} />
      <Stack direction="row" spacing={1}>
        <Button variant="outlined" onClick={() => setA((c) => ({ ...c, restEndsAt: (c.restEndsAt ?? Date.now()) + 15000 }))}>
          +15초
        </Button>
        <Button variant="contained" onClick={() => setA(endRest)}>
          바로 시작
        </Button>
      </Stack>
      <Card sx={{ width: '100%', border: 'none', bgcolor: 'surfaceContainer' }}>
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
