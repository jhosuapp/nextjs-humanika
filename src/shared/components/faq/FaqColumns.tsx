import { useState, type JSX } from 'react';

import { Deck, DeckItem } from '@/src/shared/components/motion/Deck';

import { FaqItem } from './FaqItem';
import styles from './faq.module.css';

type Faq = { id: string; question: string; answer: string };

/** Questions in two columns that open like a deck of cards. */
const FaqColumns = ({ items }: { items: ReadonlyArray<Faq> }): JSX.Element => {
  const half = Math.ceil(items.length / 2);
  const columns = [items.slice(0, half), items.slice(half)];
  // One open answer per column, so both columns keep the same height.
  const [openIds, setOpenIds] = useState<ReadonlyArray<string | null>>(
    columns.map((column) => column[0]?.id ?? null),
  );

  const toggle = (columnIndex: number, id: string) =>
    setOpenIds((prev) =>
      prev.map((openId, index) => {
        if (index !== columnIndex) return openId;
        return openId === id ? null : id;
      }),
    );

  return (
    <div className={styles.columns}>
      {columns.map((column, columnIndex) => (
        <Deck key={column[0]?.id} className={styles.column}>
          {column.map((item, row) => (
            <DeckItem key={item.id} order={row} className={styles.cell}>
              <FaqItem
                {...item}
                isOpen={openIds[columnIndex] === item.id}
                onToggle={() => toggle(columnIndex, item.id)}
              />
            </DeckItem>
          ))}
        </Deck>
      ))}
    </div>
  );
};

export { FaqColumns };
export type { Faq };
