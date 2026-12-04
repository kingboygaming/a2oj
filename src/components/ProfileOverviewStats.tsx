import {
  Award,
  CheckCircle2,
  Coins,
  Flame,
  ListChecks,
} from "lucide-react";

interface ProfileOverviewStatsProps {
  totalSolved: number;
  totalSubmissions: number;
  currentStreak: number;
  activityPoints: number;
  a2Coins?: number;
  className?: string;
}

export function ProfileOverviewStats({
  totalSolved,
  totalSubmissions,
  currentStreak,
  activityPoints,
  a2Coins = 0,
  className = "",
}: ProfileOverviewStatsProps) {
  const acRate =
    totalSubmissions > 0
      ? Math.round((totalSolved / totalSubmissions) * 100)
      : 0;

  const stats = [
    {
      label: "Bài đã AC",
      value: totalSolved.toLocaleString("vi-VN"),
      meta: `Tỉ lệ AC: ${acRate}%`,
      icon: CheckCircle2,
    },
    {
      label: "Tổng bài nộp",
      value: totalSubmissions.toLocaleString("vi-VN"),
      meta: "Lượt gửi lên Judge",
      icon: ListChecks,
    },
    {
      label: "Chuỗi code",
      value: `${currentStreak} ngày`,
      meta: "Liên tiếp có bài nộp",
      icon: Flame,
    },
    {
      label: "Ví A2 Coin",
      value: a2Coins.toLocaleString("vi-VN"),
      meta: "Marketplace & Shop",
      icon: Coins,
    },
    {
      label: "Điểm chuyên cần",
      value: activityPoints.toLocaleString("vi-VN"),
      meta: "Đổi sang A2 Coin (1:10)",
      icon: Award,
    },
  ];

  return (
    <div
      className={`ds-stat-grid ds-stat-grid-5 ${className}`}
      role="group"
      aria-label="Tổng quan hoạt động của thí sinh"
    >
      {stats.map(({ label, value, meta, icon: Icon }) => (
        <div key={label} className="ds-stat min-w-0">
          <div className="ds-stat-head">
            <span className="ds-stat-label">{label}</span>
            <Icon className="size-3.5 shrink-0 text-[var(--ds-accent)]" aria-hidden />
          </div>
          <span className="ds-stat-value mt-2 block">{value}</span>
          <p className="ds-stat-meta">{meta}</p>
        </div>
      ))}
    </div>
  );
}
