import { alpha, SxProps, Theme } from '@mui/material';

export const CARD_HEIGHT = 60;

export const getDayCardStyle = (): SxProps<Theme> => ({
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '16px',
  overflow: 'hidden',
});

export const getCardStyle = (needsReview: boolean): SxProps<Theme> => theme => ({
  minHeight: CARD_HEIGHT,
  px: 1.5,
  py: 1,
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  cursor: 'pointer',
  boxShadow: 'none',
  borderRadius: 0,
  border: 0,
  borderBottom: `1px solid ${theme.palette.divider}`,
  borderLeft: needsReview ? `3px solid ${theme.palette.primary.main}` : 0,
  backgroundColor: needsReview
    ? alpha(theme.palette.primary.main, 0.1)
    : theme.palette.background.paper,
  '.swipeable-wrapper:last-of-type &': { borderBottom: 0 },
});

// A part that does not fit wraps onto a clipped second line, so the payment method drops out first.
export const getSecondaryLineStyle = (): SxProps<Theme> => ({
  flexWrap: 'wrap',
  alignContent: 'flex-start',
  columnGap: 0.5,
  height: '1.25rem',
  overflow: 'hidden',
  '& > *': { maxWidth: '100%', lineHeight: '1.25rem' },
});
