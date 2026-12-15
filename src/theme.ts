import { createTheme } from '@mui/material/styles';

// Material 3 느낌의 테마 (시드 색: 틸 그린)
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#006A60', contrastText: '#FFFFFF' },
        secondary: { main: '#4A635F' },
        error: { main: '#BA1A1A' },
        background: { default: '#F4FBF8', paper: '#FFFFFF' },
        text: { primary: '#161D1C', secondary: '#3F4947' },
        divider: '#DAE5E1',
      },
    },
    dark: {
      palette: {
        primary: { main: '#53DBC9', contrastText: '#003731' },
        secondary: { main: '#B1CCC6' },
        error: { main: '#FFB4AB' },
        background: { default: '#0E1513', paper: '#1A2120' },
        text: { primary: '#DDE4E1', secondary: '#BEC9C6' },
        divider: '#2B3331',
      },
    },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Pretendard Variable", Pretendard, Roboto, "Noto Sans KR", system-ui, sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 999, paddingInline: 20 } }, defaultProps: { disableElevation: true } },
    MuiCard: { defaultProps: { variant: 'outlined' }, styleOverrides: { root: { borderRadius: 20 } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiFab: { styleOverrides: { root: { borderRadius: 16, boxShadow: 'none' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 28 } } },
  },
});
