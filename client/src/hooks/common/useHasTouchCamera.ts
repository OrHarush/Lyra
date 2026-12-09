import { useMediaQuery } from '@mui/material';

// A coarse pointer means a phone or tablet, where the file input's capture attribute opens the camera.
export const useHasTouchCamera = () => useMediaQuery('(pointer: coarse)');
