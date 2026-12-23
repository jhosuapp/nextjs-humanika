import type { NextRouter } from 'next/router';
import type Lenis from 'lenis';

/** Header is fixed, so anchored sections need a top offset. */
const HASH_OFFSET = -80;
/** Lenis scroll lengths, in seconds. */
const HASH_DURATION = 1.1;
const TOP_DURATION = 0.7;
/** Closer than this to the top there is nothing to scroll. */
const TOP_THRESHOLD = 4;

/** Page change waiting for the scroll to the top. Only the last click counts. */
let pendingChange = 0;
/** Section to show once the next page has opened. */
let pendingSection: string | null = null;

const pathOf = (url: string): string => url.split(/[?#]/)[0] || '/';

const scrollToSection = (lenis: Lenis | null, id: string) => {
  lenis?.scrollTo(`#${id}`, { duration: HASH_DURATION, offset: HASH_OFFSET });
};

/** Called by the page curtain when it has fully opened. */
const scrollToPendingSection = (lenis: Lenis | null) => {
  if (pendingSection) scrollToSection(lenis, pendingSection);
  pendingSection = null;
};

/**
 * The one way to follow an internal link:
 *  - section of this page: smooth scroll to it;
 *  - this same page: smooth scroll to the top, without loading it again;
 *  - another page: smooth scroll to the top and then the page change, so the
 *    curtain always closes over the hero. "/page#section" opens the page
 *    first and scrolls when the curtain is open.
 */
const navigateTo = (
  href: string,
  router: NextRouter,
  lenis: Lenis | null,
  onDone?: () => void,
) => {
  window.clearTimeout(pendingChange);
  pendingSection = null;

  // "#section" alone means a section of home.
  const [page, section] = href.split('#');
  const target = page || '/';

  if (pathOf(target) === pathOf(router.asPath) && !target.includes('?')) {
    if (section) scrollToSection(lenis, section);
    else lenis?.scrollTo(0, { duration: TOP_DURATION });
    onDone?.();
    return;
  }

  const isAtTop = window.scrollY < TOP_THRESHOLD;
  // `lock`: a last turn of the wheel must not stop it halfway.
  if (!isAtTop) lenis?.scrollTo(0, { duration: TOP_DURATION, lock: true });
  pendingChange = window.setTimeout(
    () => {
      pendingSection = section ?? null;
      void router.push(target);
      onDone?.();
    },
    isAtTop ? 0 : TOP_DURATION * 1000,
  );
};

export { navigateTo, scrollToPendingSection };
