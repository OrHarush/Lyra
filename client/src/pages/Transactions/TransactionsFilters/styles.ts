import { alpha, SxProps, Theme } from '@mui/material';

export const TOOLBAR_CONTROL_HEIGHT = 48;

export const getFiltersButtonStyle = (isIconOnly: boolean): SxProps<Theme> => ({
  height: TOOLBAR_CONTROL_HEIGHT,
  minWidth: TOOLBAR_CONTROL_HEIGHT,
  px: isIconOnly ? 0 : 2.5,
  borderRadius: '12px',
  borderColor: 'divider',
  whiteSpace: 'nowrap',
  flexShrink: 0,
});

export const getDetailsToggleStyle = (isActive: boolean): SxProps<Theme> => theme => ({
  height: TOOLBAR_CONTROL_HEIGHT,
  minWidth: TOOLBAR_CONTROL_HEIGHT,
  px: 0,
  borderRadius: '12px',
  flexShrink: 0,
  border: '1px solid',
  borderColor: isActive ? 'primary.main' : 'divider',
  color: isActive ? 'primary.main' : 'text.secondary',
  backgroundColor: isActive ? alpha(theme.palette.primary.main, 0.12) : 'transparent',
});

export const getSearchInputStyle =(): SxProps<Theme> => ({
  '& .MuiOutlinedInput-root': { height: TOOLBAR_CONTROL_HEIGHT, borderRadius: '12px' },
});

const FILTER_COLUMN_WIDTH = 220;

export const getFiltersPopoverStyle = (isSmallScreen: boolean): SxProps<Theme> => ({
  display: 'flex',
  flexDirection: 'column',
  mt: 0.5,
  // A fixed height keeps the menu from jumping when switching between short and long lists.
  height: 420,
  width: isSmallScreen ? '100%' : 'auto',
  maxWidth: 'calc(100% - 32px)',
  overflow: 'hidden',
  borderRadius: '12px',
  border: '1px solid',
  borderColor: 'divider',
  bgcolor: 'background.paper',
  backgroundImage: 'none',
});

export const getFilterColumnStyle = (): SxProps<Theme> => ({
  width: FILTER_COLUMN_WIDTH,
  minWidth: 0,
  minHeight: 0,
});

export const getFilterSplitViewStyle = (): SxProps<Theme> => ({
  flex: 1,
  minHeight: 0,
  '& > [role="group"]': { flex: 1, width: 'auto', pt: 1 },
  '& .MuiList-root .MuiListItemButton-root': { minHeight: 44 },
  '& [role="group"] .Mui-selected::after': { content: '"✓"', marginInlineStart: 'auto', pl: 1 },
});

export const getFilterSectionListStyle = (): SxProps<Theme> => ({
  display: 'flex',
  flexDirection: 'column',
  width: 128,
  flexShrink: 0,
  overflowY: 'auto',
  borderInlineEnd: '1px solid',
  borderColor: 'divider',
});
