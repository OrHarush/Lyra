const TARGET_WAIT_MS = 4000;
const TARGET_POLL_MS = 150;

const isVisible = (element: Element) => {
  const rect = element.getBoundingClientRect();

  return rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden';
};

export const findVisibleTarget = (targets: string[]) => {
  for (const target of targets) {
    const match = Array.from(document.querySelectorAll(`[data-tour="${target}"]`)).find(isVisible);

    if (match) {
      return match as HTMLElement;
    }
  }

  return null;
};

// Screens render after navigation and after their data loads, so the target may not exist yet.
// Gives up quietly: a missing target means the user simply sees the feature without a tour.
// `isReady` holds the search back until the destination is shown: shared chrome such as the
// mobile bottom-nav "+" is on screen the whole time and would match the previous page.
// A target must be seen twice in a row, so one that is re-rendered during the switch is skipped.
export const waitForVisibleTarget = (
  targets: string[],
  isCancelled: () => boolean,
  isReady: () => boolean = () => true
) =>
  new Promise<HTMLElement | null>(resolve => {
    const startedAt = Date.now();
    let previous: HTMLElement | null = null;

    const check = () => {
      if (isCancelled()) {
        resolve(null);

        return;
      }

      const element = isReady() ? findVisibleTarget(targets) : null;

      if (element && element === previous) {
        resolve(element);

        return;
      }

      if (Date.now() - startedAt >= TARGET_WAIT_MS) {
        resolve(null);

        return;
      }

      previous = element;
      window.setTimeout(check, TARGET_POLL_MS);
    };

    check();
  });

const SCROLL_IDLE_MS = 120;
const SCROLL_MAX_WAIT_MS = 1000;

// Calls back once the page has stopped scrolling (a smooth scroll fires many scroll events), or
// after a cap so a page that keeps moving can't hold the tour back. Returns a cancel function.
export const onScrollSettled = (callback: () => void) => {
  let idleTimer = 0;
  let capTimer = 0;

  const stopWaiting = () => {
    window.clearTimeout(idleTimer);
    window.clearTimeout(capTimer);
    window.removeEventListener('scroll', restartIdleTimer, true);
  };

  const settle = () => {
    stopWaiting();
    callback();
  };

  function restartIdleTimer() {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(settle, SCROLL_IDLE_MS);
  }

  window.addEventListener('scroll', restartIdleTimer, true);
  capTimer = window.setTimeout(settle, SCROLL_MAX_WAIT_MS);
  restartIdleTimer();

  return stopWaiting;
};

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const bringIntoView = (element: HTMLElement) =>
  element.scrollIntoView({
    block: 'center',
    inline: 'nearest',
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
