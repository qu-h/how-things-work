import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

// Only repository lessons reach this server-only compiler. Reject embedded programs.
type Node = { type: string; children?: Node[] };
function restrictMdx() {
  function check(node: Node) {
    if (node.type.startsWith("mdx")) throw Error("Embedded MDX code is not supported in lessons.");
    node.children?.forEach(check);
  }
  return check;
}

export async function renderTheory(source: string) {
  const { default: Theory } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm, remarkMath, restrictMdx],
    rehypePlugins: [rehypeKatex],
  });
  return <article className="theory"><Theory /></article>;
}
