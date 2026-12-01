import { alpha, SxProps, Theme } from '@mui/material';

import { CategoryIconFrameSize } from '@/components/features/categories/CategoryIconFrame';

export const getSwatchStyle = (isSelected: boolean): SxProps<Theme> => ({
  width: 36,
  height: 36,
  borderRadius: 1,
  border: isSelected ? '2px solid' : '2px solid transparent',
  borderColor: isSelected ? 'primary.main' : 'transparent',
});

interface CategoryPillStyleOptions {
  size: CategoryIconFrameSize;
  isSelected: boolean;
  isInteractive: boolean;
}

export const getCategoryPillStyle =
  ({ size, isSelected, isInteractive }: CategoryPillStyleOptions) =>
  (theme: Theme) => ({
    display: 'inline-flex',
    maxWidth: '100%',
    flexShrink: 0,
    px: size === 'small' ? 1.5 : 2,
    py: size === 'small' ? 0.5 : 1,
    borderRadius: '40px',
    border: '2px solid',
    borderColor: isSelected ? theme.palette.primary.main : alpha(theme.palette.text.primary, 0.12),
    backgroundColor: isSelected ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
    transition: 'all 160ms ease',
    ...(isInteractive && {
      cursor: 'pointer',
      '&:hover': { borderColor: alpha(theme.palette.primary.main, 0.5) },
    }),
  });
