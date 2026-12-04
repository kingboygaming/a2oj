import { Skeleton, SkeletonRegion } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonRegion label="Đang tải hồ sơ">
      <div className="a2-skeleton-panel" style={{ maxWidth: 720, margin: "16px 0" }}>
        <Skeleton width={72} height={72} className="rounded-full" />
        <Skeleton className="a2-skeleton-title" width="40%" />
        <Skeleton className="a2-skeleton-line" width="60%" />
        <Skeleton className="a2-skeleton-block" />
      </div>
    </SkeletonRegion>
  );
}
