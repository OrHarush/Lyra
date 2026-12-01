# Design Guidelines — Lyra product family

For building a new app that feels like Lyra with a different color palette. Self-contained: you need no access to Lyra's code. Everything here describes what Lyra does today. Known flaws are marked ⚠️ and collected in [§10](#10-open-items-and-inconsistencies).

**Contents:** [1 Principles](#1-design-principles) · [2 Tokens](#2-theme-tokens) · [3 createAppTheme](#3-createapptheme) · [4 App shell](#4-app-shell) · [5 Motion](#5-motion-and-animation) · [6 Components](#6-component-recipes) · [7 States](#7-state-patterns) · [8 RTL & i18n](#8-rtl-i18n-and-long-translations) · [9 Do / Don't](#9-do--dont) · [10 Open items](#10-open-items-and-inconsistencies) · [11 Checklist](#11-new-app-checklist)

## Stack

| Concern | Library (major) |
|---|---|
| UI | React 19, Vite 7, TypeScript, React Compiler (babel plugin) |
| Components | `@mui/material` 7, `@mui/icons-material` 7, `@mui/x-date-pickers` 8 + `dayjs` |
| Styling | Emotion, `sx` prop, `@emotion/cache` + `stylis` + `stylis-plugin-rtl` |
| Motion | CSS transitions/keyframes, MUI transitions, `framer-motion` 12 |
| State | TanStack Query 5 (server), React Hook Form 7 + zod (forms), `useState` (UI) |
| i18n | `i18next`, `react-i18next`, `i18next-browser-languagedetector` (EN + HE) |
| Routing | `react-router-dom` 7 |

Path alias: `@/` → `src/`.

## 1. Design principles

1. **Frosted, hairline surfaces.** Paper, cards, inputs, menus, dialogs and buttons carry `backdrop-filter: blur()`. A 1px low-alpha border defines a surface; shadows are soft and secondary.
2. **Dark first.** Default mode is dark. Light mode is fully supported. The choice persists in `localStorage`.
3. **Soft geometry.** 8 (controls) / 12 (rows, menus) / 16 (cards) / 20 (dialogs, sheets) / pill.
4. **Primary color means "active".** Selection, current page and focus use `primary.main`, usually as a 6–16% alpha tint behind primary text or icon.
5. **One shell, two shapes.** `< md`: bottom nav with a raised center "+" and a swipeable drawer. `≥ md`: collapsible sidebar. A top bar exists in both.
6. **One primary create action per page**, registered once, rendered where the platform expects it.
7. **Panels become bottom sheets on mobile; confirmations stay centered everywhere.**
8. **Every data region handles loading (skeleton), error (retry), empty (explain + act).**
9. **Motion is short and functional:** 150–300ms, sliding selection indicators, 1–2px hover lift.
10. **RTL is a primary layout**, not an afterthought. Colors come from theme tokens.

## 2. Theme tokens

**STRUCTURAL** = identical in every app. **BRAND** = swap per app.

### 2.1 Shape, spacing, breakpoints — STRUCTURAL

| Token | Value |
|---|---|
| `spacing(1)` | 8px (MUI default) |
| `shape.borderRadius` | 4px (MUI default, not overridden). **`sx={{ borderRadius: n }}` = n × 4px** |
| Breakpoints | `xs 0`, `sm 600`, `md 900`, `lg 1200`, `xl 1536` (MUI defaults) |
| z-index | MUI defaults: fab 1050, appBar 1100, drawer 1200, modal 1300, snackbar 1400, tooltip 1500 |

| Radius | `sx` | Used for |
|---|---|---|
| 8px | `2` or `'8px'` | inputs, chips, icon tiles (small), list rows, segmented options |
| 10px | `'10px'` | buttons, tooltips |
| 12px | `3` or `'12px'` | menus, nav items, icon frames (40px), dialog paper, segmented track |
| 14px | `'14px'` | bottom-nav indicator |
| 16px | `4` or `'16px'` | cards (theme default), date picker paper |
| 20px | `'20px'` | bottom-sheet top corners, theme dialog default |
| pill | `999` | filter pills, quick chips, CTA buttons |

| Spacing use | Value |
|---|---|
| Page padding | x: `{ xs: 2, sm: 3, md: 4, lg: 5 }`, y: `2` |
| Page max width | 1600px, centered |
| Section stack | `spacing={2}`; dashboard grid `spacing={4}`; card grid `gap: 2` or Grid `spacing={3}` |
| Card padding | `{ xs: 2, sm: 2.5 }` |
| Form field stack | `spacing={2}` |
| Row content gap | `spacing={1}` – `1.5` |

| Control size | px |
|---|---|
| Button height (all sizes) | 40 |
| Input height / `size="small"` | 56 / 36 |
| Top bar | 54 |
| Sidebar header | 56 |
| Sidebar width open / collapsed | 255 / 64 |
| Bottom nav (+ safe area) / center FAB | 60 / 56 |
| Sidebar row desktop / mobile | 40 / 44 |
| Icon frame small / medium | 28 (icon 16) / 40 (icon 20) |
| List-row icon tile | 36 |
| Top-bar icon button | 36 |
| Card "⋮" button | 32 |

### 2.2 Typography — STRUCTURAL

Font: **Nunito** (Google Fonts, variable 200–1000). Stack: `"Nunito","Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`. Hebrew: see ⚠️ in §8.

| Variant | Size (MUI default) | Weight | Letter spacing | Lyra usage |
|---|---|---|---|---|
| h1 | 6rem | 700 | -0.02em | marketing only |
| h2 | 3.75rem | 700 | -0.01em | marketing only (size overridden) |
| h3 | 3rem | 600 | -0.01em | |
| h4 | 2.125rem | 600 | default | |
| h5 | 1.5rem | 600 | default | card/section title |
| h6 | 1.25rem | 600 | default | top-bar page title (700), empty-state title; dialog title at 1.1rem |
| subtitle1 | 1rem | 400 | default | group titles with `fontWeight={600\|700}` |
| body1 | 1rem | 400 | default | emphasized values (700) |
| body2 | 0.875rem | 400 | default | row title (500), descriptions (`text.secondary`) |
| caption | 0.75rem | 400 | default | helper text, section headers (600, `text.secondary`) |
| button | 0.875rem | 600 | no uppercase | |

Weights available: 300 / 400 / 500 / 700. Frequent ad-hoc sizes: `0.7rem` (tiny chips), `0.8125rem` (segmented, links), `0.625rem` (bottom-nav label).

### 2.3 Elevation and surfaces — STRUCTURAL (values depend on mode, not brand)

| Surface | Dark | Light |
|---|---|---|
| Paper border (all Paper) | `1px rgba(148,163,184,0.08)` | `1px rgba(15,23,42,0.07)` |
| Paper blur | 20px | 20px |
| elevation1 (= `Card`) | paper @70% alpha, `0 2px 8px rgba(0,0,0,0.2)` | paper @85%, `0 2px 8px rgba(15,23,42,0.06)` |
| elevation2 | `0 4px 12px rgba(0,0,0,0.25)` | `0 4px 12px rgba(15,23,42,0.09)` |
| elevation3 | `0 8px 16px rgba(0,0,0,0.15)` | `0 8px 16px rgba(15,23,42,0.08)` |
| Menu / dialog blur | 40px | 40px |
| Menu shadow | `0 8px 32px rgba(0,0,0,0.12)` | same |
| Tooltip | dark slate 94%, blur 24px, radius 10 | same (dark in both) |
| Filled input bg / hover / focus | white 4% / 7% / 6% | slate 4% / 6% / 5% |

Higher elevations (4–24) are MUI defaults. Prefer border over elevation: `Paper elevation={0}` or `Card` with `border: '1px solid', borderColor: 'divider'`. `elevation={6}`/`{8}` only for floating toasts and banners.

### 2.4 Component overrides — STRUCTURAL

All in `createAppTheme` (§3). Summary: Button (40px, radius 10, no shadow, hover lift) · InputBase (56/36) · FilledInput (bordered, no underline) · Card (radius 16) · Paper (border + blur) · Dialog (radius 20, blur 40) · Menu (radius 12) · Tooltip (dark) · Chip (radius 8, weight 500) · Switch (padding 8) · DatePicker (small, 200px).

### 2.5 Color — BRAND

Lyra's values, as the reference for what each slot needs.

| Token | Dark | Light |
|---|---|---|
| `primary.main / light / dark` | `#a78bfa / #c4b5fd / #8b5cf6` | `#6c5ce7 / #a29bfe / #4834d4` |
| `primary.contrastText` | MUI computed | `#ffffff` |
| `secondary.main / light / dark` | `#94a3b8 / #cbd5e1 / #64748b` | `#64748b / #94a3b8 / #475569` |
| `secondary.contrastText` | `#0a0f16` | `#ffffff` |
| `error.main / light / dark` | `#f87171 / #fca5a5 / #dc2626` | `#d63031 / #ff7675 / #b71c1c` |
| `success.main / light / dark` | `#34d399 / #6ee7b7 / #059669` | `#41c871 / #34d399 / #047857` |
| `warning.main / light / dark` | `#fbbf24 / #fcd34d / #f59e0b` | `#f59e0b / #fbbf24 / #d97706` |
| `info` | MUI default (`#29b6f6`) | MUI default (`#0288d1`) |
| `background.default / paper` | `#0a0f16 / #151b24` | `#f1f3f7 / #ffffff` |
| `text.primary / secondary / disabled` | `#cfcfcf / #94a3b8 / #475569` | `#3b455c / #64748b / #94a3b8` |
| `divider` | `rgba(148,163,184,0.12)` | `rgba(15,23,42,0.08)` |
| `action.active` | `#f8fafc` | `#0f172a` |
| `action.hover / selected` | primary @8% / 12% | primary @6% / 10% |
| `action.disabled / disabledBackground` | `#475569` / slate @8% | `#94a3b8` / slate @5% |

Secondary is a neutral slate in Lyra. There is no accent color. Also BRAND: app icon, wordmark, `manifest.json` colors, `<meta name="theme-color">`, splash background in `index.html`.

### 2.6 Tint recipes — STRUCTURAL ratios, BRAND hue

| Purpose | Recipe |
|---|---|
| Info banner | bg `alpha(primary, .06)`, border `alpha(primary, .15)` |
| Highlighted row / hover | `alpha(primary, .10)` / `.16` |
| Bottom-nav and segmented selection | `alpha(primary, .16)` |
| Settings tab selection | `alpha(primary, .14)` |
| Top-bar icon hover | `alpha(primary, .08)` |
| Toast | bg `alpha(severity, .12)`, border `alpha(severity, .25)`, text severity |
| Icon frame | entity color @ ~12.5% (`#RRGGBB20`) with solid icon |
| Neutral icon tile | `action.selected`, or `alpha(text.primary, .06)` |

## 3. createAppTheme

Lyra builds two static themes (`lightTheme`, `darkTheme`) from a shared `commonTheme`. This is the same output behind one function: a new app edits only `brand.ts`.

```ts
// src/theme/brand.ts
import type { PaletteOptions } from '@mui/material';

export type ColorMode = 'light' | 'dark';

export type ModePalette = Omit<PaletteOptions, 'mode' | 'action'> & {
  primary: { main: string; light: string; dark: string; contrastText?: string };
  background: { default: string; paper: string };
  action: { active: string; disabled: string; disabledBackground: string };
};

export type BrandPalette = Record<ColorMode, ModePalette>;

// BRAND: the only file a new app changes. These are Lyra's values.
export const brandPalette: BrandPalette = {
  dark: {
    primary: { main: '#a78bfa', light: '#c4b5fd', dark: '#8b5cf6' },
    secondary: { main: '#94a3b8', light: '#cbd5e1', dark: '#64748b', contrastText: '#0a0f16' },
    error: { main: '#f87171', light: '#fca5a5', dark: '#dc2626' },
    success: { main: '#34d399', light: '#6ee7b7', dark: '#059669' },
    warning: { main: '#fbbf24', light: '#fcd34d', dark: '#f59e0b' },
    background: { default: '#0a0f16', paper: '#151b24' },
    text: { primary: '#cfcfcf', secondary: '#94a3b8', disabled: '#475569' },
    divider: 'rgba(148, 163, 184, 0.12)',
    action: {
      active: '#f8fafc',
      disabled: '#475569',
      disabledBackground: 'rgba(148, 163, 184, 0.08)',
    },
  },
  light: {
    primary: { main: '#6c5ce7', light: '#a29bfe', dark: '#4834d4', contrastText: '#ffffff' },
    secondary: { main: '#64748b', light: '#94a3b8', dark: '#475569', contrastText: '#ffffff' },
    error: { main: '#d63031', light: '#ff7675', dark: '#b71c1c', contrastText: '#ffffff' },
    success: { main: '#41c871', light: '#34d399', dark: '#047857' },
    warning: { main: '#f59e0b', light: '#fbbf24', dark: '#d97706', contrastText: '#ffffff' },
    background: { default: '#f1f3f7', paper: '#ffffff' },
    text: { primary: '#3b455c', secondary: '#64748b', disabled: '#94a3b8' },
    divider: 'rgba(15, 23, 42, 0.08)',
    action: {
      active: '#0f172a',
      disabled: '#94a3b8',
      disabledBackground: 'rgba(15, 23, 42, 0.05)',
    },
  },
};
```

```ts
// src/theme/createAppTheme.ts
import type {} from '@mui/x-date-pickers/themeAugmentation';

import { alpha, createTheme, ThemeOptions } from '@mui/material/styles';
import dayjs from 'dayjs';

import type { BrandPalette, ColorMode } from '@/theme/brand';

// STRUCTURAL: neutral slate surfaces, per mode.
const SURFACES = {
  dark: {
    hairline: 'rgba(148, 163, 184, 0.08)',
    inputBg: 'rgba(255, 255, 255, 0.04)',
    inputHover: 'rgba(255, 255, 255, 0.07)',
    inputFocus: 'rgba(255, 255, 255, 0.06)',
    paperAlpha: 0.7,
    shadow1: '0px 2px 8px rgba(0, 0, 0, 0.2)',
    shadow2: '0px 4px 12px rgba(0, 0, 0, 0.25)',
    shadow3: '0 8px 16px rgba(0, 0, 0, 0.15)',
    hoverAlpha: 0.08,
    selectedAlpha: 0.12,
  },
  light: {
    hairline: 'rgba(15, 23, 42, 0.07)',
    inputBg: 'rgba(15, 23, 42, 0.04)',
    inputHover: 'rgba(15, 23, 42, 0.06)',
    inputFocus: 'rgba(15, 23, 42, 0.05)',
    paperAlpha: 0.85,
    shadow1: '0px 2px 8px rgba(15, 23, 42, 0.06)',
    shadow2: '0px 4px 12px rgba(15, 23, 42, 0.09)',
    shadow3: '0 8px 16px rgba(15, 23, 42, 0.08)',
    hoverAlpha: 0.06,
    selectedAlpha: 0.1,
  },
};

const TOOLTIP_BG = 'rgba(12, 18, 28, 0.94)';
const TOOLTIP_BORDER = '1px solid rgba(148, 163, 184, 0.12)';
const FLOATING_BORDER = '1px solid rgba(148, 163, 184, 0.08)';

export const FONT_FAMILY = [
  '"Nunito"',
  '"Inter"',
  '-apple-system',
  'BlinkMacSystemFont',
  '"Segoe UI"',
  'Roboto',
  '"Helvetica Neue"',
  'Arial',
  'sans-serif',
  '"Apple Color Emoji"',
  '"Segoe UI Emoji"',
  '"Segoe UI Symbol"',
].join(',');

const typography: ThemeOptions['typography'] = {
  fontFamily: FONT_FAMILY,
  fontWeightLight: 300,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightBold: 700,
  button: { textTransform: 'none', fontWeight: 600 },
  h1: { fontWeight: 700, letterSpacing: '-0.02em' },
  h2: { fontWeight: 700, letterSpacing: '-0.01em' },
  h3: { fontWeight: 600, letterSpacing: '-0.01em' },
  h4: { fontWeight: 600 },
  h5: { fontWeight: 600 },
  h6: { fontWeight: 600 },
};

const buildComponents = (mode: ColorMode, paperColor: string): ThemeOptions['components'] => {
  const surface = SURFACES[mode];

  return {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          height: '40px',
          borderRadius: '10px',
          fontWeight: 600,
          boxShadow: 'none',
          backdropFilter: 'blur(20px)',
          transition: 'all 0.2s ease-in-out',
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 8px 16px rgba(0, 0, 0, 0.15)',
            transform: 'translateY(-1px)',
          },
          '&:active': { transform: 'translateY(0)' },
        },
        outlined: {
          backdropFilter: 'blur(20px)',
          '&:hover': { transform: 'translateY(-1px)' },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        // A multiline field must override this height with `height: 'auto'`.
        root: { height: '56px', backdropFilter: 'blur(20px)' },
        sizeSmall: { height: '36px' },
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: '8px',
          background: surface.inputBg,
          border: `1px solid ${theme.palette.divider}`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          '&:hover': { background: surface.inputHover },
          '&.Mui-focused': {
            background: surface.inputFocus,
            borderColor: theme.palette.primary.main,
          },
          '&:before': { display: 'none' },
          '&:after': { display: 'none' },
        }),
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { backgroundImage: 'none', borderRadius: '16px', backdropFilter: 'blur(20px)' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backdropFilter: 'blur(20px)',
          border: `1px solid ${surface.hairline}`,
        },
        elevation1: {
          backgroundColor: alpha(paperColor, surface.paperAlpha),
          boxShadow: surface.shadow1,
        },
        elevation2: { boxShadow: surface.shadow2 },
        elevation3: { boxShadow: surface.shadow3 },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { backdropFilter: 'blur(40px)', borderRadius: '20px' } },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backdropFilter: 'blur(40px)',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          border: FLOATING_BORDER,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: TOOLTIP_BG,
          backdropFilter: 'blur(24px)',
          borderRadius: '10px',
          border: TOOLTIP_BORDER,
          fontSize: '0.8rem',
          fontWeight: 500,
          lineHeight: 1.5,
          padding: '8px 12px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
          maxWidth: 280,
        },
        arrow: { color: TOOLTIP_BG, '&::before': { border: TOOLTIP_BORDER } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: '8px', backdropFilter: 'blur(20px)', fontWeight: 500 },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: { padding: 8 },
        track: { borderRadius: 12 },
        thumb: { boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)' },
      },
    },
    MuiDatePicker: {
      defaultProps: {
        // Date bounds are an app decision; these are Lyra's.
        minDate: dayjs().subtract(5, 'year'),
        maxDate: dayjs().add(2, 'year'),
        slotProps: {
          textField: { size: 'small', sx: { width: 200 } },
          popper: {
            sx: {
              '& .MuiDateCalendar-root': { height: 'auto', minHeight: 'unset', paddingBottom: 1 },
              '& .MuiDayCalendar-root': { display: 'none' },
              '& .MuiPaper-root': { backdropFilter: 'blur(40px)', borderRadius: '16px' },
            },
          },
        },
      },
    },
  };
};

export const createAppTheme = (brand: BrandPalette, mode: ColorMode) => {
  const palette = brand[mode];
  const surface = SURFACES[mode];

  return createTheme({
    typography,
    palette: {
      ...palette,
      mode,
      action: {
        ...palette.action,
        hover: alpha(palette.primary.main, surface.hoverAlpha),
        selected: alpha(palette.primary.main, surface.selectedAlpha),
      },
    },
    components: buildComponents(mode, palette.background.paper),
  });
};
```

⚠️ The `MuiDatePicker.popper` override hides the day grid, because Lyra's global default targets month/year picking. Day pickers use `DesktopDatePicker` / `MobileDatePicker`, which these defaults don't touch.

### Theme provider (mode + direction)

```tsx
// src/providers/AppThemeProvider.tsx
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider } from '@mui/material/styles';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';

import { brandPalette, ColorMode } from '@/theme/brand';
import { createAppTheme } from '@/theme/createAppTheme';

const AppThemeContext = createContext({ toggleColorMode: () => {} });

export const useAppTheme = () => useContext(AppThemeContext);

const cacheRtl = createCache({ key: 'muirtl', stylisPlugins: [prefixer, rtlPlugin] });
const cacheLtr = createCache({ key: 'muiltr' });

const THEME_STORAGE_KEY = 'myapp:colorMode';
const HEBREW_FONT = '"Heebo", "Inter", -apple-system, BlinkMacSystemFont, sans-serif';

const readStoredMode = (): ColorMode => {
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);

  return stored === 'light' || stored === 'dark' ? stored : 'dark';
};

export const AppThemeProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setMode] = useState<ColorMode>(readStoredMode);
  const { i18n } = useTranslation();
  const isRtl = i18n.language === 'he';

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () =>
        setMode(prev => {
          const next = prev === 'light' ? 'dark' : 'light';
          window.localStorage.setItem(THEME_STORAGE_KEY, next);

          return next;
        }),
    }),
    []
  );

  const theme = useMemo(() => {
    const baseTheme = createAppTheme(brandPalette, mode);

    return {
      ...baseTheme,
      direction: isRtl ? ('rtl' as const) : ('ltr' as const),
      typography: {
        ...baseTheme.typography,
        // Mirrors Lyra: does not reach the variants. See DESIGN_GUIDELINES §8.
        fontFamily: isRtl ? HEBREW_FONT : baseTheme.typography.fontFamily,
      },
    };
  }, [mode, isRtl]);

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [i18n.language, isRtl]);

  return (
    <AppThemeContext.Provider value={colorMode}>
      <CacheProvider value={isRtl ? cacheRtl : cacheLtr}>
        <ThemeProvider theme={theme}>{children}</ThemeProvider>
      </CacheProvider>
    </AppThemeContext.Provider>
  );
};
```

Provider order: `QueryClientProvider` → auth → `LocalizationProvider` (dayjs adapter) → `AppThemeProvider` → `SnackbarProvider` → app. Render `<CssBaseline />` inside the providers. Wrap everything in an `ErrorBoundary`.

## 4. App shell

### 4.1 Base primitives

Use `Row` / `Column` for layout instead of `Box`, `div` or `Stack`.

```tsx
// src/components/shared/layout/containers/Row.tsx
import { Stack } from '@mui/material';
import { StackProps } from '@mui/material/Stack';
import { forwardRef, ReactNode } from 'react';

interface RowProps extends StackProps {
  children: ReactNode;
}

const Row = forwardRef<HTMLDivElement, RowProps>(({ children, ...props }, ref) => (
  <Stack ref={ref} {...props} direction="row">
    {children}
  </Stack>
));

Row.displayName = 'Row';

export default Row;
```

```tsx
// src/components/shared/layout/containers/Column.tsx
import { Stack } from '@mui/material';
import { StackProps } from '@mui/material/Stack';
import { forwardRef, ReactNode } from 'react';

interface ColumnProps extends StackProps {
  children: ReactNode;
}

const Column = forwardRef<HTMLDivElement, ColumnProps>(({ children, ...props }, ref) => (
  <Stack ref={ref} direction="column" {...props}>
    {children}
  </Stack>
));

Column.displayName = 'Column';

export default Column;
```

```tsx
// src/components/shared/layout/containers/ScrollableColumn.tsx
import { useTheme } from '@mui/material';
import { StackProps } from '@mui/material/Stack';
import { ReactNode } from 'react';

import Column from '@/components/shared/layout/containers/Column';

interface ScrollableColumnProps extends StackProps {
  children: ReactNode;
}

const ScrollableColumn = ({ children, sx, ...props }: ScrollableColumnProps) => {
  const theme = useTheme();
  const thumb = theme.palette.mode === 'dark' ? theme.palette.common.white : theme.palette.common.black;

  return (
    <Column
      {...props}
      sx={{
        overflowY: 'auto',
        overflowX: 'hidden',
        pr: { xs: 0, md: 1 },
        '&::-webkit-scrollbar': { display: { xs: 'none', md: 'block' }, width: '8px' },
        '&::-webkit-scrollbar-track': { background: 'transparent' },
        '&::-webkit-scrollbar-thumb': {
          background: `color-mix(in srgb, ${thumb} 15%, transparent)`,
          borderRadius: '4px',
          '&:hover': { background: `color-mix(in srgb, ${thumb} 25%, transparent)` },
        },
        ...(sx as object),
      }}
    >
      {children}
    </Column>
  );
};

export default ScrollableColumn;
```

`ResponsiveRow` = a `Stack` that is `row` at `≥ sm` and `column` below it, `alignItems="center"` by default.

```ts
// src/hooks/common/useIsSmallScreen.ts
import { useMediaQuery, useTheme } from '@mui/material';

export const useIsSmallScreen = () => {
  const theme = useTheme();

  return useMediaQuery(theme.breakpoints.down('md'));
};
```

```ts
// src/hooks/common/useIsMobile.ts
import { useMediaQuery, useTheme } from '@mui/material';

export const useIsMobile = () => {
  const theme = useTheme();

  return useMediaQuery(theme.breakpoints.down('sm'));
};
```

```ts
// src/hooks/common/useOpen.ts
import { useCallback, useState } from 'react';

export const useOpen = (initialState = false): [boolean, () => void, () => void] => {
  const [isOpen, setIsOpen] = useState(initialState);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return [isOpen, open, close];
};
```

### 4.2 Breakpoint behavior

| Width | Behavior |
|---|---|
| `< sm` (600) `useIsMobile` | mobile date picker, toasts at top, tooltips tap-to-open, `ResponsiveRow` stacks, drawer close button |
| `< md` (900) `useIsSmallScreen` | **mobile shell**: bottom nav, drawer sidebar, mobile top bar, bottom sheets; inline create buttons and FAB hidden |
| `≥ md` | **desktop shell**: persistent sidebar, desktop top bar, centered dialogs |
| `≥ lg` (1200) | dense layouts: dashboard 3-up, toolbar actions move out of the top bar |

### 4.3 Layout

```
Row 100dvh, overflow hidden
├─ Sidebar            (drawer < md, persistent ≥ md; right side in RTL automatically)
└─ Column flex, minWidth 0
   ├─ NavBar          54px
   ├─ Column flex 1, overflow auto   ← the only page scroller; <Outlet/>
   └─ BottomNav       < md only, in flow (not fixed), so content never hides under it
```

```tsx
// src/components/shared/layout/AppLayout.tsx
import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import BottomNav from '@/components/shared/layout/BottomNav';
import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import NavBar from '@/components/shared/layout/NavBar';
import { PageHeaderProvider } from '@/components/shared/layout/PageHeaderContext';
import Sidebar from '@/components/shared/layout/sidebar';

const AppLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  const openMobile = () => setMobileOpen(true);
  const closeMobile = () => setMobileOpen(false);
  const toggleSidebar = () => setSidebarExpanded(prev => !prev);

  return (
    <PageHeaderProvider>
      <Row height={'100dvh'} width={'100%'} overflow={'hidden'}>
        <Sidebar
          mobileOpen={mobileOpen}
          onMobileOpen={openMobile}
          onMobileClose={closeMobile}
          sidebarExpanded={sidebarExpanded}
        />
        <Column width={'100%'} minWidth={0} minHeight={0} overflow={'hidden'}>
          <NavBar
            onMobileOpen={openMobile}
            sidebarExpanded={sidebarExpanded}
            onToggleSidebar={toggleSidebar}
          />
          <Column flex={1} minHeight={0} overflow={'auto'}>
            <Outlet />
          </Column>
          <BottomNav />
        </Column>
      </Row>
    </PageHeaderProvider>
  );
};

export default AppLayout;
```

### 4.4 Page header slots and page container

Pages push title, top-bar actions and the create action into the shell. Pass **stable references** (`useOpen` callbacks, `useCallback`, `useMemo`): an unstable value can loop the effect. Lyra has one more slot of the same shape for a month selector shown in the top bar.

```tsx
// src/components/shared/layout/PageHeaderContext.tsx
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

type PrimaryAction = (() => void) | null;

interface PageHeaderContextValue {
  title: string;
  navBarActions: ReactNode;
  primaryAction: PrimaryAction;
  setPageTitle: (title: string) => void;
  setNavBarActions: (actions: ReactNode) => void;
  setPrimaryAction: (action: PrimaryAction) => void;
}

const PageHeaderContext = createContext<PageHeaderContextValue>({
  title: '',
  navBarActions: null,
  primaryAction: null,
  setPageTitle: () => {},
  setNavBarActions: () => {},
  setPrimaryAction: () => {},
});

export const PageHeaderProvider = ({ children }: { children: ReactNode }) => {
  const [title, setPageTitle] = useState('');
  const [navBarActions, setNavBarActions] = useState<ReactNode>(null);
  const [primaryAction, setPrimaryActionState] = useState<PrimaryAction>(null);

  const setPrimaryAction = useCallback((action: PrimaryAction) => {
    setPrimaryActionState(() => action);
  }, []);

  const value: PageHeaderContextValue = {
    title,
    navBarActions,
    primaryAction,
    setPageTitle,
    setNavBarActions,
    setPrimaryAction,
  };

  return <PageHeaderContext.Provider value={value}>{children}</PageHeaderContext.Provider>;
};

export const usePageHeaderContext = () => useContext(PageHeaderContext);

export const usePageHeader = (title: string) => {
  const { setPageTitle } = usePageHeaderContext();

  useEffect(() => {
    setPageTitle(title);

    return () => setPageTitle('');
  }, [title]);
};

export const useNavBarActions = (actions: ReactNode) => {
  const { setNavBarActions } = usePageHeaderContext();

  useEffect(() => {
    setNavBarActions(actions);

    return () => setNavBarActions(null);
  }, [actions]);
};

export const usePrimaryAction = (action: PrimaryAction) => {
  const { setPrimaryAction } = usePageHeaderContext();

  useEffect(() => {
    setPrimaryAction(action);

    return () => setPrimaryAction(null);
  }, [action]);
};
```

```tsx
// src/components/shared/layout/page/PageLayout.tsx
import { ReactNode } from 'react';

import Column from '@/components/shared/layout/containers/Column';

interface PageLayoutProps {
  children: ReactNode;
  hasNaturalHeight?: boolean;
  spacing?: number;
}

const PAGE_MAX_WIDTH = 1600;

// Pages that fill the viewport (dashboard, tables) need a fixed 100% height; long scrolling pages
// must grow with their content, otherwise flex children shrink and cards collapse.
const PageLayout = ({ children, hasNaturalHeight = false, spacing = 2 }: PageLayoutProps) => (
  <Column
    height={hasNaturalHeight ? undefined : '100%'}
    width="100%"
    maxWidth={PAGE_MAX_WIDTH}
    spacing={spacing}
    alignSelf="center"
    sx={{ px: { xs: 2, sm: 3, md: 4, lg: 5 }, py: 2, flexShrink: 0 }}
  >
    {children}
  </Column>
);

export default PageLayout;
```

### 4.5 Top bar

| | Desktop `≥ md` | Mobile `< md` |
|---|---|---|
| Start | sidebar collapse toggle (double chevron, flipped in RTL), page title `h6`/700, page actions | menu button, page actions |
| Center | — | month selector, absolutely centered (if the page uses one) |
| End (`marginInlineStart: 'auto'`) | month selector, notifications, theme toggle | notifications, theme toggle |

Surface: 54px, `px: 2`, `background.default` @80% + blur 20, 1px bottom divider. No title on mobile (the bottom nav shows location). Theme toggle lives in the top bar; language is chosen in settings and on logged-out screens.

```ts
// src/components/shared/layout/NavBar/styles.ts
import { alpha, SxProps, Theme } from '@mui/material';

export const getNavBarStyle = (theme: Theme): SxProps<Theme> => ({
  position: 'sticky',
  zIndex: theme.zIndex.appBar,
  px: 2,
  height: '54px',
  minHeight: '54px',
  alignItems: 'center',
  backdropFilter: 'blur(20px)',
  backgroundColor: alpha(theme.palette.background.default, 0.8),
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
});
```

```tsx
// src/components/shared/layout/NavBar/ThemeToggleButton.tsx
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { alpha, IconButton, useTheme } from '@mui/material';

import { useAppTheme } from '@/providers/AppThemeProvider';

const ThemeToggleButton = () => {
  const theme = useTheme();
  const { toggleColorMode } = useAppTheme();

  return (
    <IconButton
      onClick={toggleColorMode}
      size="small"
      sx={{
        width: 36,
        height: 36,
        color: 'text.secondary',
        '&:hover': {
          color: 'text.primary',
          backgroundColor: alpha(theme.palette.primary.main, 0.08),
        },
      }}
    >
      {theme.palette.mode === 'dark' ? (
        <LightModeIcon fontSize="small" />
      ) : (
        <DarkModeIcon fontSize="small" />
      )}
    </IconButton>
  );
};

export default ThemeToggleButton;
```

```tsx
// src/components/shared/layout/NavBar/index.tsx
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import MenuIcon from '@mui/icons-material/Menu';
import { IconButton, Typography, useTheme } from '@mui/material';

import Row from '@/components/shared/layout/containers/Row';
import { getNavBarStyle } from '@/components/shared/layout/NavBar/styles';
import ThemeToggleButton from '@/components/shared/layout/NavBar/ThemeToggleButton';
import { usePageHeaderContext } from '@/components/shared/layout/PageHeaderContext';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

interface NavBarProps {
  onMobileOpen: () => void;
  sidebarExpanded: boolean;
  onToggleSidebar: () => void;
}

const NavBar = ({ onMobileOpen, sidebarExpanded, onToggleSidebar }: NavBarProps) => {
  const theme = useTheme();
  const isSmallScreen = useIsSmallScreen();
  const { title, navBarActions } = usePageHeaderContext();
  const isRtl = theme.direction === 'rtl';

  const CollapseIcon = isRtl ? KeyboardDoubleArrowRightIcon : KeyboardDoubleArrowLeftIcon;
  const ExpandIcon = isRtl ? KeyboardDoubleArrowLeftIcon : KeyboardDoubleArrowRightIcon;
  const SidebarToggleIcon = sidebarExpanded ? CollapseIcon : ExpandIcon;

  return (
    <Row component="header" sx={getNavBarStyle(theme)}>
      {isSmallScreen ? (
        <IconButton onClick={onMobileOpen} size="medium">
          <MenuIcon />
        </IconButton>
      ) : (
        <IconButton onClick={onToggleSidebar} size="small">
          <SidebarToggleIcon fontSize="small" />
        </IconButton>
      )}
      {!isSmallScreen && title && (
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{ mx: 1.5, whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          {title}
        </Typography>
      )}
      {navBarActions}
      <Row spacing={1} alignItems="center" sx={{ marginInlineStart: 'auto' }}>
        <ThemeToggleButton />
      </Row>
    </Row>
  );
};

export default NavBar;
```

### 4.6 Sidebar

| Part | Spec |
|---|---|
| Container (desktop) | `Paper elevation={0}`, radius 0, 1px end border, width 255 ↔ 64 animated |
| Container (mobile) | `SwipeableDrawer`, swipe edge 24px, always "expanded" |
| Column order | header (56px: logo 32 + wordmark, bottom border; close X `< sm`) → context switcher (optional) → scrollable nav → promo card (optional) → footer (feedback row, divider, avatar → user menu, legal links) |
| Collapsed | logo 40 only; icons centered; tooltips `placement="right"`; section headers replaced by dividers; all groups open; footer stacks theme, language, avatar |
| Nav row | desktop 40px with 2px vertical gap, `px: 1`; mobile 44px, padding `4px 8px`; radius 12; icon slot 24 + `mr: 1`; nested `pl: 4` |
| Active | icon + label `primary.main`, plus **sliding highlight** (`action.selected`) behind the row. Hover shows `action.hover` only on inactive rows |
| Badge | `Chip small`, 20px, 0.65rem, primary fill |
| Sections | static header: `caption` 600 `text.secondary`, 28px, inline padding 24. Collapsible group: row with icon + expand chevron; title turns primary if a child is active; starts closed, auto-opens for the active page |
| Mobile drawer content | only what the bottom nav doesn't cover, in collapsible sections remembered in `localStorage` |
| Logout | in the user menu, `error.main`, last, after a divider |

```ts
// src/components/shared/layout/sidebar/navConfig.ts
import { SvgIconComponent } from '@mui/icons-material';
import ChecklistIcon from '@mui/icons-material/Checklist';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EventIcon from '@mui/icons-material/Event';
import GroupIcon from '@mui/icons-material/Group';

export interface NavItemConfig {
  titleKey: string;
  icon: SvgIconComponent;
  route: string;
  badge?: string;
}

export const navItems: NavItemConfig[] = [
  { titleKey: 'home', icon: DashboardIcon, route: '/home' },
  { titleKey: 'tasks', icon: ChecklistIcon, route: '/tasks' },
  { titleKey: 'calendar', icon: EventIcon, route: '/calendar' },
  { titleKey: 'members', icon: GroupIcon, route: '/members' },
];

export const isRouteActive = (pathname: string, route: string) =>
  pathname === route || pathname.startsWith(`${route}/`);
```

```ts
// src/components/shared/layout/sidebar/SidebarContext.ts
import { createContext, useContext } from 'react';

const SidebarContext = createContext({ expanded: true });

export const useSidebar = () => useContext(SidebarContext);

export default SidebarContext;
```

```ts
// src/components/shared/layout/sidebar/styles.ts
import { SxProps, Theme } from '@mui/material';

export const LIST_PADDING = 8;
export const ROW_HEIGHT = 40;
export const ROW_GAP = 2;
export const SIDEBAR_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';

export const getRowStyle = (): SxProps<Theme> => ({
  height: ROW_HEIGHT + ROW_GAP * 2,
  px: 1,
  py: `${ROW_GAP}px`,
});

export const getHighlightStyle = (activeIndex: number): SxProps<Theme> => ({
  position: 'absolute',
  left: '8px',
  right: '8px',
  height: ROW_HEIGHT,
  borderRadius: '12px',
  backgroundColor: 'action.selected',
  transition: `transform 0.3s ${SIDEBAR_EASING}`,
  transform: `translateY(${LIST_PADDING + activeIndex * (ROW_HEIGHT + ROW_GAP * 2) + ROW_GAP}px)`,
  zIndex: 0,
  opacity: activeIndex >= 0 ? 1 : 0,
  pointerEvents: 'none',
});
```

```tsx
// src/components/shared/layout/sidebar/SidebarNavigationButton.tsx
import { Box, Chip, ListItem, ListItemButton, ListItemIcon, ListItemText, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import { NavItemConfig } from '@/components/shared/layout/sidebar/navConfig';
import { useSidebar } from '@/components/shared/layout/sidebar/SidebarContext';
import { getRowStyle } from '@/components/shared/layout/sidebar/styles';

interface SidebarNavigationButtonProps {
  item: NavItemConfig;
  isActive: boolean;
  title: string;
}

const SidebarNavigationButton = ({ item, isActive, title }: SidebarNavigationButtonProps) => {
  const navigate = useNavigate();
  const { expanded } = useSidebar();
  const Icon = item.icon;

  return (
    <Tooltip title={!expanded ? title : ''} placement="right">
      <ListItem sx={getRowStyle()}>
        <ListItemButton
          onClick={() => navigate(item.route)}
          sx={{
            borderRadius: '12px',
            height: '100%',
            transition: 'color 0.2s ease-in-out',
            '&:hover': { backgroundColor: isActive ? 'transparent' : 'action.hover' },
            justifyContent: expanded ? 'space-between' : 'center',
            px: expanded ? undefined : 0,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: expanded ? 1 : 'unset' }}>
            <ListItemIcon sx={{ minWidth: 24, mr: expanded ? 1 : 0 }}>
              <Icon color={isActive ? 'primary' : 'inherit'} />
            </ListItemIcon>
            {expanded && (
              <ListItemText
                primary={title}
                sx={{
                  color: isActive ? 'primary.main' : 'inherit',
                  transition: 'color 0.2s ease-in-out',
                }}
              />
            )}
          </Box>
          {expanded && item.badge && (
            <Chip
              label={item.badge}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.65rem',
                ml: 1,
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
              }}
            />
          )}
        </ListItemButton>
      </ListItem>
    </Tooltip>
  );
};

export default SidebarNavigationButton;
```

```tsx
// src/components/shared/layout/sidebar/SidebarNavigation.tsx
import { Box, List } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { isRouteActive, navItems } from '@/components/shared/layout/sidebar/navConfig';
import SidebarNavigationButton from '@/components/shared/layout/sidebar/SidebarNavigationButton';
import { getHighlightStyle } from '@/components/shared/layout/sidebar/styles';

const SidebarNavigation = () => {
  const { t } = useTranslation('sidebar');
  const { pathname } = useLocation();
  const activeIndex = navItems.findIndex(item => isRouteActive(pathname, item.route));

  return (
    <Box sx={{ position: 'relative' }}>
      {/* The highlight is positioned by arithmetic: add any header or divider heights to its offset. */}
      <Box sx={getHighlightStyle(activeIndex)} />
      <List sx={{ position: 'relative', zIndex: 1 }}>
        {navItems.map((item, index) => (
          <SidebarNavigationButton
            key={item.route}
            item={item}
            isActive={index === activeIndex}
            title={t(item.titleKey)}
          />
        ))}
      </List>
    </Box>
  );
};

export default SidebarNavigation;
```

```tsx
// src/components/shared/layout/sidebar/index.tsx
import { Box, Paper, SwipeableDrawer } from '@mui/material';

import Column from '@/components/shared/layout/containers/Column';
import ScrollableColumn from '@/components/shared/layout/containers/ScrollableColumn';
import SidebarContext from '@/components/shared/layout/sidebar/SidebarContext';
import SidebarNavigation from '@/components/shared/layout/sidebar/SidebarNavigation';
import { SIDEBAR_EASING } from '@/components/shared/layout/sidebar/styles';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

const SIDEBAR_EXPANDED_WIDTH = 255;
const SIDEBAR_COLLAPSED_WIDTH = 64;

interface SidebarProps {
  mobileOpen: boolean;
  onMobileOpen: () => void;
  onMobileClose: () => void;
  sidebarExpanded: boolean;
}

const Sidebar = ({ mobileOpen, onMobileOpen, onMobileClose, sidebarExpanded }: SidebarProps) => {
  const isSmallScreen = useIsSmallScreen();
  const width = sidebarExpanded ? SIDEBAR_EXPANDED_WIDTH : SIDEBAR_COLLAPSED_WIDTH;
  const widthTransition = `width 0.3s ${SIDEBAR_EASING}`;

  // Add the header (logo) above and the account footer below the scroller.
  const content = (
    <Column height={'100%'}>
      <ScrollableColumn spacing={2} flex={1} minHeight={0}>
        <SidebarNavigation />
      </ScrollableColumn>
    </Column>
  );

  if (isSmallScreen) {
    return (
      <SwipeableDrawer
        anchor="left"
        open={mobileOpen}
        onOpen={onMobileOpen}
        onClose={onMobileClose}
        disableBackdropTransition={!/iPad|iPhone|iPod/.test(navigator.userAgent)}
        swipeAreaWidth={24}
        disableDiscovery={false}
        keepMounted
      >
        <SidebarContext.Provider value={{ expanded: true }}>{content}</SidebarContext.Provider>
      </SwipeableDrawer>
    );
  }

  return (
    <SidebarContext.Provider value={{ expanded: sidebarExpanded }}>
      <Box component="aside" sx={{ width, flexShrink: 0, transition: widthTransition, height: '100dvh' }}>
        <Paper
          elevation={0}
          sx={{
            width,
            height: '100%',
            borderRadius: 0,
            borderRight: '1px solid',
            borderColor: 'divider',
            overflowX: 'hidden',
            transition: widthTransition,
          }}
        >
          {content}
        </Paper>
      </Box>
    </SidebarContext.Provider>
  );
};

export default Sidebar;
```

`anchor="left"` and `borderRight` are correct for RTL: both are mirrored automatically.

### 4.7 Bottom navigation

| Part | Spec |
|---|---|
| Slots | 2 tabs · center create · 2 tabs. Equal `flex: 1`. RTL mirrors the order |
| Bar | 60px + `env(safe-area-inset-bottom)`, `background.paper`, 1px top divider, in flow |
| Item | icon 24, label 0.625rem single line with ellipsis, gap 2px. Active: primary, weight 700. Inactive: `text.secondary`, 500 |
| Indicator | one pill that slides between items: inset 7px block / 8px inline, radius 14, `alpha(primary, .16)`, spring. Fades out on pages not in the bar |
| Center "+" | 56px `Fab color="primary"`, raised 18px, primary glow. Runs the page's `primaryAction`; **hidden when the page has none** (slot width stays) |
| Badge | primary `Badge` on the icon, `max={99}` |

```ts
// src/components/shared/layout/BottomNav/styles.ts
import { alpha, SxProps, Theme } from '@mui/material';

export const BAR_HEIGHT = 60;
export const INDICATOR_INSET_BLOCK = 7;
export const INDICATOR_INSET_INLINE = 8;
export const INDICATOR_RADIUS = 14;

export const getBottomNavContainerStyle = (): SxProps<Theme> => ({
  flexShrink: 0,
  borderTop: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'background.paper',
  overflow: 'visible',
  paddingBottom: 'env(safe-area-inset-bottom)',
  zIndex: theme => theme.zIndex.appBar,
});

export const getBottomNavRowStyle = (): SxProps<Theme> => ({
  position: 'relative',
  height: BAR_HEIGHT,
  alignItems: 'stretch',
  overflow: 'visible',
});

export const getCenterSlotStyle = (): SxProps<Theme> => ({
  flex: 1,
  minWidth: 0,
  alignItems: 'center',
  justifyContent: 'center',
});

export const getItemButtonStyle = (): SxProps<Theme> => ({
  flex: 1,
  minWidth: 0,
  height: '100%',
  borderRadius: 0,
});

export const getItemContentStyle = (): SxProps<Theme> => ({
  position: 'relative',
  zIndex: 1,
  minWidth: 0,
  maxWidth: '100%',
  px: 0.5,
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
});

export const getActiveIndicatorColor = (theme: Theme) => alpha(theme.palette.primary.main, 0.16);

export const getItemIconStyle = (isActive: boolean): SxProps<Theme> => ({
  fontSize: 24,
  color: isActive ? 'primary.main' : 'text.secondary',
  transition: 'color 0.25s ease',
});

export const getItemLabelStyle = (isActive: boolean): SxProps<Theme> => ({
  fontSize: '0.625rem',
  lineHeight: 1,
  fontWeight: isActive ? 700 : 500,
  color: isActive ? 'primary.main' : 'text.secondary',
  maxWidth: '100%',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  transition: 'color 0.25s ease',
});

export const getCreateButtonStyle = (): SxProps<Theme> => ({
  width: 56,
  height: 56,
  transform: 'translateY(-18px)',
  boxShadow: theme => `0 6px 16px ${alpha(theme.palette.primary.main, 0.45)}`,
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  '&:active': { transform: 'translateY(-18px) scale(0.92)' },
});
```

```tsx
// src/components/shared/layout/BottomNav/BottomNavItem.tsx
import { ButtonBase, Typography } from '@mui/material';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

import {
  getItemButtonStyle,
  getItemContentStyle,
  getItemIconStyle,
  getItemLabelStyle,
} from '@/components/shared/layout/BottomNav/styles';
import Column from '@/components/shared/layout/containers/Column';
import { NavItemConfig } from '@/components/shared/layout/sidebar/navConfig';

interface BottomNavItemProps {
  item: NavItemConfig;
  isActive: boolean;
  onClick: () => void;
}

const BottomNavItem = forwardRef<HTMLButtonElement, BottomNavItemProps>(
  ({ item, isActive, onClick }, ref) => {
    const { t } = useTranslation('sidebar');
    const Icon = item.icon;
    const label = t(item.titleKey);

    return (
      <ButtonBase
        ref={ref}
        onClick={onClick}
        sx={getItemButtonStyle()}
        aria-label={label}
        aria-current={isActive ? 'page' : undefined}
      >
        <Column sx={getItemContentStyle()}>
          <Icon sx={getItemIconStyle(isActive)} />
          <Typography sx={getItemLabelStyle(isActive)}>{label}</Typography>
        </Column>
      </ButtonBase>
    );
  }
);

BottomNavItem.displayName = 'BottomNavItem';

export default BottomNavItem;
```

```tsx
// src/components/shared/layout/BottomNav/BottomNavCreateButton.tsx
import AddIcon from '@mui/icons-material/Add';
import { Fab } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { getCreateButtonStyle } from '@/components/shared/layout/BottomNav/styles';

interface BottomNavCreateButtonProps {
  onClick: (() => void) | null;
}

const BottomNavCreateButton = ({ onClick }: BottomNavCreateButtonProps) => {
  const { t } = useTranslation('common');

  if (!onClick) {
    return null;
  }

  return (
    <Fab color="primary" aria-label={t('buttons.create')} onClick={onClick} sx={getCreateButtonStyle()}>
      <AddIcon />
    </Fab>
  );
};

export default BottomNavCreateButton;
```

```tsx
// src/components/shared/layout/BottomNav/index.tsx
import { useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

import BottomNavCreateButton from '@/components/shared/layout/BottomNav/BottomNavCreateButton';
import BottomNavItem from '@/components/shared/layout/BottomNav/BottomNavItem';
import {
  BAR_HEIGHT,
  getActiveIndicatorColor,
  getBottomNavContainerStyle,
  getBottomNavRowStyle,
  getCenterSlotStyle,
  INDICATOR_INSET_BLOCK,
  INDICATOR_INSET_INLINE,
  INDICATOR_RADIUS,
} from '@/components/shared/layout/BottomNav/styles';
import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import { usePageHeaderContext } from '@/components/shared/layout/PageHeaderContext';
import { isRouteActive, NavItemConfig, navItems } from '@/components/shared/layout/sidebar/navConfig';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

const indicatorSpring = { type: 'spring', stiffness: 460, damping: 34, mass: 0.9 } as const;

const BottomNav = () => {
  const isSmallScreen = useIsSmallScreen();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { i18n } = useTranslation();
  const { primaryAction } = usePageHeaderContext();

  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ x: 0, width: 0, visible: false });
  const [animateSlide, setAnimateSlide] = useState(false);

  const activeIndex = navItems.findIndex(item => isRouteActive(location.pathname, item.route));

  useLayoutEffect(() => {
    const measure = () => {
      const el = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;

      if (!el) {
        setIndicator(prev => (prev.visible ? { ...prev, visible: false } : prev));

        return;
      }

      setIndicator({
        x: el.offsetLeft + INDICATOR_INSET_INLINE,
        width: Math.max(0, el.offsetWidth - INDICATOR_INSET_INLINE * 2),
        visible: true,
      });
    };

    measure();
    window.addEventListener('resize', measure);

    return () => window.removeEventListener('resize', measure);
  }, [activeIndex, isSmallScreen, i18n.language]);

  // The first position is applied without animation so the pill doesn't fly in on load.
  useEffect(() => {
    setAnimateSlide(true);
  }, []);

  if (!isSmallScreen) {
    return null;
  }

  const renderItem = (item: NavItemConfig, index: number) => (
    <BottomNavItem
      key={item.route}
      ref={el => {
        itemRefs.current[index] = el;
      }}
      item={item}
      isActive={index === activeIndex}
      onClick={() => navigate(item.route)}
    />
  );

  return (
    <Column component="nav" sx={getBottomNavContainerStyle()}>
      <Row sx={getBottomNavRowStyle()}>
        {/* Inline styles are not mirrored in RTL; physical left + measured offsetLeft is correct. */}
        <motion.div
          aria-hidden
          initial={false}
          animate={{ x: indicator.x, width: indicator.width, opacity: indicator.visible ? 1 : 0 }}
          transition={animateSlide ? indicatorSpring : { duration: 0 }}
          style={{
            position: 'absolute',
            left: 0,
            top: INDICATOR_INSET_BLOCK,
            height: BAR_HEIGHT - INDICATOR_INSET_BLOCK * 2,
            borderRadius: INDICATOR_RADIUS,
            backgroundColor: getActiveIndicatorColor(theme),
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
        {navItems.slice(0, 2).map((item, i) => renderItem(item, i))}
        <Row sx={getCenterSlotStyle()}>
          <BottomNavCreateButton onClick={primaryAction} />
        </Row>
        {navItems.slice(2).map((item, i) => renderItem(item, i + 2))}
      </Row>
    </Column>
  );
};

export default BottomNav;
```

## 5. Motion and animation

### 5.1 Timing tokens — STRUCTURAL

| Duration | Easing | Use |
|---|---|---|
| 150ms | `ease` | chips, small selectable surfaces: background / border / color |
| 160ms | `ease` | large tappable preview tiles: transform |
| 200ms | `ease` / `ease-in-out` | **default**: buttons, cards, nav color, chevrons, FAB press |
| 220ms | `ease` | segmented sliding thumb + label color |
| 250ms | `ease` | bottom-nav icon/label color, logo hover; dialog fade (MUI) |
| 300ms | `cubic-bezier(0.4, 0, 0.2, 1)` | sidebar width, sidebar sliding highlight |
| spring | `stiffness 460, damping 34, mass 0.9` | bottom-nav pill |
| MUI default | `Collapse` (300ms or `timeout="auto"`), `Drawer`, `Menu`, `Popover`, `Tooltip`, ripple | not customized |

### 5.2 Navigation motion

The top bar itself has **no animation**: it is a static frosted surface; its icons swap instantly. Motion lives here:

| Element | Behavior | Code |
|---|---|---|
| Bottom-nav pill | springs horizontally (and resizes) to the active tab; fades when no tab is active; no animation on first paint | §4.7 |
| Bottom-nav icon + label | color crossfade 250ms | §4.7 |
| Center "+" | press: `scale(0.92)` keeping the 18px raise, 200ms | §4.7 |
| Sidebar collapse | width 255 ↔ 64, 300ms | §4.6 |
| Sidebar highlight | pill slides vertically with `translateY`, 300ms; fades out (opacity) when no match | §4.6 |
| Sidebar row | text/icon color 200ms; MUI ripple | §4.6 |
| Collapsible nav group | `<Collapse in={isOpen} timeout="auto" unmountOnExit>`; after 320ms scroll the last child into view (`behavior: 'smooth', block: 'nearest'`) | |
| Section chevron | `rotate(180deg)`, 200ms (some places swap ExpandMore/ExpandLess instead) | §6.10 |
| Mobile drawer | MUI swipe-to-open/close; backdrop transition disabled except on iOS | §4.6 |
| Logo | hover `scale(1.05)`, 250ms | |

### 5.3 Button motion

| Button | Rest → hover → press |
|---|---|
| `contained` | flat → up 1px + `0 8px 16px` shadow → returns to 0. 200ms, from the theme |
| `outlined` | up 1px on hover |
| `text`, `IconButton` | background tint only; MUI ripple |
| `ButtonBase` rows / chips | ripple + 150ms background/border/color |
| Center FAB | press `scale(0.92)` |
| Large preview tile | hover `scale(1.02–1.04)`, press `scale(0.97–0.99)`, 100–160ms |
| Marketing / full-page CTA (pill) | hover up 2–3px + larger primary glow, 300ms; end arrow nudges 4px toward reading direction |

Nothing extra to write for normal buttons: use `<Button variant="contained">` and the theme animates it.

### 5.4 Surfaces and content

| Pattern | Spec |
|---|---|
| Clickable card lift | `transition: 'all 0.2s ease-in-out'`, hover `translateY(-2px)` + `borderColor: 'primary.main'` (or the entity color) |
| List row | hover `action.hover`, 200ms |
| Dialog (desktop) | fade 250ms, backdrop 50% black + 1px blur |
| Bottom sheet | MUI bottom drawer slide |
| Progressive disclosure in forms | wrap revealed fields in `<Collapse in={show} unmountOnExit>` |
| Toast countdown | 3px bar shrinking `width 100% → 0`, linear, equal to the auto-hide time (§6.9) |
| Swipe to delete | `framer-motion` `drag="x"`, constraint 150px toward the start edge, no elasticity, red layer opacity follows drag, snaps back; direction mirrored manually in RTL |
| Headline number | `react-countup`, 1.5s, only on hero metrics |
| Charts | animations disabled on large line charts |
| Refetch overlay | MUI `Fade` over content: blur 2px, dim, `CircularProgress size={36}` |
| Typing dots | opacity `0.3 → 1 → 0.3`, 1.2s, delays 0 / 0.2 / 0.4s |

### 5.5 Brand moments (loading, error)

- **Loading screen:** full screen `background.default`, faint 32px grid masked by a radial fade; app icon (110px) inside 3 pulsing rings (200px); caption fades up 0.55s later.
- **Rings:** `scale 0.7 → 1.3`, opacity `0 → 0.6 → 0`, 2.4s ease-out infinite, delays 0 / 0.6 / 1.2s.
- **Icon entry:** spring `scale .55 → 1.1 → .94 → 1.03 → 1`, 0.9s `cubic-bezier(0.22, 1, 0.36, 1)`.
- Both honor `prefers-reduced-motion`.

```tsx
// src/components/shared/feedback/PulseIcon.tsx
import { Box, SxProps, Theme } from '@mui/material';

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

const getRingStyle = (size: number, delay: number): SxProps<Theme> => ({
  position: 'absolute',
  width: size,
  height: size,
  borderRadius: '50%',
  border: '1px solid',
  borderColor: 'primary.main',
  opacity: 0,
  '@keyframes sonarPulse': {
    '0%': { transform: 'scale(0.7)', opacity: 0 },
    '20%': { opacity: 0.6 },
    '100%': { transform: 'scale(1.3)', opacity: 0 },
  },
  animation: `sonarPulse 2.4s ease-out ${delay}s infinite`,
  [REDUCED_MOTION]: { animation: 'none', opacity: 0 },
});

const getIconStyle = (size: number): SxProps<Theme> => ({
  position: 'relative',
  zIndex: 2,
  width: Math.round(size * 0.55),
  height: Math.round(size * 0.55),
  objectFit: 'contain',
  opacity: 0,
  '@keyframes iconSpring': {
    '0%': { transform: 'scale(0.55)', opacity: 0 },
    '55%': { transform: 'scale(1.1)', opacity: 1 },
    '75%': { transform: 'scale(0.94)' },
    '90%': { transform: 'scale(1.03)' },
    '100%': { transform: 'scale(1)', opacity: 1 },
  },
  animation: 'iconSpring 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards',
  [REDUCED_MOTION]: { animation: 'none', opacity: 1, transform: 'scale(1)' },
});

const PulseIcon = ({ src, alt, size = 200 }: { src: string; alt: string; size?: number }) => (
  <Box
    sx={{
      position: 'relative',
      width: size,
      height: size,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <Box sx={getRingStyle(size, 0)} />
    <Box sx={getRingStyle(size, 0.6)} />
    <Box sx={getRingStyle(size, 1.2)} />
    <Box component="img" src={src} alt={alt} sx={getIconStyle(size)} />
  </Box>
);

export default PulseIcon;
```

### 5.6 Marketing pages only (not the app)

| Pattern | Spec |
|---|---|
| Scroll reveal | `useInView(ref, { once: true, margin: '-80px 0px' })`; `opacity 0 → 1`, `y 20–32 → 0`, 0.6s, siblings delayed in 0.1s steps |
| Hero stagger | variants: `staggerChildren 0.15`, `delayChildren 0.4`; item `y 10 → 0`, 0.5s |
| CTA glow | box-shadow `0 0 20px → 48px → 20px` of primary (30% → 65%), 2.5s infinite |
| Side entry | `x: isRtl ? -24 : 24 → 0` |

## 6. Component recipes

| # | Component | Lyra name |
|---|---|---|
| 6.1 | Buttons and FAB | theme, `ActionFab` |
| 6.2 | Entity card with menu | `AccountCard`, `ActionMenu`, `MenuTriggerButton` |
| 6.3 | Dialog / bottom sheet | `LyraDialog` |
| 6.4 | Form fields and form dialog | `TextInput`, `RHFSelect`, `FormDialog` |
| 6.5 | Segmented toggle | `SegmentedToggle` |
| 6.6 | List row + icon frame | `RecentTransactionRow`, `CategoryIconFrame` |
| 6.7 | Chips and badges | various |
| 6.8 | Table | `TransactionsTableView` |
| 6.9 | Toasts and undo | `SnackbarProvider`, `UndoSnackbar` |
| 6.10 | Tabs, settings rows, progress | `SettingsModal`, `BudgetProgressRow` |

### 6.1 Buttons and FAB

| Intent | Props |
|---|---|
| Primary | `variant="contained"` (create buttons add `startIcon={<AddIcon />}`) |
| Cancel / secondary | `variant="outlined"` |
| Destructive | `variant="contained" color="error"` |
| Retry | `variant="outlined" color="error"` |
| Neutral choice (consent-style) | `variant="outlined" color="inherit"` |
| Tertiary / inline | `variant="text"`, or a `Link` 0.8125rem/600 primary with `underline="hover"` ("See all") |
| Icon-only | `IconButton` + translated `aria-label` |

Labels are never uppercased. Pending: `disabled={isPending}`; confirm buttons may add `startIcon={<CircularProgress size={16} color="inherit" />}`.

**Create action by platform:** `< md` bottom-nav "+" only. `≥ md` an inline contained button (end-aligned or in a toolbar) and, on dashboard-like pages, a fixed FAB.

```tsx
// src/pages/Items/ItemsHeader.tsx
import AddIcon from '@mui/icons-material/Add';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Row from '@/components/shared/layout/containers/Row';

const ItemsHeader = ({ onCreate }: { onCreate: () => void }) => {
  const { t } = useTranslation('items');

  return (
    <Row justifyContent="flex-end">
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={onCreate}
        sx={{ display: { xs: 'none', md: 'inline-flex' } }}
      >
        {t('actions.create')}
      </Button>
    </Row>
  );
};

export default ItemsHeader;
```

```tsx
// src/components/shared/ui/ActionFab.tsx
import AddIcon from '@mui/icons-material/Add';
import { Fab } from '@mui/material';
import { useTranslation } from 'react-i18next';

const ActionFab = ({ onClick }: { onClick: () => void }) => {
  const { t } = useTranslation('common');

  return (
    <Fab
      color="primary"
      aria-label={t('buttons.create')}
      onClick={onClick}
      sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1200 }}
    >
      <AddIcon />
    </Fab>
  );
};

export default ActionFab;
```

With several actions Lyra's FAB becomes a `SpeedDial` (direction up, labels always open). Render it only `≥ md`.

### 6.2 Entity card with ⋮ menu

Use for a grid of manageable entities. Click card = edit; ⋮ = secondary and destructive actions. Grid: `{ xs: 1, sm: 2, lg: 3 }` columns.

```tsx
// src/components/shared/ui/ActionMenu.tsx
import { Menu, MenuItem, MenuProps, Tooltip } from '@mui/material';
import { MouseEvent } from 'react';

export interface ActionMenuItem {
  label: string;
  onClick: () => void;
  color?: 'default' | 'error';
  disabled?: boolean;
  tooltip?: string;
}

interface ActionMenuProps extends Omit<MenuProps, 'open' | 'onClose'> {
  open: boolean;
  onClose: (event: MouseEvent<HTMLElement>) => void;
  items: ActionMenuItem[];
}

const ActionMenu = ({ open, onClose, items, ...menuProps }: ActionMenuProps) => (
  <Menu open={open} onClose={onClose} {...menuProps}>
    {items.map(item => {
      const menuItem = (
        <MenuItem
          key={item.label}
          disabled={item.disabled}
          onClick={event => {
            onClose(event);
            item.onClick();
          }}
          sx={item.color === 'error' ? { color: 'error.main' } : undefined}
        >
          {item.label}
        </MenuItem>
      );

      // A disabled action explains itself instead of silently doing nothing.
      if (item.disabled && item.tooltip) {
        return (
          <Tooltip key={item.label} title={item.tooltip} placement="left" arrow>
            <span>{menuItem}</span>
          </Tooltip>
        );
      }

      return menuItem;
    })}
  </Menu>
);

export default ActionMenu;
```

```tsx
// src/pages/Items/ItemCard.tsx
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Card, CardContent, IconButton, Typography } from '@mui/material';
import { MouseEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import ActionMenu from '@/components/shared/ui/ActionMenu';
import IconFrame from '@/components/shared/ui/IconFrame';

interface ItemCardProps {
  name: string;
  description: string;
  onEdit: () => void;
  onDelete: () => void;
}

const ItemCard = ({ name, description, onEdit, onDelete }: ItemCardProps) => {
  const { t } = useTranslation('items');
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const openMenu = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const closeMenu = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(null);
  };

  return (
    <>
      <Card
        onClick={onEdit}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          '&:hover': { transform: 'translateY(-2px)', borderColor: 'primary.main' },
        }}
      >
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Row spacing={1.5} alignItems="center">
            <IconFrame />
            <Column flex={1} spacing={0.25} sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={600} noWrap>
                {name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {description}
              </Typography>
            </Column>
            <IconButton
              size="small"
              onClick={openMenu}
              aria-label={t('actions.more')}
              sx={{ width: 32, height: 32, border: '2px solid', borderColor: 'divider', borderRadius: '12px' }}
            >
              <MoreVertIcon />
            </IconButton>
          </Row>
        </CardContent>
      </Card>
      <ActionMenu
        anchorEl={anchorEl}
        open={!!anchorEl}
        onClose={closeMenu}
        items={[{ label: t('actions.delete'), onClick: onDelete, color: 'error' }]}
      />
    </>
  );
};

export default ItemCard;
```

**Plain section card:** `Card` with `p: { xs: 2, sm: 2.5 }`; header row = `h5` title (`noWrap`) + end-aligned "See all" link shown only when there is data.

### 6.3 Dialog / bottom sheet

| | Content panel (default) | Confirmation (`forceDialog`) |
|---|---|---|
| `< md` | bottom sheet: top radius 20, 36×4 grab handle, `maxHeight 92vh`, full-width split actions (primary twice as wide) | centered dialog |
| `≥ md` | centered, `maxWidth="xs"` default (`sm`/`md` for bigger), radius 12, close X, actions sized to text | same |

Order actions in JSX as cancel, then primary; RTL mirrors them. The sheet renders no title bar: `title` shows only in the dialog variant.

```tsx
// src/components/dialogs/AppDialog.tsx
import { SvgIconComponent } from '@mui/icons-material';
import CloseIcon from '@mui/icons-material/Close';
import { alpha, Box, Dialog, DialogProps, DialogTitle, Drawer, Fade, IconButton, Typography, useTheme } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { forwardRef, ReactElement, ReactNode, Ref } from 'react';

import Row from '@/components/shared/layout/containers/Row';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

export interface BaseDialogProps {
  isOpen: boolean;
  closeDialog: () => void;
}

interface AppDialogProps extends BaseDialogProps, Omit<DialogProps, 'open' | 'onClose' | 'title'> {
  title: string;
  titleIcon?: SvgIconComponent;
  children: ReactNode;
  forceDialog?: boolean;
}

const FadeTransition = forwardRef(
  (props: TransitionProps & { children: ReactElement }, ref: Ref<unknown>) => (
    <Fade ref={ref} {...props} />
  )
);

FadeTransition.displayName = 'FadeTransition';

const SHEET_PAPER_STYLE = {
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  pb: 3,
  px: 2,
  maxHeight: '92vh',
  overflowY: 'auto',
  '& .MuiDialogActions-root': { width: '100%', pt: 1.5, pb: 0, px: 0 },
  '& .MuiDialogActions-root > .MuiStack-root': { width: '100%', m: 0, px: 0, pb: 0 },
  '& .MuiDialogActions-root .MuiButton-root': { flex: 1, minWidth: 0, py: 1.25 },
  '& .MuiDialogActions-root .MuiButton-containedPrimary, & .MuiDialogActions-root .MuiButton-containedError, & .MuiDialogActions-root .MuiButton-containedSecondary':
    { flex: 2 },
};

const AppDialog = ({
  isOpen,
  closeDialog,
  title,
  titleIcon: Icon,
  children,
  forceDialog = false,
  ...props
}: AppDialogProps) => {
  const isSmallScreen = useIsSmallScreen();
  const theme = useTheme();

  if (isSmallScreen && !forceDialog) {
    return (
      <Drawer
        anchor="bottom"
        open={isOpen}
        onClose={closeDialog}
        slotProps={{ paper: { sx: SHEET_PAPER_STYLE } }}
        sx={{ zIndex: theme.zIndex.modal }}
        onClick={event => event.stopPropagation()}
      >
        <Box sx={{ width: 36, height: 4, bgcolor: 'divider', borderRadius: 2, mx: 'auto', mt: 1.5, mb: 2 }} />
        {children}
      </Drawer>
    );
  }

  return (
    <Dialog
      fullWidth
      maxWidth="xs"
      slots={{ transition: FadeTransition }}
      slotProps={{
        transition: { timeout: 250 },
        backdrop: {
          sx: { backgroundColor: alpha(theme.palette.common.black, 0.5), backdropFilter: 'blur(1px)' },
        },
      }}
      sx={{ '& .MuiDialog-paper': { borderRadius: '12px', py: 1, px: 1 } }}
      {...props}
      open={isOpen}
      onClose={closeDialog}
      onClick={event => event.stopPropagation()}
    >
      <DialogTitle sx={{ p: 1 }}>
        <Row spacing={1} alignItems="flex-end">
          {Icon && <Icon sx={{ fontSize: 28, color: 'error.main' }} />}
          <Typography variant="h6" component="span" fontWeight={600} fontSize="1.1rem">
            {title}
          </Typography>
        </Row>
      </DialogTitle>
      <IconButton
        onClick={closeDialog}
        sx={{ position: 'absolute', right: 8, top: 8, color: 'grey.500' }}
      >
        <CloseIcon />
      </IconButton>
      {children}
    </Dialog>
  );
};

export default AppDialog;
```

Other mobile sheets (action list): plain `Drawer anchor="bottom"`, same handle, `subtitle2` heading, `ListItemButton` rows with `py: 1.5`. Desktop popover + mobile sheet (e.g. notifications): `Popover` 360px wide, radius 12, anchored to the end side; computed positions don't mirror, so choose `'left' | 'right'` from `theme.direction`.

Mount dialogs only while open: `{isOpen && <XDialog … />}`.

### 6.4 Form fields and form dialog

- Always the shared `TextInput` (variant `filled`, `fullWidth`), never raw `TextField` inside forms.
- Validation: zod schema via `zodResolver`, `mode: 'all'`. With a resolver, don't also pass `required`/`rules`.
- Error messages are **translation keys**; the field translates them with `{{field}}`.
- Wrappers: `TextInput`, `RHFSelect`, `RHFDatePicker` (mobile picker `< sm`, 40px day cells), `RHFToggleGroup` (sliding thumb), `Switch` rows.
- Lyra's `TextInput` also supports thousands separators and numeric coercion; the version below is the core.

```tsx
// src/components/shared/inputs/TextInput.tsx
import { TextField, TextFieldProps } from '@mui/material';
import { RegisterOptions, useController, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

type TextInputProps = Omit<TextFieldProps, 'name' | 'required'> & {
  name: string;
  label?: string;
  required?: boolean | string;
  rules?: RegisterOptions;
};

const TextInput = ({ name, label = '', required, rules, fullWidth = true, ...rest }: TextInputProps) => {
  const { t } = useTranslation('common');
  const { control } = useFormContext();

  const requiredRule = required && {
    required: typeof required === 'string' ? required : t('validation.required', { field: label }),
  };
  const { field, fieldState } = useController({
    name,
    control,
    rules: { ...requiredRule, ...rules },
  });
  const fieldError = fieldState.error?.message
    ? t(fieldState.error.message, { field: label })
    : undefined;

  return (
    <TextField
      variant="filled"
      label={label}
      {...field}
      value={field.value ?? ''}
      fullWidth={fullWidth}
      helperText={fieldError}
      error={!!fieldError}
      {...rest}
      sx={[
        rest.multiline ? { '& .MuiInputBase-root': { height: 'auto', alignItems: 'flex-start' } } : {},
        ...(Array.isArray(rest.sx) ? rest.sx : [rest.sx]),
      ]}
    />
  );
};

export default TextInput;
```

```tsx
// src/components/shared/inputs/RHFSelect.tsx
import { MenuItem } from '@mui/material';

import TextInput from '@/components/shared/inputs/TextInput';

interface RHFSelectProps {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  required?: boolean | string;
}

const RHFSelect = ({ options, ...props }: RHFSelectProps) => (
  <TextInput {...props} select>
    {options.map(option => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </TextInput>
);

export default RHFSelect;
```

```tsx
// src/components/dialogs/FormDialog.tsx
import { Breakpoint, Button, DialogActions, DialogContent } from '@mui/material';
import { ReactNode } from 'react';
import { FieldValues, SubmitHandler, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import AppDialog, { BaseDialogProps } from '@/components/dialogs/AppDialog';
import Column from '@/components/shared/layout/containers/Column';

interface FormDialogProps<T extends FieldValues> extends BaseDialogProps {
  title: string;
  onSubmit: (data: T) => void;
  children: ReactNode;
  isUpdateForm?: boolean;
  maxWidth?: Breakpoint;
}

const FormDialog = <T extends FieldValues>({
  isOpen,
  closeDialog,
  title,
  onSubmit,
  children,
  isUpdateForm = false,
  maxWidth = 'xs',
}: FormDialogProps<T>) => {
  const { t } = useTranslation('common');
  const { reset, handleSubmit } = useFormContext<T>();

  const closeForm = () => {
    reset();
    closeDialog();
  };

  const submitForm: SubmitHandler<T> = data => {
    onSubmit(data);
    reset();
    closeDialog();
  };

  return (
    <AppDialog closeDialog={closeForm} isOpen={isOpen} title={title} maxWidth={maxWidth}>
      <form onSubmit={handleSubmit(submitForm)} noValidate>
        <DialogContent sx={{ pt: 1 }}>
          <Column spacing={2}>{children}</Column>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeForm} variant="outlined">
            {t('buttons.cancel')}
          </Button>
          <Button type="submit" variant="contained">
            {isUpdateForm ? t('buttons.update') : t('buttons.create')}
          </Button>
        </DialogActions>
      </form>
    </AppDialog>
  );
};

export default FormDialog;
```

`FormDialog` closes immediately on submit. If the form must stay open on server error (e.g. "name taken"), compose `AppDialog` yourself: `await mutateAsync`, then `alertSuccess` + close; on a known error code `methods.setError('name', …)`; otherwise `alertError`.

```tsx
// src/pages/Items/CreateItemDialog.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { BaseDialogProps } from '@/components/dialogs/AppDialog';
import FormDialog from '@/components/dialogs/FormDialog';
import RHFSelect from '@/components/shared/inputs/RHFSelect';
import TextInput from '@/components/shared/inputs/TextInput';

const ItemFormSchema = z.object({
  name: z.string().min(1, 'validation.required'),
  room: z.string().min(1, 'validation.required'),
});

type ItemFormValues = z.infer<typeof ItemFormSchema>;

interface CreateItemDialogProps extends BaseDialogProps {
  onCreate: (values: ItemFormValues) => void;
}

const CreateItemDialog = ({ isOpen, closeDialog, onCreate }: CreateItemDialogProps) => {
  const { t } = useTranslation('items');
  const methods = useForm<ItemFormValues>({
    resolver: zodResolver(ItemFormSchema),
    defaultValues: { name: '', room: '' },
    mode: 'all',
  });

  return (
    <FormProvider {...methods}>
      <FormDialog
        isOpen={isOpen}
        closeDialog={closeDialog}
        title={t('actions.create')}
        onSubmit={onCreate}
      >
        <TextInput name="name" label={t('fields.name')} />
        <RHFSelect
          name="room"
          label={t('fields.room')}
          options={[
            { value: 'kitchen', label: t('rooms.kitchen') },
            { value: 'garden', label: t('rooms.garden') },
          ]}
        />
      </FormDialog>
    </FormProvider>
  );
};

export default CreateItemDialog;
```

### 6.5 Segmented toggle

2–4 short, mutually exclusive view options (range, sort). For status filters use chips (§6.7); for a form value use `RHFToggleGroup` (same look plus a thumb that slides 220ms, 1px border in the option color, fill at ~12% of it).

```ts
// src/components/shared/ui/segmentedToggleStyles.ts
import { alpha, SxProps, Theme } from '@mui/material';

export const getSegmentedToggleStyle = (): SxProps<Theme> => ({
  p: '4px',
  borderRadius: '12px',
  bgcolor: theme => alpha(theme.palette.text.secondary, 0.08),
});

export const getSegmentedOptionStyle = (isSelected: boolean): SxProps<Theme> => ({
  px: 1.5,
  py: 0.5,
  borderRadius: '8px',
  fontSize: '0.8125rem',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  color: isSelected ? 'primary.main' : 'text.secondary',
  bgcolor: theme => (isSelected ? alpha(theme.palette.primary.main, 0.16) : 'transparent'),
});
```

```tsx
// src/components/shared/ui/SegmentedToggle.tsx
import { ButtonBase } from '@mui/material';

import Row from '@/components/shared/layout/containers/Row';
import {
  getSegmentedOptionStyle,
  getSegmentedToggleStyle,
} from '@/components/shared/ui/segmentedToggleStyles';

interface SegmentedToggleProps<TValue extends string> {
  options: { value: TValue; label: string }[];
  value: TValue;
  onChange: (value: TValue) => void;
  ariaLabel?: string;
}

const SegmentedToggle = <TValue extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedToggleProps<TValue>) => (
  <Row role="group" aria-label={ariaLabel} spacing={0.5} sx={getSegmentedToggleStyle()}>
    {options.map(option => (
      <ButtonBase
        key={option.value}
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        sx={getSegmentedOptionStyle(value === option.value)}
      >
        {option.label}
      </ButtonBase>
    ))}
  </Row>
);

export default SegmentedToggle;
```

### 6.6 List row + icon frame

Anatomy: `[36–40px tinted icon] [title body2/500 + subtitle caption, minWidth 0, noWrap] [value body1/700, flexShrink 0]`. Whole row is a `ButtonBase`. Grouped lists on mobile: flat rows (radius 0) separated by 1px dividers, first/last rounded 12, day header `caption` 600 `text.secondary`.

```tsx
// src/components/shared/ui/IconFrame.tsx
import { SvgIconComponent } from '@mui/icons-material';
import CategoryIcon from '@mui/icons-material/Category';
import { alpha, Box, useTheme } from '@mui/material';

const FRAME_DIMENSIONS = {
  small: { frame: 28, icon: 16, radius: '8px' },
  medium: { frame: 40, icon: 20, radius: '12px' },
} as const;

interface IconFrameProps {
  color?: string;
  icon?: SvgIconComponent;
  size?: keyof typeof FRAME_DIMENSIONS;
}

const IconFrame = ({ color, icon: Icon = CategoryIcon, size = 'medium' }: IconFrameProps) => {
  const theme = useTheme();
  const resolvedColor = color ?? theme.palette.text.secondary;
  const { frame, icon: iconSize, radius } = FRAME_DIMENSIONS[size];

  return (
    <Box
      sx={{
        backgroundColor: alpha(resolvedColor, 0.125),
        borderRadius: radius,
        width: frame,
        height: frame,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon sx={{ color: resolvedColor, fontSize: iconSize }} />
    </Box>
  );
};

export default IconFrame;
```

```tsx
// src/pages/Items/ItemRow.tsx
import { ButtonBase, Typography } from '@mui/material';

import Column from '@/components/shared/layout/containers/Column';
import IconFrame from '@/components/shared/ui/IconFrame';

interface ItemRowProps {
  title: string;
  subtitle: string;
  value: string;
  onSelect: () => void;
}

const ItemRow = ({ title, subtitle, value, onSelect }: ItemRowProps) => (
  <ButtonBase
    onClick={onSelect}
    sx={{
      width: '100%',
      justifyContent: 'flex-start',
      textAlign: 'start',
      borderRadius: 2,
      px: 1,
      py: 0.75,
      gap: 1.5,
      '&:hover': { backgroundColor: 'action.hover' },
    }}
  >
    <IconFrame />
    <Column sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="body2" fontWeight={500} noWrap>
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary" noWrap>
        {subtitle}
      </Typography>
    </Column>
    <Typography variant="body1" fontWeight={700} sx={{ flexShrink: 0 }}>
      {value}
    </Typography>
  </ButtonBase>
);

export default ItemRow;
```

**Swipe to delete** (mobile lists): wrap the row; a `error.main` layer with delete icon + short label sits behind it (§5.4). Show a one-time hint.

### 6.7 Chips and badges

| Kind | Spec |
|---|---|
| Filter chip | `size="small"`, selected `variant="filled" color="primary"`, else `outlined default`; row with `flexWrap="wrap"` |
| Status chip | `size="small" color="warning"`, height 22, 0.7rem; clickable if actionable (`stopPropagation`) |
| Metric chip | height 22–24, weight 600–700, bg = color @ ~10–12%, text = color, no border |
| Quick-pick pill | `ButtonBase`, radius 999, `px 1.5 py .75`, `action.hover` bg + divider border; active = primary fill |
| Toolbar "reset" chip | outlined error, 40px tall to match controls; icon-only when narrow |
| Count badge | `Badge`: `error` for action needed, `primary` dot for unseen info; cap with `max` |

```tsx
// src/pages/Items/StatusFilter.tsx
import { Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Row from '@/components/shared/layout/containers/Row';

const STATUSES = ['open', 'done', 'archived'] as const;

type Status = (typeof STATUSES)[number];

const StatusFilter = ({ status, onChange }: { status: Status; onChange: (status: Status) => void }) => {
  const { t } = useTranslation('items');

  return (
    <Row spacing={1} flexWrap="wrap">
      {STATUSES.map(option => (
        <Chip
          key={option}
          label={t(`filters.${option}`)}
          variant={status === option ? 'filled' : 'outlined'}
          color={status === option ? 'primary' : 'default'}
          size="small"
          onClick={() => onChange(option)}
        />
      ))}
    </Row>
  );
};

export default StatusFilter;
```

### 6.8 Table

Desktop only for dense, sortable data; **render cards/rows below `md`**. Sticky header, header bg `background.paper` weight 600, dividers between rows, row click = edit, actions column centered (`stopPropagation`), `TablePagination` 10/20/50 with translated labels. Lyra places toolbar + table inside one `Paper` with radius 24.

```tsx
// src/pages/Items/ItemsTable.tsx
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';

interface Item {
  id: string;
  name: string;
  room: string;
}

interface ItemsTableProps {
  items: Item[];
  onSelect: (item: Item) => void;
  onDelete: (item: Item) => void;
}

const ItemsTable = ({ items, onSelect, onDelete }: ItemsTableProps) => {
  const { t } = useTranslation('items');

  return (
    <Column flex={1} minHeight={0} sx={{ overflow: 'hidden' }}>
      <TableContainer sx={{ flex: 1, minHeight: 0 }}>
        <Table
          stickyHeader
          sx={{
            borderCollapse: 'separate',
            borderSpacing: 0,
            '& th': { backgroundColor: 'background.paper', fontWeight: 600, color: 'text.primary' },
            '& th, & td': { borderBottom: '1px solid', borderColor: 'divider' },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>{t('table.name')}</TableCell>
              <TableCell>{t('table.room')}</TableCell>
              <TableCell align="center">{t('table.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map(item => (
              <TableRow
                key={item.id}
                onClick={() => onSelect(item)}
                sx={{
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease',
                  '&:hover': { backgroundColor: 'action.hover' },
                }}
              >
                <TableCell>
                  <Typography variant="body2" noWrap>
                    {item.name}
                  </Typography>
                </TableCell>
                <TableCell>{item.room}</TableCell>
                <TableCell align="center">
                  <IconButton
                    color="error"
                    aria-label={t('actions.delete')}
                    onClick={event => {
                      event.stopPropagation();
                      onDelete(item);
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Column>
  );
};

export default ItemsTable;
```

### 6.9 Toasts and undo

| | Feedback toast | Undo snackbar |
|---|---|---|
| When | result of a mutation | reversible delete / quick action |
| Position | top-right `< sm`, bottom-right otherwise (mirrored in RTL) | bottom center |
| Duration | 4s | 5s |
| Look | MUI `Alert` tinted by severity + countdown bar | `Paper elevation={6}`, message + bold text button + countdown bar |

One toast at a time; a new one replaces it. API: `alertSuccess | alertError | alertWarning | alertInfo`.

```tsx
// src/providers/SnackbarProvider.tsx
import { Alert, alpha, Box, Snackbar, useTheme } from '@mui/material';
import { createContext, ReactNode, useContext, useState } from 'react';

import { useIsMobile } from '@/hooks/common/useIsMobile';

const AUTO_HIDE_DURATION = 4000;

type AlertSeverity = 'success' | 'error' | 'warning' | 'info';

interface SnackbarContextValue {
  alertSuccess: (message: string) => void;
  alertError: (message: string) => void;
  alertWarning: (message: string) => void;
  alertInfo: (message: string) => void;
}

const SnackbarContext = createContext<SnackbarContextValue | undefined>(undefined);

export const SnackbarProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<AlertSeverity>('info');
  const [snackbarKey, setSnackbarKey] = useState(0);
  const isMobile = useIsMobile();
  const theme = useTheme();
  const color = theme.palette[severity].main;

  const showAlert = (nextMessage: string, nextSeverity: AlertSeverity) => {
    setMessage(nextMessage);
    setSeverity(nextSeverity);
    setOpen(true);
    setSnackbarKey(key => key + 1);
  };

  const closeSnackbar = () => setOpen(false);

  const value: SnackbarContextValue = {
    alertSuccess: text => showAlert(text, 'success'),
    alertError: text => showAlert(text, 'error'),
    alertWarning: text => showAlert(text, 'warning'),
    alertInfo: text => showAlert(text, 'info'),
  };

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={AUTO_HIDE_DURATION}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: isMobile ? 'top' : 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={severity}
          sx={{
            width: '100%',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden',
            bgcolor: alpha(color, 0.12),
            border: `1px solid ${alpha(color, 0.25)}`,
            color,
            '& .MuiAlert-icon': { color },
            '& .MuiAlert-action': { pt: 0, color },
          }}
        >
          {message}
          <Box
            key={snackbarKey}
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              height: '3px',
              bgcolor: color,
              '@keyframes snackbarProgress': { from: { width: '100%' }, to: { width: '0%' } },
              animation: `snackbarProgress ${AUTO_HIDE_DURATION}ms linear forwards`,
            }}
          />
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  );
};

export const useSnackbar = () => {
  const context = useContext(SnackbarContext);

  if (!context) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }

  return context;
};
```

```tsx
// src/components/shared/ui/UndoSnackbar.tsx
import { Box, Button, keyframes, Paper, Snackbar, Typography } from '@mui/material';

import Row from '@/components/shared/layout/containers/Row';

const depleteProgress = keyframes`
  from { width: 100%; }
  to { width: 0%; }
`;

interface UndoSnackbarProps {
  open: boolean;
  message: string;
  undoLabel: string;
  duration?: number;
  onUndo: () => void;
  onExpire: () => void;
}

const UndoSnackbar = ({ open, message, undoLabel, duration = 5000, onUndo, onExpire }: UndoSnackbarProps) => (
  <Snackbar open={open} autoHideDuration={null} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
    <Paper elevation={6} sx={{ minWidth: 300, overflow: 'hidden', borderRadius: 2 }}>
      <Row alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.5 }}>
        <Typography variant="body2" color="text.primary">
          {message}
        </Typography>
        <Button variant="text" size="small" onClick={onUndo} sx={{ fontWeight: 700, minWidth: 'auto', ml: 2 }}>
          {undoLabel}
        </Button>
      </Row>
      {open && (
        // The bar is the timer: the action commits when its animation ends.
        // Give it a key that changes per pending action to restart it.
        <Box
          onAnimationEnd={onExpire}
          sx={{ height: 3, bgcolor: 'primary.main', animation: `${depleteProgress} ${duration}ms linear forwards` }}
        />
      )}
    </Paper>
  </Snackbar>
);

export default UndoSnackbar;
```

### 6.10 Tabs, settings rows, progress

- **Settings dialog:** `≥ md` fixed height `min(680px, calc(100% - 32px))`, 220px side list (`background.default`, `borderInlineEnd`) with 40px radius-8 buttons (active `alpha(primary,.14)`), scrolling panel `px: 3`. `< md` MUI `Tabs` (`scrollable` if > 3, else `fullWidth`, no scroll buttons) above a scrolling panel `78dvh`.
- **Progress:** `LinearProgress` height 8–10, rounded, neutral track, bar colored by status or entity.
- **Banner:** tinted row (§2.6), radius 8, one sentence + inline primary link + dismiss X (dismissal kept in `sessionStorage`).

```tsx
// src/components/shared/ui/SettingsRow.tsx
import { Typography } from '@mui/material';
import { ReactNode } from 'react';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';

interface SettingsRowProps {
  label: string;
  helper?: string;
  children: ReactNode;
}

const SettingsRow = ({ label, helper, children }: SettingsRowProps) => (
  <Row alignItems="center" justifyContent="space-between" spacing={2} sx={{ py: 1.5 }}>
    <Column spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="body2" fontWeight={600}>
        {label}
      </Typography>
      {helper && (
        <Typography variant="caption" color="text.secondary">
          {helper}
        </Typography>
      )}
    </Column>
    {children}
  </Row>
);

export default SettingsRow;
```

Group rows with a `subtitle1`/700 title and `<Column divider={<Divider />}>`.

```tsx
// src/components/shared/ui/ExpandableSection.tsx
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Collapse, ListItemButton, Typography } from '@mui/material';
import { ReactNode } from 'react';

interface ExpandableSectionProps {
  title: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}

const ExpandableSection = ({ title, isExpanded, onToggle, children }: ExpandableSectionProps) => (
  <>
    <ListItemButton
      aria-expanded={isExpanded}
      onClick={onToggle}
      sx={{ flexGrow: 0, height: 36, px: 2, borderRadius: '12px', justifyContent: 'space-between' }}
    >
      <Typography variant="caption" fontWeight={600} color="text.secondary">
        {title}
      </Typography>
      <ExpandMoreIcon
        sx={{
          fontSize: 18,
          color: 'text.secondary',
          transform: isExpanded ? 'rotate(180deg)' : 'none',
          transition: 'transform 0.2s ease',
        }}
      />
    </ListItemButton>
    <Collapse in={isExpanded} unmountOnExit>
      {children}
    </Collapse>
  </>
);

export default ExpandableSection;
```

### Icons

`@mui/icons-material`, filled style by default; `Outlined`/`Rounded` appear occasionally. Import one per path (`@mui/icons-material/Add`). Type icon props as `SvgIconComponent`. Sizes: `small` (20) in buttons and menus, 24 nav, 32 in empty-state circle, 40–48 inline empty/error.

## 7. State patterns

Order inside a data component: **loading → error → empty → content**. Each state is its own component; no loading logic inside the content component.

| State | Pattern |
|---|---|
| Loading | dedicated `XSkeleton` mirroring the real layout (same card, grid, row heights); keep real static titles; never a full-page spinner for data |
| Next page / refetch | small `CircularProgress` (24) at list end, or dim overlay (§5.4) |
| App boot | branded loading screen (§5.5) |
| Empty (page) | dashed card: icon in 64px circle, title, why it matters, one CTA |
| Empty (filtered) | same, muted icon, CTA back to the default filter (`outlined`) |
| Empty (first run) | 2 side-by-side option cards, recommended one with primary border + contained button |
| Empty (inside card) | centered 40px muted icon, `subtitle1`, `body2`, button |
| Error (region) | error icon, translated message, outlined error "Retry" → `refetch` |
| Error (crash) | `ErrorBoundary` full screen with reload |
| Offline / maintenance | dedicated full page |

Query defaults: `staleTime: 30_000`, retry up to 2 times, never on 401. Mutations invalidate query keys, then toast.

```tsx
// src/pages/Items/ItemsSkeleton.tsx
import { Skeleton } from '@mui/material';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';

const ItemsSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <Column spacing={1}>
    {Array.from({ length: rows }, (_, index) => (
      <Row key={index} spacing={1.5} alignItems="center" sx={{ px: 1, py: 0.75 }}>
        <Skeleton variant="rounded" width={40} height={40} sx={{ flexShrink: 0 }} />
        <Column sx={{ flex: 1 }}>
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="40%" />
        </Column>
        <Skeleton variant="text" width={56} />
      </Row>
    ))}
  </Column>
);

export default ItemsSkeleton;
```

Card grids: `Skeleton variant="rounded" height={180}` inside the same grid as the cards.

```tsx
// src/components/shared/ui/EmptyState.tsx
import { SvgIconComponent } from '@mui/icons-material';
import { Button, Card, CardContent, Typography } from '@mui/material';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  variant?: 'contained' | 'outlined';
}

interface EmptyStateProps {
  icon: SvgIconComponent;
  title: string;
  description: string;
  action?: EmptyStateAction;
  isMuted?: boolean;
}

const EmptyState = ({ icon: Icon, title, description, action, isMuted = false }: EmptyStateProps) => (
  <Card sx={{ borderRadius: 2, border: '1px dashed', borderColor: 'divider', boxShadow: 'none' }}>
    <CardContent sx={{ py: { xs: 5, sm: 7 }, px: 3 }}>
      <Column spacing={2} alignItems="center" sx={{ textAlign: 'center' }}>
        <Row
          alignItems="center"
          justifyContent="center"
          sx={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: 'action.hover' }}
        >
          <Icon sx={{ fontSize: 32, color: isMuted ? 'text.secondary' : 'primary.main' }} />
        </Row>
        <Typography variant="h6" fontWeight={600}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 480 }}>
          {description}
        </Typography>
        {action && (
          <Button variant={action.variant ?? 'contained'} onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </Column>
    </CardContent>
  </Card>
);

export default EmptyState;
```

**Copy rule:** an empty state says what the thing is for and what to do next ("Add your first task so everyone sees what's due this week"), not just "No tasks".

```tsx
// src/components/shared/ui/ErrorState.tsx
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { Button, Typography } from '@mui/material';

import Column from '@/components/shared/layout/containers/Column';

interface ErrorStateProps {
  message: string;
  retryLabel: string;
  retry: () => void;
}

const ErrorState = ({ message, retryLabel, retry }: ErrorStateProps) => (
  <Column alignItems="center" justifyContent="center" spacing={1.5} sx={{ flex: 1, py: 2 }}>
    <ErrorOutlineIcon sx={{ fontSize: 40, color: 'error.main', opacity: 0.8 }} />
    <Typography variant="body2" color="error" align="center">
      {message}
    </Typography>
    <Button variant="outlined" color="error" onClick={retry}>
      {retryLabel}
    </Button>
  </Column>
);

export default ErrorState;
```

```tsx
// src/pages/Items/ItemsContent.tsx
import TaskIcon from '@mui/icons-material/TaskAlt';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import EmptyState from '@/components/shared/ui/EmptyState';
import ErrorState from '@/components/shared/ui/ErrorState';
import ItemRow from '@/pages/Items/ItemRow';
import ItemsSkeleton from '@/pages/Items/ItemsSkeleton';

interface ItemsContentProps {
  items: { id: string; name: string; room: string; due: string }[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  onCreate: () => void;
  onSelect: (id: string) => void;
}

const ItemsContent = ({ items, isLoading, isError, refetch, onCreate, onSelect }: ItemsContentProps) => {
  const { t } = useTranslation('items');

  if (isLoading) {
    return <ItemsSkeleton />;
  }

  if (isError) {
    return <ErrorState message={t('errors.loadFailed')} retryLabel={t('errors.retry')} retry={refetch} />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={TaskIcon}
        title={t('empty.title')}
        description={t('empty.body')}
        action={{ label: t('empty.cta'), onClick: onCreate }}
      />
    );
  }

  return (
    <Column spacing={1}>
      {items.map(item => (
        <ItemRow
          key={item.id}
          title={item.name}
          subtitle={item.room}
          value={item.due}
          onSelect={() => onSelect(item.id)}
        />
      ))}
    </Column>
  );
};

export default ItemsContent;
```

### Destructive confirmations

| Rule | |
|---|---|
| Surface | centered dialog on **every** breakpoint (`forceDialog`); never a bottom sheet or sheet-on-sheet |
| Title | question naming the object: "Delete {{name}}?" |
| Body | consequence in one or two lines; preview affected data when it exists (skeleton while loading; require a replacement choice if records must move) |
| Buttons | calm outlined Cancel + `contained color="error"` with the verb ("Delete", "Leave", "Remove") |
| Pending | disable confirm (and cancel); close on success; toast both outcomes |
| Alternative | for cheap, frequent deletes: optimistic removal + `UndoSnackbar`, no dialog. Restore cache on undo/failure; flush the pending delete on unmount/unload and before starting another |

```tsx
// src/pages/Items/DeleteItemDialog.tsx
import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import AppDialog, { BaseDialogProps } from '@/components/dialogs/AppDialog';

interface DeleteItemDialogProps extends BaseDialogProps {
  name: string;
  isPending: boolean;
  confirmDelete: () => void;
}

const DeleteItemDialog = ({ isOpen, closeDialog, name, isPending, confirmDelete }: DeleteItemDialogProps) => {
  const { t } = useTranslation('items');
  const { t: tCommon } = useTranslation('common');

  return (
    <AppDialog isOpen={isOpen} closeDialog={closeDialog} title={t('delete.title', { name })} forceDialog>
      <DialogContent sx={{ pt: 1 }}>
        <Typography variant="body2" color="text.secondary">
          {t('delete.body')}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeDialog} variant="outlined" disabled={isPending}>
          {tCommon('buttons.cancel')}
        </Button>
        <Button onClick={confirmDelete} variant="contained" color="error" disabled={isPending}>
          {tCommon('buttons.delete')}
        </Button>
      </DialogActions>
    </AppDialog>
  );
};

export default DeleteItemDialog;
```

## 8. RTL, i18n and long translations

### How direction works (all four are required)

1. `<html lang dir>` set from the language (and a default in `index.html`).
2. `theme.direction` (drives MUI component logic).
3. Emotion cache with `stylis-plugin-rtl` (mirrors CSS).
4. Font family switch for Hebrew.

### What gets mirrored automatically

| Written in `sx` / theme / keyframes | In RTL |
|---|---|
| `left`/`right`, `ml`/`mr`, `pl`/`pr`, `borderLeft`/`Right`, corner radii | **mirrored** — write for LTR, don't branch |
| `textAlign: 'left'`, horizontal `box-shadow` offset, `transform: translateX()` | **mirrored** |
| CSS `direction: ltr` | **flipped to rtl** — use the `dir="ltr"` HTML attribute instead |
| Logical properties (`marginInlineStart`, `borderInlineEnd`, `textAlign: 'start'`) | resolve from `dir`; also fine. Preferred for new code |
| `linear-gradient(90deg, …)` | **not** mirrored |

| **Not** mirrored — handle in code | How |
|---|---|
| `style={{…}}` inline styles, framer-motion `x`/`drag` | branch on direction, or measure with `offsetLeft` |
| `anchorOrigin`/`transformOrigin` on `Menu`/`Popover` | pick `'left'`/`'right'` from `theme.direction` |
| `Tooltip placement="left"/"right"` | rely on auto-flip, or pick by direction |
| Directional icons (back, forward, chevrons, send) | swap the icon, or `sx={{ transform: theme => (theme.direction === 'rtl' ? 'scaleX(-1)' : 'none') }}` (the plugin does not mirror `scaleX`) |
| Vertical-only animations, `translateY` | nothing to do |

MUI `Drawer anchor="left"` opens from the right in RTL.

### Numbers, money, mixed text

- Wrap numbers with signs, currency or ranges in an LTR span: `<Typography component="span" dir="ltr">`. Lyra routes all currency through one `CurrencyText` component (`Intl.NumberFormat`, optional sign and success/error color). Create the equivalent for any formatted unit.
- Dates: `dayjs.locale()` follows `languageChanged`; pass the MUI `heIL` picker texts to `LocalizationProvider`.

### Fonts

| Language | Intended | Actual today |
|---|---|---|
| English | Nunito | Nunito ✓ |
| Hebrew | Heebo | ⚠️ Heebo is never loaded, and the override only changes `typography.fontFamily`, not the already-built variants. Hebrew renders in a system fallback font |

### i18n setup

- One JSON file per namespace per language: `locales/{en,he}/<feature>.json`; `common` is the default namespace.
- `LanguageDetector` with `order: ['localStorage']`, `fallbackLng: 'he'`.
- No hardcoded user-facing strings, including `aria-label`s.
- Language picker: flag `IconButton` → menu of `{ code, native label, flag }`.

### Long translations

| Rule | Code |
|---|---|
| Flex text column can shrink | `sx={{ minWidth: 0, flex: 1 }}` |
| Single-line titles truncate | `noWrap` (or `whiteSpace/overflow/textOverflow`) |
| Trailing values, icons, chips never shrink | `flexShrink: 0` |
| Button/chip labels stay on one line | `whiteSpace: 'nowrap'` |
| Chip and header rows wrap | `flexWrap="wrap"` + `rowGap` |
| Descriptions wrap, with a measure | `maxWidth: 480` |
| Tight nav labels ellipsize | bottom-nav item pattern (§4.7) |
| No fixed widths on text containers | use `minWidth`, flex, or grid |

Test both languages at 360px width.

## 9. Do / Don't

| Do | Don't |
|---|---|
| Use palette tokens (`'primary.main'`, `alpha(theme.palette.x.main, n)`) | Hardcode hex/rgba in components (Lyra has ~160 hex and ~130 rgba occurrences, including three different "brand purples") |
| Use `borderRadius` from the radius table | Assume `borderRadius: 2` means 2px or 16px — it is 8px |
| Let the theme's card radius apply, or choose from the table | Mix 8 / 12 / 16 / 24 on cards, as Lyra does |
| One shared confirm dialog with variable copy | Write a new delete dialog per entity (Lyra does) |
| `forceDialog` on every confirmation | Let a confirmation become a bottom sheet |
| Translate error states and `aria-label`s | Hardcode "Retry" / "Failed to load X" (Lyra's `EntityError`, `EditAndDeleteButtons`) |
| `height: 'auto'` on multiline inputs | Rely on the 56px `InputBase` height |
| `viewport-fit=cover` in the viewport meta | Expect `env(safe-area-inset-bottom)` to work without it |
| `100dvh` for full-height | `100vh` (Lyra's sidebar and a few pages) |
| One breakpoint for one decision | Drawer shows `< md` but its close button only `< sm` |
| Stable callbacks into header slots | Inline functions in `usePrimaryAction` / `useNavBarActions` |
| Add `prefers-reduced-motion` to new animations | Copy Lyra's gaps (only loading and crash screens honor it) |
| Static imports for route pages | `React.lazy` route pages in a cached PWA (stale chunks → crash screen) |
| Key a countdown bar by the pending action's id | `key={Date.now()}` (restarts on any re-render) |
| Await the mutation before closing a form that can fail | Close first and toast the error after |
| Format numbers/currency in one component | Concatenate currency symbols by hand |
| Detect RTL with `theme.direction` or `i18n.dir()` | `i18n.language === 'he'` scattered around |
| Move `LocalizationProvider` into a component that re-renders on language change | Read `i18n.language` once at the provider root (Lyra: picker locale updates only after reload) |

## 10. Open items and inconsistencies

Decide these before (or while) building the next app.

**Could not determine**
1. No brand guidelines document exists in the Lyra repo or its notes: logo usage, voice, illustration style and an accent color are undefined.
2. Values were read from source; nothing was checked visually in a running app. Contrast and rendering are unverified.
3. Whether the translucent/blur look is a deliberate signature or incidental (it is applied globally, including buttons and inputs).
4. PWA behavior: the service worker file is entirely commented out; the intended offline strategy is unclear.

**Needs your decision**

| # | Issue | Options |
|---|---|---|
| 5 | Hebrew font: Heebo not loaded and not reaching variants | load Heebo and pass it into `createTheme` typography · or drop it and accept system Hebrew |
| 6 | No `info` palette | add `info` to `BrandPalette` · keep MUI blue |
| 7 | Card radius 8 / 12 / 16 / 24 | pick one (theme says 16) |
| 8 | Dialog radius: theme 20, actual dialogs 12 | align theme to 12 · or remove overrides |
| 9 | Confirm dialog: documented rule says one reusable component; none exists | build `ConfirmDialog` from §7 |
| 10 | Two empty-state and two error-state families (`EmptyState` vs older `EntityEmpty`/`EntityError`) | this doc standardizes on `EmptyState` + translated error |
| 11 | Top bar 54px vs sidebar header 56px (dividers misalign) | unify |
| 12 | Button height 40 applies to `small` and `large` too; touch targets 20–36px on several icon controls | add per-size heights; set a 40–44px minimum |
| 13 | Hover lift sticks after tap on touch screens | wrap hover transforms in `@media (hover: hover)` |
| 14 | `UndoSnackbar`, `ConsentBanner` and bottom toasts can cover the bottom nav on mobile | offset by bar height |
| 15 | Splash/manifest colors disagree: background `#0a0f16`, meta `#0d1117`, manifest `#1a1a2e` | derive all from the brand palette |
| 16 | Full-screen error/offline/not-found pages use hardcoded dark colors, ignoring theme and brand | tokenize |
| 17 | `FormDialog` Cancel button closes without `reset()` (X and backdrop do reset); examples here reset on both | confirm reset is wanted |
| 18 | Motion durations drift (100/150/160/200/220/250/300ms) and `transition: 'all'` is common | collapse to 150 / 200 / 300 |
| 19 | `PageHeader` component exists but is unused; titles come from the top bar, so mobile pages have no title | keep as is · or show titles on mobile |
| 20 | Language switcher: only in settings (and collapsed sidebar), not in the expanded sidebar or top bar | decide the home |

**Where this doc differs from Lyra's source** (so you aren't surprised): `createAppTheme` merges two static themes into one function (dark `action.hover/selected` derive from primary, 1 RGB unit off Lyra's literal); component names are neutralized (`LyraDialog` → `AppDialog`, `CategoryIconFrame` → `IconFrame`); examples are trimmed, use tokens in place of a few literals, translate strings that Lyra hardcodes, auto-size multiline inputs inside `TextInput`, reset on Cancel, use `100dvh` for the sidebar, drop the `Date.now()` key on the undo bar, and pass the sidebar highlight a single flat list (Lyra also adds section headers and dividers into the offset).

## 11. New app checklist

**Setup**
- [ ] Install the stack in "Stack"; configure `@/` alias and React Compiler
- [ ] Copy `brand.ts`, `createAppTheme.ts`, `AppThemeProvider.tsx`; **edit only `brand.ts`** (both modes)
- [ ] Rename the storage key (`<app>:colorMode`)
- [ ] Provider order (§3), `CssBaseline`, `ErrorBoundary`
- [ ] Load Nunito in `index.html` (and the Hebrew font if you choose one)

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="theme-color" content="<dark background.default>" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap" rel="stylesheet" />
<style>
  html.app-hide-prerender #root { visibility: hidden; }
  html.app-hide-prerender body { background: <dark background.default>; }
  html.app-hide-prerender.app-splash-light body { background: <light background.default>; }
</style>
<script>
  // Needed only if public pages are prerendered: hides them for installed or signed-in users until React mounts.
  (function () {
    try {
      var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
      if (!standalone && !localStorage.getItem('token')) return;
      var root = document.documentElement;
      root.classList.add('app-hide-prerender');
      if (localStorage.getItem('<app>:colorMode') === 'light') root.classList.add('app-splash-light');
    } catch (_) {}
  })();
</script>
```

Remove both classes in a `useLayoutEffect` in `App`.

**Shell**
- [ ] `Row`, `Column`, `ScrollableColumn`, breakpoint hooks, `useOpen`
- [ ] `PageHeaderContext`, `AppLayout`, `PageLayout`
- [ ] Nav config: 4 bottom-nav destinations; the rest in sidebar sections
- [ ] `NavBar`, `Sidebar` (header + logo + account footer), `BottomNav`

**Shared UI**
- [ ] `AppDialog`, `FormDialog`, `TextInput`, `RHFSelect`
- [ ] `SnackbarProvider`, `UndoSnackbar`, `EmptyState`, `ErrorState`, skeletons, loading screen

**Brand assets**
- [ ] Icon (webp + maskable PNGs), wordmark (`h6`/700, gradient `primary.main → secondary.main` clipped to text)
- [ ] `manifest.json` (`display: standalone`, `orientation: portrait`, colors from the palette)

**Per page**
- [ ] `PageLayout` + `usePageHeader` + `usePrimaryAction`
- [ ] Create button hidden `< md`
- [ ] Skeleton, empty, error states
- [ ] Destructive actions: confirm dialog or undo
- [ ] Verify: 360px, 900px, 1200px × dark/light × EN/HE
