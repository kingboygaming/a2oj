import { Skeleton, SkeletonRegion } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonRegion label="Đang tải bài nộp">
      <div className="a2-skeleton-panel" style={{ margin: "16px 0" }}>
        <Skeleton className="a2-skeleton-title" width="30%" />
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="a2-skeleton-line" width="100%" height={14} />
        ))}
      </div>
    </SkeletonRegion>
  );
}
