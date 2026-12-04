import { Skeleton, SkeletonRegion } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonRegion label="Đang tải danh sách">
      <div className="a2-skeleton-panel" style={{ margin: "16px 0" }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="a2-skeleton-line" width="100%" height={14} />
        ))}
      </div>
    </SkeletonRegion>
  );
}
