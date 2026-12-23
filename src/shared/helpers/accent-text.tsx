import type { ReactNode } from 'react';

/**
 * Paints the key words of a title: `Soluciones para *empresas*` gives that
 * word in bold with the brand gradient. The marks live in the translations.
 */
const accentText = (text: string): ReactNode[] =>
  text.split(/\*([^*]+)\*/).map((part, index) =>
    index % 2 ? (
      <strong key={index} className="gl-degradete-text font-bold">
        {part}
      </strong>
    ) : (
      part
    ),
  );

export { accentText };
