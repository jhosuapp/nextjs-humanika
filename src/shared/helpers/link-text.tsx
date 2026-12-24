import type { ReactNode } from 'react';

import { CustomLink } from '@/src/shared/components/custom-link/CustomLink';

const LINKS = /\[([^\]]+)\]\(([^)\s]+)\)/;

/**
 * Links written inside a text of the translations: `Conozca la
 * [plataforma](/plataforma)` links that word. Same idea as `accentText`.
 */
const linkText = (text: string): ReactNode[] =>
  // The two groups of the pattern give runs of [text, words, route].
  text.split(new RegExp(LINKS, 'g')).map((part, index, parts) => {
    if (index % 3 === 0) return part;
    if (index % 3 === 2) return null;
    return (
      <CustomLink key={index} to={parts[index + 1]} className="gl-text-link">
        {part}
      </CustomLink>
    );
  });

export { linkText };
