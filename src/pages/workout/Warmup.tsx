import { Box, Button, Card, CardContent, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { WARMUP } from '../../data/exercises';
import { unlockAudio } from '../../lib/feedback';
import type { ActiveWorkout, UpdateWorkout } from '../../lib/workoutSession';

export default function Warmup({ a, setA }: { a: ActiveWorkout; setA: UpdateWorkout }) {
  const toggle = (index: number, checked: boolean) => setA((c) => ({ ...c, warmup: c.warmup.map((v, i) => (i === index ? checked : v)) }));
  const start = () => {
    unlockAudio();
    setA((c) => ({ ...c, phase: 'set' }));
  };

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
              control={<Checkbox checked={a.warmup[i]} onChange={(e) => toggle(i, e.target.checked)} />}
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
      <Button variant="contained" size="large" onClick={start}>
        {a.warmup.every(Boolean) ? '본 운동 시작' : '워밍업 끝내고 시작'}
      </Button>
    </Stack>
  );
}
