import type { ReactNode } from "react";
import Head from "next/head";
import { useRouter } from "next/router";

import {
  SITE_DESCRIPTION,
  SITE_LINKEDIN,
  SITE_LOGO,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_OG_IMAGE_HEIGHT,
  SITE_OG_IMAGE_TYPE,
  SITE_OG_IMAGE_WIDTH,
  SITE_URL,
  WHATSAPP_NUMBER,
} from "@/src/config/site";
import { PARENT_ORGANIZATION } from "@/src/shared/helpers/seo/absolute-url";

// Audience is Colombia-first: es → es_CO (OG) / es-CO (schema.org, BCP 47).
const OG_LOCALE_MAP: Record<string, string> = {
  es: "es_CO",
  en: "en_US",
  pt: "pt_PT",
  fr: "fr_FR",
  de: "de_DE",
};

type PageLayoutProps = {
  children: ReactNode;
  title: string;
  description: string;
  image?: string;
  hasNoIndex?: boolean;
  /** Extra schema.org nodes (Product, BreadcrumbList…) merged into the
   *  site-wide `@graph`. */
  jsonLd?: Record<string, unknown>[];
  /** "article" for blog posts and case studies (adds article:* tags). */
  ogType?: "website" | "article";
  /** ISO dates for articles. */
  publishedTime?: string;
  modifiedTime?: string;
};

const LANGUAGE_TAG_MAP: Record<string, string> = { es: "es-CO", en: "en" };

/** Topics the Organization node declares expertise in (entity signals). */
const KNOWS_ABOUT = [
  "Agentes de inteligencia artificial",
  "Colaboradores digitales",
  "Atención ciudadana digital",
  "Chatbots para WhatsApp",
  "Automatización de procesos",
  "Inteligencia documental",
  "Formulación de proyectos MGA",
  "Formación institucional con IA",
];

const PageLayout = ({
  children,
  title,
  description,
  image = SITE_OG_IMAGE,
  hasNoIndex = false,
  jsonLd = [],
  ogType = "website",
  publishedTime,
  modifiedTime,
}: PageLayoutProps) => {
  const router = useRouter();
  const locale = router.locale ?? "es";
  const localePath = locale !== "es" ? `/${locale}` : "";
  const canonicalPath = router.asPath.split("?")[0];
  const canonicalUrl = `${SITE_URL}${localePath}${canonicalPath === "/" ? "" : canonicalPath}`;
  const ogLocale = OG_LOCALE_MAP[locale] ?? "es_CO";
  const languageTag = LANGUAGE_TAG_MAP[locale] ?? "es-CO";
  // Las dimensiones/tipo declaradas corresponden a la imagen por defecto; si una
  // página pasa su propia imagen, se omiten para no declarar valores incorrectos.
  const isDefaultImage = image === SITE_OG_IMAGE;

  // Grafo de datos estructurados (JSON-LD) compartido por todo el sitio. Ayuda a
  // buscadores y a motores generativos (GEO) a entender qué es Humanika.
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: "Humanika by 150%",
        url: SITE_URL,
        logo: SITE_LOGO,
        image: SITE_OG_IMAGE,
        description: SITE_DESCRIPTION,
        parentOrganization: PARENT_ORGANIZATION,
        sameAs: [SITE_LINKEDIN],
        areaServed: { "@type": "Country", name: "Colombia" },
        knowsAbout: KNOWS_ABOUT,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "sales",
          telephone: `+${WHATSAPP_NUMBER}`,
          availableLanguage: ["es"],
          areaServed: "CO",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: ["Humanika by 150%", "humanika.co"],
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        inLanguage: languageTag,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      ...jsonLd,
    ],
  };

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        {!hasNoIndex && <link rel="canonical" href={canonicalUrl} />}

        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:locale" content={ogLocale} />
        <meta property="og:type" content={ogType} />
        {ogType === "article" && publishedTime && (
          <meta property="article:published_time" content={publishedTime} />
        )}
        {ogType === "article" && (modifiedTime ?? publishedTime) && (
          <meta
            property="article:modified_time"
            content={modifiedTime ?? publishedTime}
          />
        )}
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={image} />
        <meta property="og:image:alt" content={title} />
        {isDefaultImage && (
          <>
            <meta property="og:image:type" content={SITE_OG_IMAGE_TYPE} />
            <meta
              property="og:image:width"
              content={String(SITE_OG_IMAGE_WIDTH)}
            />
            <meta
              property="og:image:height"
              content={String(SITE_OG_IMAGE_HEIGHT)}
            />
          </>
        )}

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />

        <meta
          name="robots"
          content={hasNoIndex ? "noindex, follow" : "index, follow"}
        />
        <meta name="theme-color" content="#ffffff" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>
      {children}
    </>
  );
};

export { PageLayout };
