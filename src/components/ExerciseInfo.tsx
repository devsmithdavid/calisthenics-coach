import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import YouTubeIcon from '@mui/icons-material/YouTube';
import type { Exercise } from '../data/exercises';
import { EQUIPMENT_LABEL } from '../data/exercises';
import { targetLabel } from '../lib/program';

export function videoUrl(ex: Exercise) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.nameEn + ' form tutorial')}`;
}

export default function ExerciseInfo({ ex }: { ex: Exercise }) {
  return (
    <Stack spacing={2}>
      <Typography color="text.secondary">{ex.summary}</Typography>
      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
        <Chip size="small" label={`목표 ${targetLabel(ex)}`} color="primary" />
        <Chip size="small" variant="outlined" label={EQUIPMENT_LABEL[ex.equipment]} />
        <Chip size="small" variant="outlined" label={`휴식 ${ex.restSec}초`} />
      </Stack>
      <Box>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>하는 방법</Typography>
        <Stack component="ol" spacing={1} sx={{ m: 0, pl: 2.5 }}>
          {ex.steps.map((s, i) => (
            <Typography component="li" key={i}>
              {s}
            </Typography>
          ))}
        </Stack>
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>자세 포인트</Typography>
        <Stack component="ul" spacing={0.5} sx={{ m: 0, pl: 2.5 }}>
          {ex.cues.map((s, i) => (
            <Typography component="li" key={i}>
              {s}
            </Typography>
          ))}
        </Stack>
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>흔한 실수</Typography>
        <Stack component="ul" spacing={0.5} sx={{ m: 0, pl: 2.5 }}>
          {ex.mistakes.map((s, i) => (
            <Typography component="li" key={i} color="text.secondary">
              {s}
            </Typography>
          ))}
        </Stack>
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>주로 쓰는 근육</Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
          {ex.muscles.map((m) => (
            <Chip key={m} size="small" label={m} />
          ))}
        </Stack>
      </Box>
      <Button variant="outlined" startIcon={<YouTubeIcon />} href={videoUrl(ex)} target="_blank" rel="noreferrer">
        영상으로 자세 보기
      </Button>
    </Stack>
  );
}
