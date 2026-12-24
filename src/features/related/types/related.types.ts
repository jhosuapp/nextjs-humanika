/** Slugs of the pages of the other two kinds a page sends its readers to. */
type CrossLinks = { article?: string; case?: string; product?: string };

/** A related page with its copy already resolved, ready to paint. */
type RelatedLink = {
  href: string;
  image: string;
  imageAlt: string;
  /** Small line: what the page is, and one detail of it. */
  meta: string;
  title: string;
};

/** What the card of a success story shows. */
type RelatedCase = {
  href: string;
  eyebrow: string;
  title: string;
  excerpt: string;
  categories: string[];
  cover: string;
  coverAlt: string;
  logo: string;
};

type RelatedToArticle = { articles: RelatedLink[]; links: RelatedLink[] };
type RelatedToCase = { cases: RelatedCase[]; links: RelatedLink[] };

export type { CrossLinks, RelatedCase, RelatedLink, RelatedToArticle, RelatedToCase };
