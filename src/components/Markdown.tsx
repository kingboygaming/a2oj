"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export function Markdown({ source }: { source: string }) {
  return (
    <div className="problem-md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { trust: false, maxSize: 10, maxExpand: 500 }]]}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
