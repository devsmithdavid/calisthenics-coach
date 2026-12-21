import { Box, CircularProgress, Typography } from '@mui/material';

export default function TimerRing({ percent, size, label }: { percent: number; size: number; label: string | number }) {
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <CircularProgress variant="determinate" value={percent} size={size} thickness={3} />
      <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
        <Typography variant="h2" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {label}
        </Typography>
      </Box>
    </Box>
  );
}
