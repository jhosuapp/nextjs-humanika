import { absoluteUrl } from "@/src/shared/helpers/seo/absolute-url";

type FaqJsonLdInput = {
  path: string;
  /** Same text the page shows: never add questions that aren't visible. */
  items: { question: string; answer: string }[];
};

/** schema.org FAQPage from the visible questions of a page. */
const buildFaqJsonLd = ({ path, items }: FaqJsonLdInput): Record<string, unknown> => ({
  "@type": "FAQPage",
  "@id": `${absoluteUrl(path)}/#faq`,
  mainEntity: items.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

export { buildFaqJsonLd };
