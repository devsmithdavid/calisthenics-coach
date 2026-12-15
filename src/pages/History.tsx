import { useMemo, useState } from 'react';
import { Box, Card, CardContent, Chip, IconButton, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import MoreIcon from '@mui/icons-material/MoreVertRounded';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/PageHeader';
import { byId, PROGRESSIONS, progressionExercises, type ProgressionId } from '../data/exercises';
import { dayKey, formatDuration, startOfWeek } from '../lib/program';
import { setState, useAppState } from '../lib/store';

function useChartColors() {
  const { mode, systemMode } = useColorScheme();
  const dark = (mode === 'system' ? systemMode : mode) === 'dark';
  return dark
    ? { mark: '#53DBC9', grid: '#2B3331', axis: '#BEC9C6', surface: '#1A2120', text: '#DDE4E1' }
    : { mark: '#006A60', grid: '#E3ECE9', axis: '#3F4947', surface: '#FFFFFF', text: '#161D1C' };
}

export default function History() {
  const s = useAppState();
  const c = useChartColors();
  const [prog, setProg] = useState<ProgressionId>('push');
  const [menu, setMenu] = useState<{ el: HTMLElement; id: string } | null>(null);

  const weekly = useMemo(() => {
    const start = startOfWeek(new Date());
    return Array.from({ length: 8 }, (_, i) => {
      const w = new Date(start);
      w.setDate(start.getDate() - (7 - i) * 7);
      const end = new Date(w);
      end.setDate(w.getDate() + 7);
      const n = s.history.filter((h) => {
        const d = new Date(h.date);
        return d >= w && d < end;
      }).length;
      return { week: `${w.getMonth() + 1}/${w.getDate()}`, n };
    });
  }, [s.history]);

  const levelSeries = useMemo(() => {
    const pts: { date: string; level: number; name: string }[] = [];
    for (const h of s.history) {
      const e = h.entries.find((x) => x.progression === prog);
      if (e) pts.push({ date: dayKey(new Date(h.date)).slice(5).replace('-', '/'), level: e.level, name: byId(e.exerciseId)?.name ?? '' });
    }
    return pts.slice(-30);
  }, [s.history, prog]);
  const maxLevel = progressionExercises(prog).length;

  const tooltipStyle = { background: c.surface, border: `1px solid ${c.grid}`, borderRadius: 12, color: c.text, fontSize: 13 };

  return (
    <Box>
      <PageHeader title="기록" settings />
      <Stack spacing={2} sx={{ px: 2, pb: 2 }}>
        <Card>
          <CardContent>
            <Typography sx={{ fontWeight: 700 }}>주간 운동 횟수</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              최근 8주 · 목표 주 {s.profile?.trainingDays.length ?? 3}회
            </Typography>
            <Box sx={{ height: 180 }}>
              <ResponsiveContainer>
                <BarChart data={weekly} margin={{ top: 8, right: 4, left: -28, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={c.grid} />
                  <XAxis dataKey="week" tick={{ fill: c.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: c.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: c.grid, opacity: 0.5 }} contentStyle={tooltipStyle} formatter={(v) => [`${v}회`, '운동']} labelFormatter={(l) => `${l} 주`} />
                  <Bar dataKey="n" fill={c.mark} radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>단계 변화</Typography>
            <Stack direction="row" spacing={1} sx={{ mb: 1.5, overflowX: 'auto', pb: 0.5 }}>
              {PROGRESSIONS.map((p) => (
                <Chip key={p.id} label={p.short} color={prog === p.id ? 'primary' : 'default'} variant={prog === p.id ? 'filled' : 'outlined'} onClick={() => setProg(p.id)} />
              ))}
            </Stack>
            {levelSeries.length < 2 ? (
              <Typography color="text.secondary" variant="body2" sx={{ py: 4, textAlign: 'center' }}>
                운동을 두 번 이상 기록하면 그래프가 나와요.
              </Typography>
            ) : (
              <Box sx={{ height: 180 }}>
                <ResponsiveContainer>
                  <LineChart data={levelSeries} margin={{ top: 8, right: 8, left: -28, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke={c.grid} />
                    <XAxis dataKey="date" tick={{ fill: c.axis, fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={16} />
                    <YAxis domain={[1, maxLevel]} allowDecimals={false} tick={{ fill: c.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v, _n, item) => [`Lv.${v} ${(item.payload as { name: string }).name}`, '']} separator="" />
                    <Line type="stepAfter" dataKey="level" stroke={c.mark} strokeWidth={2} dot={{ r: 4, fill: c.mark, stroke: c.surface, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            )}
          </CardContent>
        </Card>

        <Typography sx={{ fontWeight: 700, px: 0.5 }}>지난 운동</Typography>
        {s.history.length === 0 && (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            아직 기록이 없어요. 첫 운동을 시작해 보세요!
          </Typography>
        )}
        {[...s.history].reverse().map((h) => {
          const d = new Date(h.date);
          return (
            <Card key={h.id}>
              <CardContent>
                <Stack direction="row" sx={{ alignItems: 'center', mb: 1 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 600 }}>
                      {d.getMonth() + 1}월 {d.getDate()}일 · 세션 {h.template}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatDuration(h.durationSec)}
                      {h.feeling ? ` · ${['', '힘들었어요', '적당했어요', '쉬웠어요'][h.feeling]}` : ''}
                    </Typography>
                  </Box>
                  <IconButton size="small" onClick={(e) => setMenu({ el: e.currentTarget, id: h.id })} aria-label="더보기">
                    <MoreIcon />
                  </IconButton>
                </Stack>
                {h.entries.map((e) => (
                  <Stack key={e.exerciseId} direction="row" sx={{ justifyContent: 'space-between', py: 0.25 }}>
                    <Typography variant="body2">{byId(e.exerciseId)?.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {e.sets.join(' / ')}
                      {e.kind === 'hold' ? '초' : '회'}
                    </Typography>
                  </Stack>
                ))}
                {h.levelChanges.length > 0 && (
                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', rowGap: 1 }}>
                    {h.levelChanges.map((lc) => (
                      <Chip key={lc.progression} size="small" color={lc.to > lc.from ? 'primary' : 'default'} label={`${PROGRESSIONS.find((p) => p.id === lc.progression)?.short} Lv.${lc.from}→${lc.to}`} />
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          );
        })}
      </Stack>
      <Menu anchorEl={menu?.el} open={!!menu} onClose={() => setMenu(null)}>
        <MenuItem
          onClick={() => {
            if (menu) setState((st) => ({ history: st.history.filter((h) => h.id !== menu.id) }));
            setMenu(null);
          }}
          sx={{ color: 'error.main' }}
        >
          이 기록 삭제
        </MenuItem>
      </Menu>
    </Box>
  );
}
