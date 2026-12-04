import { Skeleton, SkeletonRegion } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonRegion label="Đang tải trang chủ">
      <div className="a2-skeleton-grid" style={{ margin: "16px 0" }}>
        <span className="a2-skeleton-panel"><Skeleton className="a2-skeleton-title" /><Skeleton className="a2-skeleton-line" /><Skeleton className="a2-skeleton-line" width="80%" /></span>
        <span className="a2-skeleton-panel"><Skeleton className="a2-skeleton-title" /><Skeleton className="a2-skeleton-line" /><Skeleton className="a2-skeleton-line" width="70%" /></span>
        <span className="a2-skeleton-panel"><Skeleton className="a2-skeleton-title" /><Skeleton className="a2-skeleton-line" /><Skeleton className="a2-skeleton-line" width="75%" /></span>
      </div>
      <div className="a2-skeleton-panel"><Skeleton className="a2-skeleton-block" /></div>
    </SkeletonRegion>
  );
}
