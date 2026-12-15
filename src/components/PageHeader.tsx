import { Box, IconButton, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded';
import SettingsIcon from '@mui/icons-material/SettingsRounded';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PageHeader({ title, back, action, settings }: { title: string; back?: boolean; action?: ReactNode; settings?: boolean }) {
  const nav = useNavigate();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, pt: 'calc(16px + env(safe-area-inset-top))', pb: 1 }}>
      {back && (
        <IconButton edge="start" onClick={() => nav(-1)} aria-label="뒤로">
          <ArrowBackIcon />
        </IconButton>
      )}
      <Typography variant="h5" sx={{ flex: 1 }}>
        {title}
      </Typography>
      {action}
      {settings && (
        <IconButton onClick={() => nav('/settings')} aria-label="설정">
          <SettingsIcon />
        </IconButton>
      )}
    </Box>
  );
}
