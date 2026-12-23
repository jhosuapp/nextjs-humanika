import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { articlesRegistry } from "@/src/features/article/data/articles.registry";
import { caseStudiesRegistry } from "@/src/features/case-studies/data/case-studies.registry";
import { productsStaticData } from "@/src/features/products/data/products.registry";
import { depthMapOf } from "@/src/shared/helpers/depth-map";

import { ROOT } from "./helpers/site-routes";

const PHOTOS = [
  ...productsStaticData.map(({ image }) => image),
  ...articlesRegistry.map(({ cover }) => cover),
  ...caseStudiesRegistry.map(({ cover }) => cover),
];

describe("depth maps of the card photos", () => {
  it.each([...new Set(PHOTOS)])("%s has its map", (photo) => {
    expect(existsSync(path.join(ROOT, "public", depthMapOf(photo)))).toBe(true);
  });
});
