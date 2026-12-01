import { alpha, SxProps, Theme } from '@mui/material';

export const MONTH_CELL_HEIGHT = 48;

export const getMonthGridStyle = (): SxProps<Theme> => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 1,
});

export const getMonthCellStyle = (isSelected: boolean): SxProps<Theme> => theme => ({
  position: 'relative',
  minHeight: MONTH_CELL_HEIGHT,
  px: 0.5,
  gap: 0.5,
  borderRadius: '12px',
  border: '1px solid',
  borderColor: isSelected ? 'primary.main' : 'divider',
  backgroundColor: isSelected ? alpha(theme.palette.primary.main, 0.12) : 'transparent',
  color: isSelected ? 'primary.main' : 'text.primary',
  fontWeight: isSelected ? 700 : 500,
  fontSize: '0.875rem',
  whiteSpace: 'nowrap',
});

export const getExistingBudgetDotStyle = (): SxProps<Theme> => ({
  position: 'absolute',
  top: 6,
  insetInlineEnd: 6,
  width: 8,
  height: 8,
  borderRadius: '50%',
  backgroundColor: 'warning.main',
});
