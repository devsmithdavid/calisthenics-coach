import { useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, Switch, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import PageHeader from '../components/PageHeader';
import { MODELS } from '../lib/models';
import { getState, replaceState, resetAll, setState, useAppState, type AppState, type ModelId } from '../lib/store';

export default function Settings() {
  const s = useAppState();
  const { mode, setMode } = useColorScheme();
  const [key, setKey] = useState(s.settings.apiKey);
  const [msg, setMsg] = useState('');
  const [confirm, setConfirm] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const exportData = () => {
    const data = { ...getState(), settings: { ...getState().settings, apiKey: '' } };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cali-coach-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importData = async (f: File) => {
    try {
      const data = JSON.parse(await f.text()) as AppState;
      if (data.version !== 1 || !Array.isArray(data.history)) throw new Error();
      replaceState({ ...data, settings: { ...data.settings, apiKey: getState().settings.apiKey } });
      setMsg(`불러왔어요. 운동 기록 ${data.history.length}개`);
    } catch {
      setMsg('백업 파일을 읽지 못했어요.');
    }
  };

  return (
    <Box>
      <PageHeader title="설정" back />
      <Stack spacing={2} sx={{ px: 2, pb: 3 }}>
        <Card>
          <CardContent>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>AI 코치 (Claude)</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              API 키는 이 기기의 브라우저에만 저장되고, Anthropic API로만 전송돼요. 백업 파일에도 들어가지 않아요.
            </Typography>
            <TextField fullWidth type="password" label="Anthropic API 키" placeholder="sk-ant-..." value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" sx={{ mb: 1.5 }} />
            <TextField
              select
              fullWidth
              label="모델"
              value={s.settings.model}
              onChange={(e) => setState((st) => ({ settings: { ...st.settings, model: e.target.value as ModelId } }))}
              sx={{ mb: 1.5 }}
            >
              {MODELS.map((m) => (
                <MenuItem key={m.id} value={m.id}>
                  {m.label} · {m.note}
                </MenuItem>
              ))}
            </TextField>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                onClick={() => {
                  setState((st) => ({ settings: { ...st.settings, apiKey: key.trim() } }));
                  setMsg('저장했어요.');
                }}
              >
                저장
              </Button>
              <Button href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">
                키 발급받기
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>화면과 소리</Typography>
            <ToggleButtonGroup exclusive fullWidth size="small" color="primary" value={mode ?? 'system'} onChange={(_, v) => v && setMode(v)} sx={{ mb: 1 }}>
              <ToggleButton value="system">시스템</ToggleButton>
              <ToggleButton value="light">밝게</ToggleButton>
              <ToggleButton value="dark">어둡게</ToggleButton>
            </ToggleButtonGroup>
            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography>타이머 소리</Typography>
              <Switch checked={s.settings.sound} onChange={(e) => setState((st) => ({ settings: { ...st.settings, sound: e.target.checked } }))} />
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>데이터</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              기록은 이 기기에만 저장돼요. 휴대폰을 바꾸거나 브라우저 데이터를 지우기 전에 백업하세요.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
              <Button variant="outlined" onClick={exportData}>
                백업 내보내기
              </Button>
              <Button variant="outlined" onClick={() => file.current?.click()}>
                백업 불러오기
              </Button>
              <Button color="error" onClick={() => setConfirm(true)}>
                모두 초기화
              </Button>
            </Stack>
            <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && void importData(e.target.files[0])} />
          </CardContent>
        </Card>
        {msg && <Alert onClose={() => setMsg('')}>{msg}</Alert>}
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
          캘리 코치 · 개인용 · 운동 중 통증이 있으면 멈추고 전문가와 상담하세요.
        </Typography>
      </Stack>
      <Dialog open={confirm} onClose={() => setConfirm(false)}>
        <DialogTitle>모든 데이터를 지울까요?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">운동 기록, 단계, 설정, 코치 대화가 모두 지워지고 되돌릴 수 없어요.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirm(false)}>취소</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              resetAll();
              location.hash = '#/onboarding';
            }}
          >
            지우기
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
