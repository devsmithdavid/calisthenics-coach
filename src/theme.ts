import { createTheme } from '@mui/material/styles';

// M3 표면·container 단계를 팔레트에 더한다. sx 에서 bgcolor: 'surfaceContainer' 처럼 쓴다.
interface M3Roles {
  primaryContainer: string;
  onPrimaryContainer: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  outline: string;
}
declare module '@mui/material/styles' {
  interface Palette extends M3Roles {}
  interface PaletteOptions extends Partial<M3Roles> {}
}

const focusRing = { outline: '3px solid var(--mui-palette-primary-main)', outlineOffset: 2 };

// Material 3 테마 (시드 색: 틸 그린)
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
        primaryContainer: '#9EF2E4',
        onPrimaryContainer: '#00201C',
        secondaryContainer: '#CCE8E2',
        onSecondaryContainer: '#06201C',
        surfaceContainerLow: '#EFF5F2',
        surfaceContainer: '#E9EFED',
        surfaceContainerHigh: '#E3EAE7',
        outline: '#6F7977',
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
        primaryContainer: '#005048',
        onPrimaryContainer: '#9EF2E4',
        secondaryContainer: '#334B47',
        onSecondaryContainer: '#CCE8E2',
        surfaceContainerLow: '#161D1C',
        surfaceContainer: '#1A2120',
        surfaceContainerHigh: '#252B2A',
        outline: '#899390',
      },
    },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Pretendard Variable", Pretendard, Roboto, "Noto Sans KR", system-ui, sans-serif',
    // M3 글자 단계: display·headline·title·body·label
    h1: { fontSize: '3.5625rem', lineHeight: 1.12, fontWeight: 700 },
    h2: { fontSize: '2.8125rem', lineHeight: 1.16, fontWeight: 700 },
    h3: { fontSize: '2.25rem', lineHeight: 1.22, fontWeight: 700 },
    h4: { fontSize: '1.75rem', lineHeight: 1.29, fontWeight: 700 },
    h5: { fontSize: '1.5rem', lineHeight: 1.33, fontWeight: 700 },
    h6: { fontSize: '1.375rem', lineHeight: 1.27, fontWeight: 700 },
    subtitle1: { fontSize: '1rem', lineHeight: 1.5, fontWeight: 600 },
    subtitle2: { fontSize: '0.875rem', lineHeight: 1.43, fontWeight: 600 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: '0.875rem', lineHeight: 1.43 },
    caption: { fontSize: '0.75rem', lineHeight: 1.33 },
    button: { fontSize: '0.875rem', lineHeight: 1.43, textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
        },
      },
    },
    MuiButtonBase: { styleOverrides: { root: { '&.Mui-focusVisible': focusRing } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 999, paddingInline: 20, minHeight: 48 } }, defaultProps: { disableElevation: true } },
    MuiIconButton: { styleOverrides: { root: { minWidth: 48, minHeight: 48 } } },
    MuiCheckbox: { styleOverrides: { root: { padding: 12 } } },
    MuiFormControlLabel: { styleOverrides: { root: { minHeight: 48 } } },
    MuiToggleButton: { styleOverrides: { root: { minHeight: 48, minWidth: 48 } } },
    MuiCard: { defaultProps: { variant: 'outlined' }, styleOverrides: { root: { borderRadius: 16 } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiFab: { styleOverrides: { root: { borderRadius: 16, boxShadow: 'none' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 28 } } },
  },
});
