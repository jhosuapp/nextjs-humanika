import {
  SITE_PARENT_ORG,
  SITE_PARENT_ORG_ID,
  SITE_PARENT_ORG_URL,
  SITE_URL,
} from "@/src/config/site";

/** Absolute URL for a site path ("/blog" → "https://www.humanika.co/blog"). */
const absoluteUrl = (path = ""): string =>
  `${SITE_URL}${path === "/" ? "" : path}`;

/** Stable `@id` of the site-wide Organization node emitted by PageLayout. */
const ORGANIZATION_ID = `${absoluteUrl()}/#organization`;

/** 150 Por Ciento as a schema.org node, with the same `@id` its own site uses. */
const PARENT_ORGANIZATION = {
  "@type": "Organization",
  "@id": SITE_PARENT_ORG_ID,
  name: SITE_PARENT_ORG,
  url: SITE_PARENT_ORG_URL,
} as const;

export { absoluteUrl, ORGANIZATION_ID, PARENT_ORGANIZATION };
