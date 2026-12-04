import type { CSSProperties, ReactNode } from "react";

type SkeletonProps = {
  className?: string;
  style?: CSSProperties;
  width?: string | number;
  height?: string | number;
};

export function Skeleton({ className = "", style, width, height }: SkeletonProps) {
  return (
    <span
      className={`a2-skeleton ${className}`.trim()}
      style={{ width, height, ...style }}
      aria-hidden="true"
    />
  );
}

export function SkeletonLine({ width = "100%", className = "" }: { width?: string; className?: string }) {
  return <Skeleton className={`a2-skeleton-line ${className}`.trim()} width={width} />;
}

/** Region marked busy for assistive tech; skeleton children are decorative. */
export function SkeletonRegion({ children, label = "Đang tải" }: { children: ReactNode; label?: string }) {
  return (
    <div aria-busy="true" aria-live="polite" role="status">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
