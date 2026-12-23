import type { JSX } from 'react';

import styles from './main-content.module.css';

type MainContentProps ={
  children: React.ReactNode;
  className?: string;
}

/**
 * No motion of its own: the page is visible from the first paint (better LCP,
 * and nothing hidden for crawlers). Heroes and sections run their own reveals,
 * and page changes belong to <PageTransition>.
 */
const MainContent = ({ children, className = '' }:MainContentProps):JSX.Element => (
  <main id='main-content' className={`${styles.mainContent} ${className}`}>
    {children}
  </main>
)

export { MainContent }
