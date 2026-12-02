import { alpha, SxProps, Theme } from '@mui/material';
import { CSSProperties } from 'react';

const SPOTLIGHT_PADDING = 6;
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

// Above dialogs and snackbars, so a tour can point into the Settings dialog too.
export const getTourLayerZIndex = (theme: Theme) => theme.zIndex.tooltip + 1;

// Applied as an inline style, not through sx: the RTL style plugin mirrors `left` and `right` in
// emotion styles, but a rect measured in the browser is already in physical pixels.
export const getTargetFrame = (rect: DOMRect): CSSProperties => ({
  top: rect.top - SPOTLIGHT_PADDING,
  left: rect.left - SPOTLIGHT_PADDING,
  width: rect.width + SPOTLIGHT_PADDING * 2,
  height: rect.height + SPOTLIGHT_PADDING * 2,
});

// The page underneath stays usable: nothing here takes pointer events.
const FADE_MS = 180;

const getFadeStyle = (isVisible: boolean) => ({
  opacity: isVisible ? 1 : 0,
  transition: `opacity ${FADE_MS}ms ease`,
  [REDUCED_MOTION]: { transition: 'none' },
});

// Moving between steps fades out, waits for the page to stop scrolling, then fades in at the new
// spot, so nothing slides around while the page is still moving.
export const getSpotlightStyle =
  (isVisible: boolean): SxProps<Theme> =>
  theme => ({
    position: 'fixed',
    borderRadius: 3,
    pointerEvents: 'none',
    zIndex: getTourLayerZIndex(theme),
    boxShadow: `0 0 0 3px ${theme.palette.primary.main}, 0 0 0 9999px ${alpha(theme.palette.common.black, 0.45)}`,
    ...getFadeStyle(isVisible),
  });

export const getHighlightRingStyle = (): SxProps<Theme> => theme => ({
  position: 'fixed',
  borderRadius: 3,
  pointerEvents: 'none',
  zIndex: getTourLayerZIndex(theme),
  boxShadow: `0 0 0 3px ${theme.palette.primary.main}`,
  animation: 'tourHighlightPulse 1.4s ease-out infinite',
  '@keyframes tourHighlightPulse': {
    '0%': {
      boxShadow: `0 0 0 3px ${theme.palette.primary.main}, 0 0 0 0 ${alpha(theme.palette.primary.main, 0.45)}`,
    },
    '100%': {
      boxShadow: `0 0 0 3px ${theme.palette.primary.main}, 0 0 0 14px ${alpha(theme.palette.primary.main, 0)}`,
    },
  },
  [REDUCED_MOTION]: { animation: 'none' },
});

// On a phone the card spans the screen, so it sits in the same place from step to step.
export const getStepCardStyle = (isSmallScreen: boolean, isVisible: boolean): SxProps<Theme> => ({
  ...getFadeStyle(isVisible),
  pointerEvents: isVisible ? 'auto' : 'none',
  p: 2,
  borderRadius: 3,
  width: isSmallScreen ? 'calc(100vw - 32px)' : 340,
  maxWidth: 'calc(100vw - 32px)',
  boxShadow: 8,
});

export const getStepTextStyle = (): SxProps<Theme> => ({
  overflowWrap: 'anywhere',
});
