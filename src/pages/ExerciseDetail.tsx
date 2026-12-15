import { Box, Button, Typography } from '@mui/material';
import { Navigate, useParams } from 'react-router-dom';
import ExerciseInfo from '../components/ExerciseInfo';
import PageHeader from '../components/PageHeader';
import { byId, progressionName } from '../data/exercises';
import { currentExercise, isAvailable } from '../lib/program';
import { setLevel, useAppState } from '../lib/store';

export default function ExerciseDetail() {
  const { id } = useParams();
  const s = useAppState();
  const ex = byId(id ?? '');
  if (!ex) return <Navigate to="/library" replace />;
  const cur = currentExercise(ex.progression, s.levels, s.profile);
  const ok = isAvailable(ex, s.profile);

  return (
    <Box>
      <PageHeader title={ex.name} back />
      <Box sx={{ px: 2, pb: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {progressionName(ex.progression)} · {ex.level}단계
        </Typography>
        <ExerciseInfo ex={ex} />
        <Box sx={{ mt: 2 }}>
          {cur.id === ex.id ? (
            <Typography color="primary" sx={{ fontWeight: 600, textAlign: 'center' }}>
              지금 이 단계로 운동하고 있어요
            </Typography>
          ) : (
            <Button fullWidth variant="contained" disabled={!ok} onClick={() => setLevel(ex.progression, ex.level)}>
              {ok ? '이 단계로 운동하기' : '장비가 필요해요 (프로그램 탭에서 장비 설정)'}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}
