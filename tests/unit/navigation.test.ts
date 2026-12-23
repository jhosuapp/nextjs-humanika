import type { NextRouter } from 'next/router';
import type Lenis from 'lenis';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { navigateTo, scrollToPendingSection } from '@/src/shared/helpers/navigation';

const push = vi.fn();
const scrollTo = vi.fn();
const router = { asPath: '/blog', push } as unknown as NextRouter;
const lenis = { scrollTo } as unknown as Lenis;
const at = (scrollY: number) => vi.stubGlobal('window', { scrollY, setTimeout, clearTimeout });

describe('navigateTo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('scrolls to the top before changing page', () => {
    at(2000);
    navigateTo('/nosotros', router, lenis);
    expect(scrollTo).toHaveBeenCalledWith(0, expect.anything());
    expect(push).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(push).toHaveBeenCalledExactlyOnceWith('/nosotros');
  });

  it('only follows the last of several clicks', () => {
    at(2000);
    navigateTo('/nosotros', router, lenis);
    navigateTo('/plataforma', router, lenis);
    vi.runAllTimers();
    expect(push).toHaveBeenCalledExactlyOnceWith('/plataforma');
  });

  it('never reloads the current page', () => {
    at(2000);
    navigateTo('/blog', router, lenis);
    vi.runAllTimers();
    expect(push).not.toHaveBeenCalled();
  });

  it('opens home and scrolls to the section once the page is open', () => {
    at(0);
    navigateTo('/#faqs', router, lenis);
    vi.runAllTimers();
    expect(push).toHaveBeenCalledExactlyOnceWith('/');
    scrollToPendingSection(lenis);
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith('#faqs', expect.anything());
  });

  it('opens another page and scrolls to its section', () => {
    at(0);
    navigateTo('/productos#educacion', router, lenis);
    vi.runAllTimers();
    expect(push).toHaveBeenCalledExactlyOnceWith('/productos');
    scrollToPendingSection(lenis);
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith('#educacion', expect.anything());
  });

  it('scrolls to a section of the current page without reloading it', () => {
    at(500);
    navigateTo('/blog#recientes', router, lenis);
    vi.runAllTimers();
    expect(push).not.toHaveBeenCalled();
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith('#recientes', expect.anything());
  });
});
