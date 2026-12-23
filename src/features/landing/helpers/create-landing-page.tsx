import type { ComponentType } from "react";
import { useTranslation } from "next-i18next/pages";

import type { LandingStaticData } from "@/src/features/landing/types/landing.types";
import { LandingView, type LandingViewProps } from "@/src/features/landing/views/Landing.view";
import type { Faq } from "@/src/shared/components/faq/FaqColumns";
import { buildBreadcrumbJsonLd } from "@/src/shared/helpers/seo/build-breadcrumb-json-ld";
import { buildFaqJsonLd } from "@/src/shared/helpers/seo/build-faq-json-ld";
import { PageLayout } from "@/src/shared/layouts/page-layout/PageLayout";
import { PageTransition } from "@/src/shared/layouts/pageTransition/PageTransition";

/**
 * Builds the page component for a landing. Pass a `View` for pages with their
 * own design (/plataforma, /nosotros); SEO and data stay the same. `getStaticProps` must stay in each
 * `pages/<namespace>/index.tsx`: Next only strips it (and its server-only
 * imports such as `fs`) from the client bundle when it's defined in the page.
 */
const createLandingPage = (
  data: LandingStaticData,
  View: ComponentType<LandingViewProps> = LandingView,
) => {
  const { namespace } = data;
  const faqSection = data.sections.find(({ kind }) => kind === "faq");

  const LandingPage = () => {
    const { t } = useTranslation(namespace);

    const jsonLd = [
      buildBreadcrumbJsonLd([
        { name: t("common:nav.bot") as string, path: "/" },
        { name: t("breadcrumb") as string, path: `/${namespace}` },
      ]),
      ...(faqSection
        ? [
            buildFaqJsonLd({
              path: `/${namespace}`,
              items: t(`sections.${faqSection.id}.items`, { returnObjects: true }) as Faq[],
            }),
          ]
        : []),
    ];

    return (
      <PageLayout
        title={t("seo.title") as string}
        description={t("seo.description") as string}
        jsonLd={jsonLd}
      >
        <PageTransition>
          <View t={t} data={data} />
        </PageTransition>
      </PageLayout>
    );
  };

  return LandingPage;
};

export { createLandingPage };
