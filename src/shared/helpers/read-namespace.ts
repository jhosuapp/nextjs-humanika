import fs from "node:fs";
import path from "node:path";

/**
 * Copy of one i18n namespace, read from disk. Server only (getStaticProps,
 * getServerSideProps): for pages that need a few texts of another page and
 * should not send its whole namespace to the browser.
 */
const readNamespace = <T>(namespace: string, locale = "es"): T =>
  JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), "public/locales", locale, `${namespace}.json`),
      "utf8",
    ),
  );

export { readNamespace };
