import { Fragment, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, IconButton, Stack, TextField, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/SendRounded';
import StopIcon from '@mui/icons-material/StopRounded';
import DeleteIcon from '@mui/icons-material/DeleteSweepRounded';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { displayMessages, errorMessage, sendToCoach, type CoachAction } from '../lib/coach';
import { setState, useAppState } from '../lib/store';

const SUGGESTIONS = ['지난 기록 보고 잘하고 있는지 알려줘', '오늘 컨디션이 안 좋아. 어떻게 할까?', '풀업 빨리 늘리는 팁 알려줘', '주 4회로 바꾸고 싶어'];

function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <Fragment key={i}>
            {i > 0 && <br />}
            {parts.map((p, j) => (p.startsWith('**') && p.endsWith('**') ? <b key={j}>{p.slice(2, -2)}</b> : <Fragment key={j}>{p.replace(/^#{1,4}\s/, '')}</Fragment>))}
          </Fragment>
        );
      })}
    </>
  );
}

export default function Coach() {
  const s = useAppState();
  const nav = useNavigate();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState('');
  const [actions, setActions] = useState<CoachAction[]>([]);
  const [error, setError] = useState('');
  const abort = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  const msgs = displayMessages(s.coach);
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs.length, live, busy]);

  const send = async (text: string) => {
    if (!text.trim() || busy) return;
    setInput('');
    setError('');
    setActions([]);
    setBusy(true);
    setLive('');
    abort.current = new AbortController();
    try {
      await sendToCoach(text.trim(), { onText: setLive, onAction: (a) => setActions((xs) => [...xs, a]) }, abort.current.signal);
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError') && !abort.current.signal.aborted) setError(errorMessage(e));
    } finally {
      setBusy(false);
      setLive('');
    }
  };

  if (!s.settings.apiKey) {
    return (
      <Box>
        <PageHeader title="AI 코치" settings />
        <Box sx={{ px: 2 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Claude 코치를 연결해 보세요
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                내 운동 기록을 보고 조언하고, 원하면 단계와 일정을 직접 바꿔 주는 코치예요. 본인 Anthropic API 키가 필요하고, 키는 이 기기에만 저장돼요. 대화한 만큼 API 요금이 나와요.
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button variant="contained" onClick={() => nav('/settings')}>
                  API 키 입력
                </Button>
                <Button href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">
                  키 발급받기
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100dvh - 80px - env(safe-area-inset-bottom))' }}>
      <PageHeader
        title="AI 코치"
        settings
        action={
          msgs.length > 0 && (
            <IconButton aria-label="대화 지우기" disabled={busy} onClick={() => setState({ coach: [] })}>
              <DeleteIcon />
            </IconButton>
          )
        }
      />
      <Stack spacing={1.5} sx={{ flex: 1, px: 2, pb: 2 }}>
        {msgs.length === 0 && !busy && (
          <Box sx={{ py: 2 }}>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              운동, 자세, 루틴에 대해 무엇이든 물어보세요. 기록을 확인하고 답해 드려요.
            </Typography>
            <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
              {SUGGESTIONS.map((q) => (
                <Chip key={q} label={q} variant="outlined" onClick={() => send(q)} sx={{ height: 'auto', py: 1, '& .MuiChip-label': { whiteSpace: 'normal' } }} />
              ))}
            </Stack>
          </Box>
        )}
        {msgs.map((m, i) => (
          <Bubble key={i} role={m.role} text={m.text} />
        ))}
        {busy && (
<Bubble role="assistant" text={live || '생각하는 중…'} dim={!live} />
        )}
        {actions.map((a, i) => (
          <Chip key={i} color="primary" label={`✓ ${a.label}`} sx={{ alignSelf: 'flex-start' }} />
        ))}
        {error && <Alert severity="error">{error}</Alert>}
        <div ref={bottom} />
      </Stack>
      <Stack direction="row" spacing={1} sx={{ position: 'sticky', bottom: 'calc(80px + env(safe-area-inset-bottom))', p: 1.5, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider' }}>
        <TextField
          fullWidth
          size="small"
          multiline
          maxRows={4}
          placeholder="코치에게 물어보기"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send(input);
            }
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 6 } }}
        />
        {busy ? (
          <IconButton color="primary" onClick={() => abort.current?.abort()} aria-label="멈추기">
            <StopIcon />
          </IconButton>
        ) : (
          <IconButton color="primary" disabled={!input.trim()} onClick={() => send(input)} aria-label="보내기">
            <SendIcon />
          </IconButton>
        )}
      </Stack>
    </Box>
  );
}

function Bubble({ role, text, dim }: { role: 'user' | 'assistant'; text: string; dim?: boolean }) {
  const me = role === 'user';
  return (
    <Box
      sx={{
        alignSelf: me ? 'flex-end' : 'flex-start',
        maxWidth: '88%',
        px: 2,
        py: 1.25,
        borderRadius: 4,
        borderBottomRightRadius: me ? 6 : 16,
        borderBottomLeftRadius: me ? 16 : 6,
        bgcolor: me ? 'primary.main' : 'action.hover',
        color: me ? 'primary.contrastText' : 'text.primary',
        opacity: dim ? 0.7 : 1,
        wordBreak: 'break-word',
      }}
    >
      <Typography variant="body2" component="div" sx={{ lineHeight: 1.6 }}>
        <RichText text={text} />
      </Typography>
    </Box>
  );
}
