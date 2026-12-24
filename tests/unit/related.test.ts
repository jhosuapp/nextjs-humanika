import { describe, expect, it } from "vitest";

import { articlesRegistry } from "@/src/features/article/data/articles.registry";
import type { ArticleContent } from "@/src/features/article/types/article.types";
import { caseStudiesRegistry } from "@/src/features/case-studies/data/case-studies.registry";
import { productsStaticData } from "@/src/features/products/data/products.registry";
import {
  articleLinks,
  caseLinks,
  productLinks,
} from "@/src/features/related/data/related.map";
import {
  relatedToArticle,
  relatedToCase,
  relatedToProduct,
} from "@/src/features/related/helpers/resolve-related";

import { knownRoutes, readLocale } from "./helpers/site-routes";

const routes = knownRoutes();
const LOCALES = ["es", "en"];

const articles = articlesRegistry.map(({ slug }) => slug);
const cases = caseStudiesRegistry.map(({ slug }) => slug);
const products = productsStaticData.map(({ slug }) => slug);

/** Everything a page recommends, as [from, to] routes. */
const recommendations = (locale: string): [string, string][] => [
  ...articles.flatMap((slug) => {
    const { articles: cards, links } = relatedToArticle(slug, locale);
    return [...cards, ...links].map(({ href }): [string, string] => [`/blog/${slug}`, href]);
  }),
  ...cases.flatMap((slug) => {
    const { cases: cards, links } = relatedToCase(slug, locale);
    return [...cards, ...links].map(({ href }): [string, string] => [
      `/casos-de-exito/${slug}`,
      href,
    ]);
  }),
  ...products.flatMap((slug) =>
    relatedToProduct(slug, locale).map(({ href }): [string, string] => [
      `/productos/${slug}`,
      href,
    ]),
  ),
];

describe("related pages", () => {
  it("every article, case and product has its entry, and no entry is left over", () => {
    expect(Object.keys(articleLinks).sort()).toEqual([...articles].sort());
    expect(Object.keys(caseLinks).sort()).toEqual([...cases].sort());
    expect(Object.keys(productLinks).sort()).toEqual([...products].sort());
  });

  it("point to real pages, never to themselves or twice to the same one", () => {
    const pairs = recommendations("es");
    pairs.forEach(([from, to]) => {
      expect(routes.has(to), `${from} → ${to}`).toBe(true);
      expect(to).not.toBe(from);
    });
    expect(new Set(pairs.map(String)).size).toBe(pairs.length);
  });

  it("leaves no article or case without recommendations from other pages", () => {
    const inbound = recommendations("es").map(([, to]) => to);
    [...articles.map((s) => `/blog/${s}`), ...cases.map((s) => `/casos-de-exito/${s}`)].forEach(
      (page) => expect(inbound.filter((to) => to === page).length, page).toBeGreaterThanOrEqual(3),
    );
  });

  it.each(LOCALES)("every card has all its copy (%s)", (locale) => {
    const texts = [
      ...articles.flatMap((slug) => Object.values(relatedToArticle(slug, locale)).flat()),
      ...cases.flatMap((slug) => Object.values(relatedToCase(slug, locale)).flat()),
      ...products.flatMap((slug) => relatedToProduct(slug, locale)),
    ].flatMap((item) => Object.values(item).flat());
    texts.forEach((text) => {
      expect(typeof text === "string" && text.trim().length > 0).toBe(true);
      expect(text).not.toContain("undefined");
    });
  });
});

describe("links inside the texts", () => {
  /** Keys whose component understands `[words](/route)`. */
  const linkableKeys = (content: ArticleContent) =>
    content.blocks.flatMap((block) =>
      block.type === "section"
        ? block.content.flatMap((item) =>
            item.kind === "paragraphs" || item.kind === "emphasis" ? [item.key] : [],
          )
        : [],
    );

  const walk = (value: unknown, key = ""): [string, string][] =>
    typeof value === "string"
      ? [[key, value]]
      : Object.entries(value as object).flatMap(([k, v]) =>
          walk(v, Array.isArray(value) ? key : key ? `${key}.${k}` : k),
        );

  const pages = [
    ...articlesRegistry.map(({ slug, content }) => ({ slug, content, path: `/blog/${slug}` })),
    ...caseStudiesRegistry.map(({ slug, content }) => ({
      slug,
      content: content as ArticleContent,
      path: `/casos-de-exito/${slug}`,
    })),
  ];

  it.each(pages)("$path: real routes, only where links are painted", ({ slug, content, path }) => {
    const allowed = linkableKeys(content);
    LOCALES.forEach((locale) => {
      walk(readLocale(locale, slug)).forEach(([key, text]) => {
        const links = [...text.matchAll(/\]\(([^)]*)\)/g)].map(([, to]) => to);
        if (links.length) expect(allowed, `${locale} ${key}`).toContain(key);
        links.forEach((to) => {
          expect(routes.has(to), `${locale} ${key}: ${to}`).toBe(true);
          expect(to).not.toBe(path);
        });
      });
    });
  });
});

describe("cover photos", () => {
  it.each([...articlesRegistry, ...caseStudiesRegistry].map((entry) => [entry.slug, entry] as const))(
    "%s shows the same photo in its card and in its hero",
    (_, { cover, content }) => {
      const hero = content?.blocks.find((block) => block.type === "hero");
      expect(hero && "image" in hero ? hero.image : undefined).toBe(cover);
    },
  );
});
