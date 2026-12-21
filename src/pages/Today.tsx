import { Box, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import PlayIcon from '@mui/icons-material/PlayArrowRounded';
import FireIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import CheckIcon from '@mui/icons-material/CheckRounded';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { PROGRESSIONS } from '../data/exercises';
import { currentExercise, DAY_LABELS, dayKey, planSession, startOfWeek, targetLabel, weekStreak } from '../lib/program';
import { loadActive, useAppState } from '../lib/store';

export default function Today() {
  const s = useAppState();
  const nav = useNavigate();
  const profile = s.profile!;
  const now = new Date();
  const todayKey = dayKey(now);
  const doneToday = s.history.some((h) => dayKey(new Date(h.date)) === todayKey);
  const isTrainingDay = profile.trainingDays.includes(now.getDay());
  const plan = planSession(s, s.nextTemplate);
  const streak = weekStreak(s.history, profile);
  const active = loadActive<{ template: string }>();

  const week = startOfWeek(now);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(week);
    d.setDate(week.getDate() + i);
    return d;
  });
  const doneKeys = new Set(s.history.map((h) => dayKey(new Date(h.date))));
  const thisWeekCount = weekDays.filter((d) => doneKeys.has(dayKey(d))).length;

  const totalMin = Math.round(plan.reduce((a, p) => a + p.sets * (p.exercise.restSec + 40), 0) / 60) + 5;

  return (
    <Box>
      <PageHeader title={`${now.getMonth() + 1}월 ${now.getDate()}일 ${DAY_LABELS[now.getDay()]}요일`} settings />
      <Stack spacing={2} sx={{ px: 2 }}>
        <Card sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', border: 'none', borderRadius: '28px' }}>
          <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
            <Typography variant="overline">
              {doneToday ? '오늘 운동 완료' : isTrainingDay ? '오늘의 운동' : '오늘은 휴식일'}
            </Typography>
            <Typography variant="h5" sx={{ mb: 1 }}>
              {doneToday ? '잘했어요! 푹 쉬세요' : `세션 ${s.nextTemplate} · 약 ${totalMin}분`}
            </Typography>
            {!doneToday && (
              <Stack spacing={0.5} sx={{ mb: 2 }}>
                {plan.map((p) => (
                  <Typography key={p.exercise.id} variant="body2">
                    {p.exercise.name} · {p.sets}세트 × {targetLabel(p.exercise)}
                  </Typography>
                ))}
              </Stack>
            )}
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayIcon />}
              onClick={() => nav('/workout')}
              sx={{ bgcolor: 'background.paper', color: 'primary.main', '&:hover': { bgcolor: 'background.default' } }}
            >
              {active ? '이어서 하기' : doneToday ? '한 번 더 하기' : isTrainingDay ? '운동 시작' : '그래도 운동하기'}
            </Button>
          </CardContent>
        </Card>

        <Card sx={{ borderColor: 'transparent', bgcolor: 'surfaceContainerLow' }}>
          <CardContent>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="subtitle1" component="h2">이번 주</Typography>
              <Chip size="small" icon={<FireIcon />} label={streak > 0 ? `${streak}주 연속 달성` : `${thisWeekCount}/${profile.trainingDays.length}회`} color={streak > 0 ? 'primary' : 'default'} />
            </Stack>
            <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
              {weekDays.map((d) => {
                const k = dayKey(d);
                const done = doneKeys.has(k);
                const planned = profile.trainingDays.includes(d.getDay());
                const isToday = k === todayKey;
                return (
                  <Stack key={k} sx={{ alignItems: 'center' }} spacing={0.5}>
                    <Typography variant="caption" color={isToday ? 'primary' : 'text.secondary'} sx={{ fontWeight: isToday ? 700 : 400 }}>
                      {DAY_LABELS[d.getDay()]}
                    </Typography>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: done ? 'primary.main' : 'transparent',
                        color: done ? 'primary.contrastText' : 'text.secondary',
                        border: planned && !done ? 2 : 1,
                        borderColor: planned ? 'primary.main' : 'divider',
                        borderStyle: planned || done ? 'solid' : 'dashed',
                      }}
                    >
                      {done ? <CheckIcon fontSize="small" /> : <Typography variant="body2">{d.getDate()}</Typography>}
                    </Box>
                  </Stack>
                );
              })}
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ borderColor: 'transparent', bgcolor: 'surfaceContainerLow' }}>
          <CardContent>
            <Typography variant="subtitle1" component="h2" sx={{ mb: 1.5 }}>지금 단계</Typography>
            <Stack spacing={1.5}>
              {PROGRESSIONS.map((p) => {
                const lvl = s.levels[p.id].level;
                return (
                  <Stack key={p.id} direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ width: 64 }}>
                      {p.short}
                    </Typography>
                    <Typography variant="body2" sx={{ flex: 1, fontWeight: 500 }}>
                      {currentExercise(p.id, s.levels, profile).name}
                    </Typography>
                    <Chip size="small" variant="outlined" label={`Lv.${lvl}`} />
                  </Stack>
                );
              })}
            </Stack>
            <Button sx={{ mt: 1, ml: -2.5 }} onClick={() => nav('/program')}>
              프로그램 전체 보기
            </Button>
          </CardContent>
        </Card>

        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', pb: 2 }}>
          총 {s.history.length}회 운동 완료
        </Typography>
      </Stack>
    </Box>
  );
}
