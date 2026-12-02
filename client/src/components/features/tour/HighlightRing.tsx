import { Box, Portal } from '@mui/material';
import { useEffect } from 'react';

import { getHighlightRingStyle, getTargetFrame } from '@/components/features/tour/styles';
import { useTargetRect } from '@/components/features/tour/useTargetRect';

const HIGHLIGHT_DURATION_MS = 4000;

interface HighlightRingProps {
  element: HTMLElement;
  dismissHighlight: () => void;
}

const HighlightRing = ({ element, dismissHighlight }: HighlightRingProps) => {
  const rect = useTargetRect(element);

  useEffect(() => {
    const timer = window.setTimeout(dismissHighlight, HIGHLIGHT_DURATION_MS);
    window.addEventListener('pointerdown', dismissHighlight);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', dismissHighlight);
    };
  }, [dismissHighlight]);

  useEffect(() => {
    if (!rect) {
      dismissHighlight();
    }
  }, [rect, dismissHighlight]);

  if (!rect) {
    return null;
  }

  return (
    <Portal>
      <Box aria-hidden sx={getHighlightRingStyle()} style={getTargetFrame(rect)} />
    </Portal>
  );
};

export default HighlightRing;
