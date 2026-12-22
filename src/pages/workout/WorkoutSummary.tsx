import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import TrophyIcon from '@mui/icons-material/EmojiEventsRounded';
import { byId, progressionName } from '../../data/exercises';
import { currentExercise, formatDuration, unitLabel } from '../../lib/program';
import { getState, type Profile, type SessionLog } from '../../lib/store';

export default function WorkoutSummary({ log, profile, onHome }: { log: SessionLog; profile: Profile | null; onHome: () => void }) {
  const changes = log.levelChanges;
  return (
    <Box sx={{ p: 2, pt: 'calc(24px + env(safe-area-inset-top))', textAlign: 'center' }}>
      <TrophyIcon color="primary" sx={{ fontSize: 72 }} />
      <Typography variant="h4" gutterBottom>
        운동 완료!
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {formatDuration(log.durationSec)} · {log.entries.reduce((n, e) => n + e.sets.length, 0)}세트
      </Typography>
      {changes.length > 0 && (
        <Card sx={{ mb: 2, textAlign: 'left' }}>
          <CardContent>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>단계 변경</Typography>
            {changes.map((c) => {
              const toEx = currentExercise(c.progression, getState().levels, profile);
              return (
                <Typography key={c.progression} sx={{ mb: 0.5 }}>
                  {c.to > c.from ? '🎉 ' : '↘︎ '}
                  {progressionName(c.progression)}: Lv.{c.from} → Lv.{c.to} ({toEx.name})
                </Typography>
              );
            })}
            {changes.some((c) => c.to < c.from) && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                두 번 연속 목표에 못 미친 동작은 한 단계 쉽게 바꿨어요. 자세를 다지고 다시 올라가요.
              </Typography>
            )}
          </CardContent>
        </Card>
      )}
      <Card sx={{ mb: 3, textAlign: 'left' }}>
        <CardContent>
          {log.entries.map((e) => (
            <Stack key={e.exerciseId} direction="row" sx={{ justifyContent: 'space-between', py: 0.5 }}>
              <Typography>{byId(e.exerciseId)?.name}</Typography>
              <Typography color="text.secondary">
                {e.sets.join(' / ')}
                {unitLabel(e.kind)}
              </Typography>
            </Stack>
          ))}
        </CardContent>
      </Card>
      <Button variant="contained" size="large" fullWidth onClick={onHome}>
        홈으로
      </Button>
    </Box>
  );
}
