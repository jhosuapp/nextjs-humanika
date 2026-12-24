import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { linkText } from '@/src/shared/helpers/link-text';

vi.mock('next/router', () => ({ useRouter: () => ({ asPath: '/' }) }));

const html = (text: string) => renderToStaticMarkup(<>{linkText(text)}</>);

describe('linkText', () => {
  it('leaves a text without links as it is', () => {
    expect(html('Contexto, reglas (y permisos) [claros].')).toBe(
      'Contexto, reglas (y permisos) [claros].',
    );
  });

  it('turns every mark into a link and keeps the sentence', () => {
    const result = html('Vea la [plataforma](/plataforma) y los [casos](/casos-de-exito).');
    expect(result).toContain('href="/plataforma"');
    expect(result).toContain('href="/casos-de-exito"');
    expect(result.replace(/<[^>]+>/g, '')).toBe('Vea la plataforma y los casos.');
  });
});
