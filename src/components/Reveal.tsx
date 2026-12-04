"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "article" | "aside" | "header" | "li";
};

export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  as = "div",
}: RevealProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  // Start visible: content is never permanently hidden if JS/observation fails.
  const [revealed, setRevealed] = useState(true);
  const Tag = as;

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const next = entry.isIntersecting;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => setRevealed(next));
      },
      { rootMargin: "-60px", threshold: 0 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  if (reduce) {
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={className}
      data-reveal="true"
      data-revealed={revealed}
      style={{ "--a2-reveal-delay": `${delay}s`, "--a2-reveal-y": `${y}px` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}
