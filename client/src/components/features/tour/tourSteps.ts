import { TourStep } from '@/components/features/tour/featureTours';
import { findVisibleTarget } from '@/components/features/tour/tourDom';

export interface ResolvedStep {
  index: number;
  element: HTMLElement;
}

// Steps whose target isn't on screen (an empty list, a small screen) are passed over.
export const resolveStepFrom = (
  steps: TourStep[],
  fromIndex: number,
  direction: 1 | -1
): ResolvedStep | null => {
  for (let index = fromIndex; index >= 0 && index < steps.length; index += direction) {
    const element = findVisibleTarget(steps[index].targets);

    if (element) {
      return { index, element };
    }
  }

  return null;
};
