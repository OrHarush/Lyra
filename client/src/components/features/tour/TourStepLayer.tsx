import { Popper, useTheme } from '@mui/material';
import { useEffect, useRef, useState } from 'react';

import { getStepCardStyle, getTourLayerZIndex } from '@/components/features/tour/styles';
import { onScrollSettled } from '@/components/features/tour/tourDom';
import TourSpotlight from '@/components/features/tour/TourSpotlight';
import TourStepCard, { TourStepCardProps } from '@/components/features/tour/TourStepCard';
import { useTargetRect } from '@/components/features/tour/useTargetRect';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

interface TourStepLayerProps extends Omit<TourStepCardProps, 'sx'> {
  element: HTMLElement;
  recoverFromLostTarget: () => void;
}

const SCREEN_MARGIN = 16;
// The mobile bottom nav and the phone's home indicator sit under the bottom edge.
const BOTTOM_NAV_CLEARANCE = 84;

const buildPopperModifiers = (isSmallScreen: boolean) => {
  const padding = {
    top: SCREEN_MARGIN,
    left: SCREEN_MARGIN,
    right: SCREEN_MARGIN,
    bottom: isSmallScreen ? BOTTOM_NAV_CLEARANCE : SCREEN_MARGIN,
  };

  return [
    { name: 'offset', options: { offset: [0, 14] } },
    { name: 'flip', options: { padding } },
    { name: 'preventOverflow', options: { padding, altAxis: true } },
  ];
};

type StepContent = Pick<TourStepCardProps, 'title' | 'body' | 'position' | 'total'>;

interface ShownStep {
  element: HTMLElement;
  content: StepContent;
}

const TourStepLayer = ({
  element,
  recoverFromLostTarget,
  title,
  body,
  position,
  total,
  goToNextStep,
  goToPreviousStep,
  skipTour,
}: TourStepLayerProps) => {
  const theme = useTheme();
  const isSmallScreen = useIsSmallScreen();
  const latestStep = useRef<ShownStep>({ element, content: { title, body, position, total } });
  latestStep.current = { element, content: { title, body, position, total } };
  const [shown, setShown] = useState<ShownStep>(latestStep.current);
  const [isVisible, setIsVisible] = useState(false);
  const rect = useTargetRect(shown.element);

  // A new target means the page is about to scroll: hide what's shown, and only bring the new
  // step in once the page has settled.
  useEffect(() => {
    setIsVisible(false);

    return onScrollSettled(() => {
      setShown(latestStep.current);
      setIsVisible(true);
    });
  }, [element]);

  useEffect(() => {
    if (!rect) {
      recoverFromLostTarget();
    }
  }, [rect, recoverFromLostTarget]);

  if (!rect) {
    return null;
  }

  return (
    <>
      <TourSpotlight rect={rect} isVisible={isVisible} />
      <Popper
        open
        anchorEl={shown.element}
        placement="bottom"
        modifiers={buildPopperModifiers(isSmallScreen)}
        sx={{ zIndex: getTourLayerZIndex(theme) + 1 }}
      >
        <TourStepCard
          {...shown.content}
          goToNextStep={goToNextStep}
          goToPreviousStep={goToPreviousStep}
          skipTour={skipTour}
          sx={getStepCardStyle(isSmallScreen, isVisible)}
        />
      </Popper>
    </>
  );
};

export default TourStepLayer;
