import { Box, Button, Card, CardContent, Chip, Divider, IconButton, Stack, Switch, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import UpIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import DownIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { PROGRESSIONS } from '../data/exercises';
import { availableExercises, currentExercise, DAY_LABELS, DAY_ORDER, nextAvailable, planSession, prevAvailable, targetLabel } from '../lib/program';
import { setLevel, setState, useAppState, type Goal } from '../lib/store';

const GOAL_LABEL: Record<Goal, string> = { strength: '근력', muscle: '근육', skill: '기술', fitness: '기초 체력' };

export default function Program() {
  const s = useAppState();
  const nav = useNavigate();
  const profile = s.profile!;
  const update = (p: Partial<typeof profile>) => setState({ profile: { ...profile, ...p } });

  return (
    <Box>
      <PageHeader title="프로그램" settings />
      <Stack spacing={2} sx={{ px: 2, pb: 2 }}>
        <Card>
          <CardContent>
            <Typography sx={{ fontWeight: 700, mb: 1.5 }}>일정</Typography>
            <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}>
              {DAY_ORDER.map((d) => {
                const on = profile.trainingDays.includes(d);
                return (
                  <Chip
                    key={d}
                    label={DAY_LABELS[d]}
                    color={on ? 'primary' : 'default'}
                    variant={on ? 'filled' : 'outlined'}
                    onClick={() => {
                      const days = on ? profile.trainingDays.filter((x) => x !== d) : [...profile.trainingDays, d];
                      if (days.length > 0) update({ trainingDays: days.sort() });
                    }}
                    sx={{ height: 48, flex: 1, minWidth: 0, borderRadius: '24px', '& .MuiChip-label': { px: 0 } }}
                  />
                );
              })}
            </Stack>
            <ToggleButtonGroup exclusive fullWidth size="small" color="primary" value={profile.sessionMinutes} onChange={(_, v) => v && update({ sessionMinutes: v })} sx={{ mb: 2 }}>
              <ToggleButton value={20}>20분</ToggleButton>
              <ToggleButton value={30}>30분</ToggleButton>
              <ToggleButton value={45}>45분</ToggleButton>
            </ToggleButtonGroup>
            <ToggleButtonGroup exclusive fullWidth size="small" color="primary" value={profile.goal} onChange={(_, v) => v && update({ goal: v })} sx={{ mb: 1 }}>
              {(Object.keys(GOAL_LABEL) as Goal[]).map((g) => (
                <ToggleButton key={g} value={g}>
                  {GOAL_LABEL[g]}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography>철봉 있음</Typography>
              <Switch checked={profile.equipment.bar} onChange={(e) => update({ equipment: { ...profile.equipment, bar: e.target.checked } })} />
            </Stack>
            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography>평행봉 있음</Typography>
              <Switch checked={profile.equipment.parallel} onChange={(e) => update({ equipment: { ...profile.equipment, parallel: e.target.checked } })} />
            </Stack>
          </CardContent>
        </Card>

        {(['A', 'B'] as const).map((t) => (
          <Card key={t}>
            <CardContent>
              <Stack direction="row" sx={{ alignItems: 'center', mb: 1 }}>
                <Typography sx={{ fontWeight: 700, flex: 1 }}>세션 {t}</Typography>
                {s.nextTemplate === t && <Chip size="small" color="primary" label="다음 운동" />}
              </Stack>
              {planSession(s, t).map((p) => (
                <Stack key={p.exercise.id} direction="row" sx={{ py: 0.75, cursor: 'pointer' }} onClick={() => nav(`/library/${p.exercise.id}`)}>
                  <Typography sx={{ flex: 1 }}>{p.exercise.name}</Typography>
                  <Typography color="text.secondary" variant="body2">
                    {p.sets}세트 × {targetLabel(p.exercise)}
                  </Typography>
                </Stack>
              ))}
            </CardContent>
          </Card>
        ))}

        <Card>
          <CardContent>
            <Typography sx={{ fontWeight: 700 }}>단계 직접 조정</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              보통은 자동으로 올라가요. 너무 쉽거나 어려우면 여기서 바꾸세요.
            </Typography>
            {PROGRESSIONS.map((p, i) => {
              const ex = currentExercise(p.id, s.levels, profile);
              const list = availableExercises(p.id, profile);
              const pos = list.findIndex((e) => e.id === ex.id);
              const up = nextAvailable(p.id, ex.level, profile);
              const down = prevAvailable(p.id, ex.level, profile);
              return (
                <Box key={p.id}>
                  {i > 0 && <Divider />}
                  <Stack direction="row" sx={{ alignItems: 'center', py: 1 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {p.short} · {pos + 1}/{list.length}단계
                      </Typography>
                      <Typography sx={{ fontWeight: 600 }}>{ex.name}</Typography>
                    </Box>
                    <IconButton disabled={!down} onClick={() => down && setLevel(p.id, down.level)} aria-label="쉽게">
                      <DownIcon />
                    </IconButton>
                    <IconButton disabled={!up} onClick={() => up && setLevel(p.id, up.level)} aria-label="어렵게">
                      <UpIcon />
                    </IconButton>
                  </Stack>
                </Box>
              );
            })}
          </CardContent>
        </Card>
        <Button onClick={() => nav('/onboarding')}>수준 진단 다시 하기</Button>
      </Stack>
    </Box>
  );
}
