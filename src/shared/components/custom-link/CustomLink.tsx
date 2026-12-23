import Link from 'next/link';
import { useRouter } from 'next/router';
import type { JSX, MouseEvent, ReactNode } from 'react';

import { useLenisStore } from '@/src/shared/stores/lenis.store';
import { navigateTo } from '@/src/shared/helpers/navigation';

type CustomLinkProps = {
  /** Internal route ("/blog/slug"), section ("/page#section", "#section") or URL. */
  to: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  /** Renders a plain new-tab anchor and skips the internal Lenis navigation. */
  external?: boolean;
  /** Fires once navigation is triggered — e.g. to close the mobile menu. */
  onNavigate?: () => void;
  'aria-current'?: 'page' | 'true' | undefined;
};

/**
 * Internal navigation link. Renders a real `<a href>` (via next/link) so the
 * link stays crawlable, focusable and openable in a new tab, while intercepting
 * left clicks to scroll smoothly before routing (see `navigateTo`).
 * Modified clicks (cmd/ctrl/middle/…) fall through to the browser.
 */
const CustomLink = ({
  to,
  children,
  className = '',
  ariaLabel,
  external = false,
  onNavigate,
  'aria-current': ariaCurrent,
}: CustomLinkProps): JSX.Element => {
  const router = useRouter();
  const lenis = useLenisStore((state) => state.lenis);

  if (external) {
    return (
      <a
        href={to}
        className={className}
        aria-label={ariaLabel}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );
  }

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // Let the browser handle new-tab / modified clicks natively.
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }

    e.preventDefault();
    navigateTo(to, router, lenis, onNavigate);
  };

  return (
    <Link
      href={to}
      className={className}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      onClick={handleClick}
    >
      {children}
    </Link>
  );
};

export { CustomLink };
export type { CustomLinkProps };
