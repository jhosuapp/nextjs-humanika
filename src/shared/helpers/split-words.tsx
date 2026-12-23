import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';

type Word = { content: ReactNode; hasSpace: boolean };

/**
 * Splits any inline content into words. Styled fragments (`<strong>`, gradient
 * spans…) wrap each of their words, so a gradient survives the split. Elements
 * without text (icons, dots) count as one word.
 */
const splitWords = (node: ReactNode): Word[] => {
  const words: Word[] = [];

  Children.forEach(node, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      const text = String(child);
      // The space belongs to the previous word, even across elements.
      if (/^\s/.test(text) && words.length) words[words.length - 1].hasSpace = true;
      const parts = text.split(/\s+/).filter(Boolean);
      parts.forEach((part, index) =>
        words.push({ content: part, hasSpace: index < parts.length - 1 || /\s$/.test(text) }),
      );
      return;
    }
    if (!isValidElement(child)) return;

    const element = child as ReactElement<{ children?: ReactNode }>;
    const inner = splitWords(element.props.children);
    if (!inner.length) words.push({ content: element, hasSpace: false });
    inner.forEach(({ content, hasSpace }) =>
      words.push({ content: cloneElement(element, undefined, content), hasSpace }),
    );
  });

  return words;
};

export { splitWords };
