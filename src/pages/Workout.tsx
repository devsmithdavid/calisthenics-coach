import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/CloseRounded';
import { useNavigate } from 'react-router-dom';
import ExerciseInfo from '../components/ExerciseInfo';
import { byId } from '../data/exercises';
import { beep, keepAwake, unlockAudio } from '../lib/feedback';
import { clearActive, getState, loadActive, saveActive, setState, useAppState, type SessionLog } from '../lib/store';
import { advanceWorkout, newActive, summarizeWorkout, type ActiveWorkout } from '../lib/workoutSession';
import RestView from './workout/RestView';
import SetView from './workout/SetView';
import Warmup from './workout/Warmup';
import WorkoutSummary from './workout/WorkoutSummary';

export default function Workout() {
  const nav = useNavigate();
  const { profile } = useAppState();
  const [a, setA] = useState<ActiveWorkout>(() => loadActive<ActiveWorkout>() ?? newActive());
  const [info, setInfo] = useState(false);
  const [quit, setQuit] = useState(false);
  const [saved, setSaved] = useState<SessionLog | null>(null);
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

  const goHome = () => nav('/', { replace: true });

  const advance = (value: number | null) => {
    unlockAudio();
    setA((cur) => advanceWorkout(cur, value, profile));
  };

  const discard = () => {
    clearActive();
    goHome();
  };

  const save = () => {
    const s = getState();
    const { log, levels } = summarizeWorkout(a, s, feeling);
    setState({ history: [...s.history, log], levels, nextTemplate: a.template === 'A' ? 'B' : 'A' });
    clearActive();
    setSaved(log);
    if (log.levelChanges.some((c) => c.to > c.from)) beep(3, 1046);
  };

  if (saved) return <WorkoutSummary log={saved} profile={profile} onHome={goHome} />;

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" sx={{ alignItems: 'center', px: 1, pt: 'calc(8px + env(safe-area-inset-top))' }}>
        <IconButton onClick={() => setQuit(true)} aria-label="운동 끝내기">
          <CloseIcon />
        </IconButton>
        <Box sx={{ flex: 1, px: 1 }}>
          <LinearProgress variant="determinate" value={(doneSets / totalSets) * 100} sx={{ height: 8, borderRadius: '4px' }} />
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
            <Button variant="contained" size="large" onClick={save}>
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
          <Button color="error" onClick={discard}>
            저장 안 함
          </Button>
          <Button onClick={() => setQuit(false)}>계속하기</Button>
          <Button variant="contained" disabled={doneSets === 0} onClick={save}>
            저장하고 끝내기
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
