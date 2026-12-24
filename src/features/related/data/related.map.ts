import type { CrossLinks } from "@/src/features/related/types/related.types";

/**
 * Which pages each article, case and product recommends. All in one place so
 * the whole net can be read at a glance: a new page needs its own entry AND to
 * be recommended by others (tests/unit/related.test.ts checks both).
 *
 * The products a product recommends live in its own registry entry (`related`).
 */
const articleLinks: Record<string, CrossLinks> = {
  "agentes-ia-empresas": { product: "inteligencia-documental", case: "aguila" },
  "colaboradores-digitales": { product: "copiloto-para-funcionarios", case: "cundinamarca" },
  "fuerza-laboral-hibrida": { product: "automatizacion-institucional", case: "corona" },
  "crear-confianza": { product: "totems-con-avatar", case: "festival-pollo" },
};

const caseLinks: Record<string, CrossLinks & { cases: [string, string, string] }> = {
  "festival-pollo": {
    cases: ["stella", "pepsico", "cundinamarca"],
    product: "atencion-ciudadana-digital",
    article: "crear-confianza",
  },
  corona: {
    cases: ["aguila", "pepsico", "stella"],
    product: "automatizacion-institucional",
    article: "fuerza-laboral-hibrida",
  },
  cundinamarca: {
    cases: ["festival-pollo", "corona", "aguila"],
    product: "atencion-ciudadana-digital",
    article: "colaboradores-digitales",
  },
  aguila: {
    cases: ["corona", "stella", "pepsico"],
    product: "validacion-de-tramites",
    article: "agentes-ia-empresas",
  },
  stella: {
    cases: ["aguila", "corona", "festival-pollo"],
    product: "inspeccion-y-asistencia-visual",
    article: "crear-confianza",
  },
  pepsico: {
    cases: ["stella", "corona", "cundinamarca"],
    product: "investigacion-y-consultas-publicas",
    article: "agentes-ia-empresas",
  },
};

const productLinks: Record<string, CrossLinks> = {
  // Atención ciudadana
  "atencion-ciudadana-digital": { case: "cundinamarca", article: "crear-confianza" },
  "telefonia-ia-bidireccional": { case: "cundinamarca", article: "agentes-ia-empresas" },
  "gestion-pqrsd": { case: "corona", article: "agentes-ia-empresas" },
  "totems-con-avatar": { case: "corona", article: "crear-confianza" },
  "auditoria-de-atencion": { case: "pepsico", article: "colaboradores-digitales" },
  // Documentos, trámites y automatización
  "copiloto-para-funcionarios": { case: "cundinamarca", article: "colaboradores-digitales" },
  "inteligencia-documental": { case: "aguila", article: "agentes-ia-empresas" },
  "validacion-de-tramites": { case: "aguila", article: "agentes-ia-empresas" },
  "automatizacion-institucional": { case: "corona", article: "fuerza-laboral-hibrida" },
  // Contratación y proyectos
  "asistente-de-contratacion-publica": { case: "cundinamarca", article: "colaboradores-digitales" },
  "supervision-contractual": { case: "pepsico", article: "fuerza-laboral-hibrida" },
  "proyectos-e-inversion-publica": { case: "cundinamarca", article: "fuerza-laboral-hibrida" },
  // Investigación y participación
  "investigacion-y-consultas-publicas": { case: "pepsico", article: "crear-confianza" },
  // Formación
  "formacion-institucional": { case: "stella", article: "fuerza-laboral-hibrida" },
  "simulacion-y-evaluacion": { case: "stella", article: "colaboradores-digitales" },
  "ensenanza-de-idiomas": { case: "cundinamarca", article: "crear-confianza" },
  // Visión computacional
  "analitica-de-espacios": { case: "festival-pollo", article: "colaboradores-digitales" },
  "inspeccion-y-asistencia-visual": { case: "stella", article: "agentes-ia-empresas" },
};

export { articleLinks, caseLinks, productLinks };
