// Dominio canónico: humanika.co (sin www) redirige aquí con un 308.
export const SITE_URL = "https://www.humanika.co";

// Marca pública del sitio (usada en <title>, og:site_name y schema).
export const SITE_NAME = "Humanika";
// Organización matriz: Humanika es una marca de 150 Por Ciento.
export const SITE_PARENT_ORG = "150 Por Ciento";
export const SITE_PARENT_ORG_URL = "https://150porciento.com/";
// Mismo @id que declara el schema de 150porciento.com, para que buscadores y
// asistentes de IA reconozcan a las dos marcas como entidades relacionadas.
export const SITE_PARENT_ORG_ID = `${SITE_PARENT_ORG_URL}#organization`;

// Descripción general del sitio — se usa como base del schema Organization y
// como referencia para las metadescripciones. Redactada de forma factual y
// autocontenida para posicionar en buscadores y en motores generativos (GEO).
export const SITE_DESCRIPTION =
  "Humanika diseña e implementa colaboradores digitales de inteligencia artificial —en web, WhatsApp, voz y humanos digitales— conectados al conocimiento, los sistemas y los procesos de su organización para atender, capacitar y operar mejor.";

// Imagen para Open Graph / Twitter Card (previsualización al compartir).
// Formato 1200×630 (1.91:1), el óptimo para LinkedIn/Facebook/X sin recortes.
export const SITE_OG_IMAGE = `${SITE_URL}/images/humanika-og.jpeg`;
export const SITE_OG_IMAGE_WIDTH = 1200;
export const SITE_OG_IMAGE_HEIGHT = 630;
export const SITE_OG_IMAGE_TYPE = "image/jpeg";

// Logo raster para el schema Organization. Google pide al menos 112×112 px, y
// el logotipo horizontal mide 69 px de alto: se usa el isotipo cuadrado.
export const SITE_LOGO = `${SITE_URL}/icon-512.png`;

// Presencia social (schema `sameAs`).
export const SITE_LINKEDIN =
  "https://www.linkedin.com/showcase/inteligencia-artificial-empresas-150/";

export const ADMIN_NOTIFICATION_EMAIL = "valerio@150porciento.com";

// Número de WhatsApp del negocio (formato internacional sin "+").
export const WHATSAPP_NUMBER = "573204117807";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=Hola%2C%20quiero%20conocer%20cómo%20Humanika%20puede%20ayudar%20a%20mi%20organización%20con%20inteligencia%20artificial.`;

// Agendador de consultorías (Zoom Scheduler).
export const SCHEDULER_URL =
  "https://scheduler.zoom.us/valerio-tedesco/humanika-by-150-";
