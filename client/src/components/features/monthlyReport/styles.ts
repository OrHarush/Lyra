import { alpha, SxProps, Theme } from '@mui/material';

export const getStatusChipStyle = (tone: 'error' | 'success' | 'neutral'): SxProps<Theme> => ({
  height: 24,
  fontWeight: 600,
  borderRadius: 2,
  ...(tone === 'neutral'
    ? { bgcolor: 'action.selected', color: 'text.secondary' }
    : {
        bgcolor: (theme: Theme) => alpha(theme.palette[tone].main, 0.16),
        color: `${tone}.main`,
      }),
});

export const getReportOverviewStyle = (): SxProps<Theme> => ({
  flexWrap: 'wrap',
  gap: { xs: 1.5, md: 0 },
  borderRadius: 3,
  bgcolor: { md: 'action.hover' },
});

export const getReportCellStyle = (hasDividerBefore: boolean): SxProps<Theme> => ({
  minWidth: 0,
  p: { xs: 1.5, md: 2 },
  borderRadius: { xs: 3, md: 0 },
  bgcolor: { xs: 'action.hover', md: 'transparent' },
  borderInlineStart: { md: hasDividerBefore ? 1 : 0 },
  borderInlineStartColor: 'divider',
});

export const getNetCellStyle = (): SxProps<Theme> => ({
  ...getReportCellStyle(false),
  flex: { xs: '1 1 100%', md: 1.6 },
});

export const getStatCellStyle = (): SxProps<Theme> => ({
  ...getReportCellStyle(true),
  flex: { xs: '1 1 0', md: 1 },
});

export const getAmountWrapStyle = (): SxProps<Theme> => ({
  overflowWrap: 'anywhere',
  lineHeight: 1.15,
});

export const getCategoryBarStyle = (isOverBudget: boolean): SxProps<Theme> => ({
  height: 4,
  borderRadius: 2,
  bgcolor: 'action.selected',
  '& .MuiLinearProgress-bar': {
    borderRadius: 2,
    bgcolor: isOverBudget ? 'error.main' : 'primary.main',
  },
});
