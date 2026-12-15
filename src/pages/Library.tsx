import { useState } from 'react';
import { Box, Card, CardActionArea, Chip, Stack, Tab, Tabs, Typography } from '@mui/material';
import LockIcon from '@mui/icons-material/LockOutlined';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { EQUIPMENT_LABEL, PROGRESSIONS, progressionExercises, type ProgressionId } from '../data/exercises';
import { currentExercise, isAvailable, targetLabel } from '../lib/program';
import { useAppState } from '../lib/store';

export default function Library() {
  const s = useAppState();
  const nav = useNavigate();
  const [tab, setTab] = useState<ProgressionId>(() => (sessionStorage.getItem('lib.tab') as ProgressionId) || 'push');
  const prog = PROGRESSIONS.find((p) => p.id === tab)!;
  const cur = currentExercise(tab, s.levels, s.profile);

  return (
    <Box>
      <PageHeader title="운동 사전" settings />
      <Tabs
        value={tab}
        onChange={(_, v) => {
          setTab(v);
          sessionStorage.setItem('lib.tab', v);
        }}
        variant="scrollable"
        scrollButtons={false}
        sx={{ px: 1 }}
      >
        {PROGRESSIONS.map((p) => (
          <Tab key={p.id} value={p.id} label={p.short} />
        ))}
      </Tabs>
      <Box sx={{ px: 2, py: 2 }}>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {prog.description} 위에서 아래로 갈수록 어려워져요.
        </Typography>
        <Stack spacing={1.5}>
          {progressionExercises(tab).map((ex) => {
            const ok = isAvailable(ex, s.profile);
            const isCur = ex.id === cur.id;
            const done = ex.level < cur.level;
            return (
              <Card key={ex.id} sx={{ borderColor: isCur ? 'primary.main' : 'divider', borderWidth: isCur ? 2 : 1, opacity: ok ? 1 : 0.6 }}>
                <CardActionArea onClick={() => nav(`/library/${ex.id}`)} sx={{ p: 2 }}>
                  <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '12px',
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: isCur || done ? 'primary.main' : 'action.selected',
                        color: isCur || done ? 'primary.contrastText' : 'text.primary',
                        fontWeight: 700,
                      }}
                    >
                      {ex.level}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 600 }}>{ex.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {targetLabel(ex)}
                      </Typography>
                    </Box>
                    {isCur && <Chip size="small" color="primary" label="지금 단계" />}
                    {!ok && <Chip size="small" icon={<LockIcon />} label={EQUIPMENT_LABEL[ex.equipment]} />}
                  </Stack>
                </CardActionArea>
              </Card>
            );
          })}
        </Stack>
      </Box>
    </Box>
  );
}
