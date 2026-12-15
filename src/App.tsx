import { Box, BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import TodayIcon from '@mui/icons-material/TodayRounded';
import ListIcon from '@mui/icons-material/FormatListBulletedRounded';
import BookIcon from '@mui/icons-material/MenuBookRounded';
import ChartIcon from '@mui/icons-material/InsightsRounded';
import ChatIcon from '@mui/icons-material/AutoAwesomeRounded';
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from './lib/store';
import Onboarding from './pages/Onboarding';
import Today from './pages/Today';
import Workout from './pages/Workout';
import Program from './pages/Program';
import Library from './pages/Library';
import ExerciseDetail from './pages/ExerciseDetail';
import Settings from './pages/Settings';

const History = lazy(() => import('./pages/History'));
const Coach = lazy(() => import('./pages/Coach'));

const TABS = [
  { path: '/', label: '오늘', icon: <TodayIcon /> },
  { path: '/program', label: '프로그램', icon: <ListIcon /> },
  { path: '/library', label: '운동 사전', icon: <BookIcon /> },
  { path: '/history', label: '기록', icon: <ChartIcon /> },
  { path: '/coach', label: '코치', icon: <ChatIcon /> },
];

export default function App() {
  const { profile } = useAppState();
  const loc = useLocation();
  const nav = useNavigate();

  if (!profile && loc.pathname !== '/onboarding') return <Navigate to="/onboarding" replace />;

  const hideNav = loc.pathname.startsWith('/workout') || loc.pathname === '/onboarding';
  const tab = TABS.findIndex((t) => (t.path === '/' ? loc.pathname === '/' : loc.pathname.startsWith(t.path)));

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto', minHeight: '100dvh', pb: hideNav ? 0 : 'calc(80px + env(safe-area-inset-bottom))' }}>
      <Suspense fallback={null}>
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/" element={<Today />} />
        <Route path="/workout" element={<Workout />} />
        <Route path="/program" element={<Program />} />
        <Route path="/library" element={<Library />} />
        <Route path="/library/:id" element={<ExerciseDetail />} />
        <Route path="/history" element={<History />} />
        <Route path="/coach" element={<Coach />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      {!hideNav && (
        <Paper elevation={0} sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, borderTop: 1, borderColor: 'divider', pb: 'env(safe-area-inset-bottom)', zIndex: 10 }}>
          <BottomNavigation showLabels value={tab === -1 ? false : tab} onChange={(_, v) => nav(TABS[v].path)} sx={{ maxWidth: 640, mx: 'auto', height: 72, bgcolor: 'transparent', '& .MuiBottomNavigationAction-label, & .MuiBottomNavigationAction-label.Mui-selected': { fontSize: '0.75rem', whiteSpace: 'nowrap' }, '& .MuiBottomNavigationAction-root': { minWidth: 0, px: 0.5 } }}>
            {TABS.map((t) => (
              <BottomNavigationAction key={t.path} label={t.label} icon={t.icon} />
            ))}
          </BottomNavigation>
        </Paper>
      )}
    </Box>
  );
}
