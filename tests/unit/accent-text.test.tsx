import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { accentText } from '@/src/shared/helpers/accent-text';

const html = (text: string) => renderToStaticMarkup(<>{accentText(text)}</>);

describe('accentText', () => {
  it('leaves a title without marks as it is', () => {
    expect(html('Casos de éxito')).toBe('Casos de éxito');
  });

  it('paints every marked phrase and drops the asterisks', () => {
    const result = html('Para *empresas* y el *sector público*');
    expect(result.match(/<strong/g)).toHaveLength(2);
    expect(result.replace(/<[^>]+>/g, '')).toBe('Para empresas y el sector público');
  });
});
