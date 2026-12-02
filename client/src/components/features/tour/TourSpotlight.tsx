import { Box, Portal } from '@mui/material';

import { getSpotlightStyle, getTargetFrame } from '@/components/features/tour/styles';

// A bare overlay shape with no content, so it isn't a Row or Column.
const TourSpotlight = ({ rect, isVisible }: { rect: DOMRect; isVisible: boolean }) => (
  <Portal>
    <Box aria-hidden sx={getSpotlightStyle(isVisible)} style={getTargetFrame(rect)} />
  </Portal>
);

export default TourSpotlight;
