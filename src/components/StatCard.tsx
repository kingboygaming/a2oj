import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string;
  href: string;
  icon: React.ReactNode;
  /** Retained for compatibility with older callers; the design system uses one accent. */
  accent?: string;
  trend?: {
    value: number;
    direction: "up" | "down";
  };
}

export function StatCard({ label, value, href, icon, trend }: StatCardProps) {
  return (
    <Link href={href} className="ds-stat">
      <span className="ds-stat-label">{label}</span>
      <span className="ds-stat-value">
        {typeof value === "number" ? value.toLocaleString("vi-VN") : value}
      </span>
      <span className="mt-2 flex items-center justify-between gap-2 text-xs text-[var(--ds-muted)]">
        <span className="text-[var(--ds-accent)]" aria-hidden="true">
          {icon}
        </span>
        {trend ? (
          <span className={trend.direction === "up" ? "text-[var(--ds-success)]" : "text-[var(--ds-danger)]"}>
            {trend.direction === "up" ? "↑" : "↓"} {Math.abs(trend.value)}%
          </span>
        ) : (
          <ArrowUpRight className="size-4" aria-hidden="true" />
        )}
      </span>
    </Link>
  );
}
