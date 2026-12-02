import { useEffect, useState } from 'react';

const readRect = (element: HTMLElement) =>
  element.isConnected ? element.getBoundingClientRect() : null;

// Follows the target as the page scrolls, resizes or re-lays out, so the ring stays on it.
export const useTargetRect = (element: HTMLElement) => {
  const [rect, setRect] = useState<DOMRect | null>(() => readRect(element));

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setRect(readRect(element)));
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(element);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    measure();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [element]);

  return rect;
};
