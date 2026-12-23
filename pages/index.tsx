import { useTranslation } from "next-i18next/pages";
import { serverSideTranslations } from "next-i18next/pages/serverSideTranslations";
import type { GetStaticPropsContext } from "next";

import { HomeView } from "@/src/features/home/views/Home.view";
import { getCaseStudySlugs } from "@/src/features/case-studies/data/case-studies.registry";
import { homeStaticData } from "@/src/features/home/data/home-content";
import { buildFaqJsonLd } from "@/src/shared/helpers/seo/build-faq-json-ld";
import { PageLayout } from "@/src/shared/layouts/page-layout/PageLayout";
import { PageTransition } from "@/src/shared/layouts/pageTransition/PageTransition";

export default function Home() {
  const { t } = useTranslation("home");
  const { t: tc } = useTranslation("common");
  const { t: tBot } = useTranslation("bot");

  const jsonLd = [
    buildFaqJsonLd({
      path: "/",
      items: homeStaticData.faq.items.map(({ id }) => ({
        question: t(`faq.items.${id}.question`) as string,
        answer: t(`faq.items.${id}.answer`) as string,
      })),
    }),
  ];

  return (
    <PageLayout
      jsonLd={jsonLd}
      title={tc("seo.homeTitle") as string}
      description={tc("seo.homeDescription") as string}
    >
      <PageTransition>
        <HomeView t={t} tBot={tBot} />
      </PageTransition>
    </PageLayout>
  );
}

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "es", [
        "common",
        "home",
        "bot",
        ...getCaseStudySlugs(),
      ])),
    },
  };
}
