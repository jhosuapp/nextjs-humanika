import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { splitWords } from "@/src/shared/helpers/split-words";

const render = (node: Parameters<typeof splitWords>[0]) =>
  splitWords(node)
    .map(({ content, hasSpace }) => renderToStaticMarkup(<>{content}</>) + (hasSpace ? " " : ""))
    .join("");

describe("splitWords (animated titles)", () => {
  it("keeps the text exactly as written", () => {
    expect(render("Hacemos que  la IA trabaje")).toBe("Hacemos que la IA trabaje");
  });

  it("wraps every word of a styled fragment and keeps the spaces around it", () => {
    expect(render(["La IA ", <strong key="a">con personas</strong>, " y procesos"])).toBe(
      "La IA <strong>con</strong> <strong>personas</strong> y procesos",
    );
  });

  it("does not add a space before attached punctuation", () => {
    expect(render([<strong key="a">agentes</strong>, ", hoy"])).toBe("<strong>agentes</strong>, hoy");
  });

  it("counts elements without text as one word", () => {
    expect(splitWords([<i key="a" />, "Hola"])).toHaveLength(2);
  });
});
