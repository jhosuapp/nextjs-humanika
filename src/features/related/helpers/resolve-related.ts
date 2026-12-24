import {
  articlesRegistry,
  getArticleBySlug,
} from "@/src/features/article/data/articles.registry";
import { getCaseStudyBySlug } from "@/src/features/case-studies/data/case-studies.registry";
import { getProductBySlug } from "@/src/features/products/data/products.registry";
import {
  articleLinks,
  caseLinks,
  productLinks,
} from "@/src/features/related/data/related.map";
import type {
  CrossLinks,
  RelatedCase,
  RelatedLink,
  RelatedToArticle,
  RelatedToCase,
} from "@/src/features/related/types/related.types";
import { readNamespace } from "@/src/shared/helpers/read-namespace";

/**
 * Server only (getStaticProps): resolves the related pages to the few texts
 * they show, so a page never sends the browser the namespaces of the others.
 */
type Kind = keyof CrossLinks;

type CommonCopy = { related: { kinds: Record<Kind, string> } };
type ArticleCopy = {
  hero: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    titleTrail: string;
    imageAlt: string;
    meta: { date: string; readingTime: string };
  };
};
type CaseCopy = {
  hero: { eyebrow: string; title: string; imageAlt: string };
  card: { excerpt: string };
  categories: string[];
};
type ProductsCopy = {
  categories: Record<string, string>;
  items: Record<string, { shortTitle: string; imageAlt: string }>;
};

const joinMeta = (...parts: string[]) => parts.join(" • ");

const kindLabel = (kind: Kind, locale: string) =>
  readNamespace<CommonCopy>("common", locale).related.kinds[kind];

const need = <T>(entry: T | undefined, slug: string): T => {
  if (!entry) throw new Error(`related.map: "${slug}" does not exist`);
  return entry;
};

const readArticle = (slug: string, locale: string) => {
  const { cover } = need(getArticleBySlug(slug), slug);
  const { hero } = readNamespace<ArticleCopy>(slug, locale);
  return {
    hero,
    base: {
      href: `/blog/${slug}`,
      image: cover,
      imageAlt: hero.imageAlt,
      title: [hero.titleLead, hero.titleAccent, hero.titleTrail].join("").trim(),
    },
  };
};

/** Same line as the cards of the blog. */
const articleCard = (slug: string, locale: string): RelatedLink => {
  const { hero, base } = readArticle(slug, locale);
  return { ...base, meta: joinMeta(hero.eyebrow, hero.meta.date, hero.meta.readingTime) };
};

const linkTo: Record<Kind, (slug: string, locale: string) => RelatedLink> = {
  article: (slug, locale) => {
    const { hero, base } = readArticle(slug, locale);
    return { ...base, meta: joinMeta(kindLabel("article", locale), hero.meta.readingTime) };
  },
  case: (slug, locale) => {
    const { client, cover } = need(getCaseStudyBySlug(slug), slug);
    const { hero } = readNamespace<CaseCopy>(slug, locale);
    return {
      href: `/casos-de-exito/${slug}`,
      image: cover,
      imageAlt: hero.imageAlt,
      meta: joinMeta(kindLabel("case", locale), client),
      title: hero.title,
    };
  },
  product: (slug, locale) => {
    const { category, image } = need(getProductBySlug(slug), slug);
    const { categories, items } = readNamespace<ProductsCopy>("products", locale);
    return {
      href: `/productos/${slug}`,
      image,
      imageAlt: items[slug].imageAlt,
      meta: joinMeta(kindLabel("product", locale), categories[category]),
      title: items[slug].shortTitle,
    };
  },
};

const resolveLinks = (links: CrossLinks, locale: string): RelatedLink[] =>
  (["product", "case", "article"] as const).flatMap((kind) => {
    const slug = links[kind];
    return slug ? [linkTo[kind](slug, locale)] : [];
  });

const caseCard = (slug: string, locale: string): RelatedCase => {
  const { cover, logo } = need(getCaseStudyBySlug(slug), slug);
  const { hero, card, categories } = readNamespace<CaseCopy>(slug, locale);
  return {
    href: `/casos-de-exito/${slug}`,
    eyebrow: hero.eyebrow,
    title: hero.title,
    excerpt: card.excerpt,
    categories,
    cover,
    coverAlt: hero.imageAlt,
    logo,
  };
};

const relatedToArticle = (slug: string, locale = "es"): RelatedToArticle => ({
  articles: articlesRegistry
    .filter((article) => article.slug !== slug)
    .slice(0, 3)
    .map((article) => articleCard(article.slug, locale)),
  links: resolveLinks(need(articleLinks[slug], slug), locale),
});

const relatedToCase = (slug: string, locale = "es"): RelatedToCase => {
  const { cases, ...links } = need(caseLinks[slug], slug);
  return {
    cases: cases.map((item) => caseCard(item, locale)),
    links: resolveLinks(links, locale),
  };
};

const relatedToProduct = (slug: string, locale = "es"): RelatedLink[] =>
  resolveLinks(need(productLinks[slug], slug), locale);

export { relatedToArticle, relatedToCase, relatedToProduct };
