import type { ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  return <div className="a2-page-transition">{children}</div>;
}
