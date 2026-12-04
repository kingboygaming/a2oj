import type { CSSProperties } from "react";
import Link from "next/link";

type ContestTab = "overview" | "problems" | "submissions" | "standings";

const TABS: { id: ContestTab; label: string; path: string }[] = [
  { id: "overview", label: "Tổng quan", path: "" },
  { id: "problems", label: "Đề bài", path: "/problems" },
  { id: "submissions", label: "Bài nộp", path: "/submissions" },
  { id: "standings", label: "Bảng xếp hạng", path: "/leaderboard" },
];

export function ContestNavigation({
  slug,
  active,
  practice = false,
}: {
  slug: string;
  active: ContestTab;
  practice?: boolean;
}) {
  const tabs = practice
    ? TABS.filter((tab) => tab.id === "overview" || tab.id === "problems")
    : TABS;
  const activeIndex = Math.max(0, tabs.findIndex((tab) => tab.id === active));

  return (
    <nav
      aria-label="Điều hướng contest"
      className="relative mt-5 flex border-b border-[var(--ds-border)]"
      style={
        {
          "--ds-tab-index": activeIndex,
          "--ds-tab-count": tabs.length,
        } as CSSProperties
      }
    >
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={`/contests/${slug}${tab.path}${practice ? "?practice=1" : ""}`}
          prefetch={true}
          aria-current={active === tab.id ? "page" : undefined}
          className={`inline-flex min-h-11 min-w-0 flex-1 items-center justify-center px-3 text-sm font-medium transition-colors duration-150 ${
            active === tab.id
              ? "text-[var(--ds-accent)]"
              : "text-[var(--ds-muted)] hover:bg-[var(--ds-surface-2)] hover:text-[var(--ds-text-strong)]"
          }`}
        >
          {tab.label}
        </Link>
      ))}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-[var(--ds-accent)]"
        style={{
          width: "calc(100% / var(--ds-tab-count))",
          transform: "translateX(calc(var(--ds-tab-index) * 100%))",
          transition: "transform 150ms ease",
        }}
      />
    </nav>
  );
}
