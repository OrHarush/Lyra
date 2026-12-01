import { alpha, SxProps, Theme } from '@mui/material';

// Fixed widths keep neighbouring columns together; the note column absorbs the spare width.
export const COLUMN_WIDTHS = {
  transaction: { xs: 180, lg: 260 },
  amount: { xs: 100, lg: 130 },
  category: { xs: 150, lg: 200 },
  account: { xs: 130, lg: 180 },
  actions: 72,
};

export const getTableStyle = (isFillingHeight: boolean): SxProps<Theme> => ({
  tableLayout: 'fixed',
  height: isFillingHeight ? '100%' : 'auto',
  borderCollapse: 'separate',
  borderSpacing: 0,
  '& th': {
    backgroundColor: 'background.paper',
    fontWeight: 600,
    color: 'text.secondary',
    borderBottom: '1px solid',
    borderColor: 'divider',
  },
  '& td': {
    borderBottom: '1px solid',
    borderColor: 'divider',
  },
});

export const getRowStyle =
  (needsReview: boolean): SxProps<Theme> =>
  theme => ({
    cursor: 'pointer',
    backgroundColor: needsReview ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
    '& > td:first-of-type': {
      borderLeft: needsReview ? `3px solid ${theme.palette.primary.main}` : 0,
    },
    '&:hover': {
      backgroundColor: needsReview
        ? alpha(theme.palette.primary.main, 0.16)
        : theme.palette.action.hover,
    },
  });

export const getDayCellStyle = (): SxProps<Theme> => theme => ({
  py: 1,
  backgroundColor: alpha(theme.palette.text.secondary, 0.06),
});
