import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

/**
 * Structural data for an informational landing page (/plataforma,
 * /empresas, /entidades-publicas, /nosotros).
 *
 * Only non-text data lives here (section order, kinds, icons, links). Every
 * visible string comes from the page's i18n namespace
 * (`public/locales/<locale>/<namespace>.json`):
 *   seo.*, hero.*, sections.<id>.*, cta.*
 */
type LandingCardsSection = {
  id: string;
  kind: "cards";
  /** One icon per card, in the same order as `sections.<id>.items`. */
  icons: IconDefinition[];
  /** Optional link per card (same order); `null` for no link. */
  links?: (string | null)[];
};

type LandingGroupsSection = {
  id: string;
  kind: "groups";
  /** Number of groups in `sections.<id>.groups` (each: title + chips). */
  groups: number;
};

/** Real cases with a link; the copy has one item per case. With a single one
 *  it is shown large, with its key points. */
type LandingCasesSection = {
  id: string;
  kind: "cases";
  /** `photo`: file of /images/products (and of its depth map). */
  cases: { slug: string; photo: string }[];
};

/** Questions of `sections.<id>.items`; the page also emits them as FAQPage. */
type LandingFaqSection = {
  id: string;
  kind: "faq";
};

type LandingSection =
  | LandingCardsSection
  | LandingGroupsSection
  | LandingCasesSection
  | LandingFaqSection;

type LandingStaticData = {
  /** i18n namespace and URL segment ("/<namespace>"). */
  namespace: string;
  /** Secondary hero link (e.g. "/productos"). */
  secondaryHref: string;
  /** Icon on top of the hero stack (audience pages). */
  icon?: IconDefinition;
  sections: LandingSection[];
};

export type {
  LandingCardsSection,
  LandingCasesSection,
  LandingFaqSection,
  LandingGroupsSection,
  LandingSection,
  LandingStaticData,
};
