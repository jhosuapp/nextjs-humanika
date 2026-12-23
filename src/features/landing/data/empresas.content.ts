import {
  faBookOpen,
  faBuilding,
  faChartColumn,
  faGears,
  faGraduationCap,
  faHandshake,
  faHeadset,
} from "@fortawesome/free-solid-svg-icons";

import type { LandingStaticData } from "@/src/features/landing/types/landing.types";

/** /empresas — hub for the private-company audience. */
const empresasStaticData: LandingStaticData = {
  namespace: "empresas",
  secondaryHref: "/plataforma",
  icon: faBuilding,
  sections: [
    {
      id: "areas",
      kind: "cards",
      icons: [faGraduationCap, faBookOpen, faHeadset, faHandshake, faGears, faChartColumn],
      links: [
        "/productos/formacion-institucional",
        null,
        null,
        null,
        "/productos/automatizacion-institucional",
        null,
      ],
    },
    { id: "connections", kind: "groups", groups: 2 },
    {
      id: "cases",
      kind: "cases",
      cases: [
        { slug: "aguila", photo: "telefonia-ia-bidireccional" },
        { slug: "corona", photo: "atencion-ciudadana-digital" },
        { slug: "pepsico", photo: "ensenanza-de-idiomas" },
      ],
    },
    { id: "faqs", kind: "faq" },
  ],
};

export { empresasStaticData };
