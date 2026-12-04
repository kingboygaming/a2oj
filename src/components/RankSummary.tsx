import type { RankBadge } from "@/lib/ranks";
import { NameColorPreference } from "@/components/NameColorPreference";

const rarityStyles: Record<string, string> = {
  COMMON: "",
  UNCOMMON: "ds-badge-success",
  RARE: "ds-badge-info",
  EPIC: "ds-badge-accent",
  LEGENDARY: "ds-badge-warning",
  SECRET: "ds-badge-danger",
};

interface RankSummaryProps {
  summary: {
    points: number;
    problemPoints: number;
    contestPoints: number;
    cePenalty: number;
    solvedCount: number;
    rank: { name: string; min: number; color: string; badge: string };
    nextRank: { name: string; min: number } | undefined;
    badges: RankBadge[];
    nameColorMode: string;
    nameColorAchievementId: string | null;
  };
  showColorPreference?: boolean;
}

export function RankSummary({ summary, showColorPreference = false }: RankSummaryProps) {
  const earned = summary.badges.filter((badge) => badge.earned);
  const colorAchievements = earned.filter((badge) => badge.achievementId && badge.nameColorEnabled);
  const progress = summary.nextRank
    ? Math.max(0, Math.min(100, Math.round(((summary.points - summary.rank.min) / (summary.nextRank.min - summary.rank.min)) * 100)))
    : 100;

  return (
    <section className="ds-section-block ds-rank" aria-labelledby="rank-heading">
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">Thứ bậc</p>
          <h2 id="rank-heading">Hạng hiện tại</h2>
        </div>
        <span className="ds-section-index">
          {summary.points.toLocaleString("vi-VN")} điểm
        </span>
      </div>

      <div className="ds-rank-body">
        <p className={`ds-rank-name ${summary.rank.color}`}>
          <span aria-hidden="true">{summary.rank.badge}</span> {summary.rank.name}
        </p>
        <p className="ds-rank-meta">
          <strong>{summary.solvedCount}</strong> bài AC ·{" "}
          <strong>{summary.points.toLocaleString("vi-VN")}</strong> điểm tích lũy
        </p>

        <dl className="ds-rank-figures">
          <div>
            <dt>Từ problem</dt>
            <dd>{summary.problemPoints}</dd>
          </div>
          <div>
            <dt>Từ contest</dt>
            <dd>{summary.contestPoints}</dd>
          </div>
          <div>
            <dt>Phạt CE</dt>
            <dd className={summary.cePenalty > 0 ? "ds-rank-penalty" : undefined}>
              {summary.cePenalty > 0 ? `−${summary.cePenalty}` : "0"}
            </dd>
          </div>
        </dl>

        <div
          className="ds-progress ds-rank-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label={`Tiến độ lên ${summary.nextRank ? summary.nextRank.name : "rank cao nhất"}`}
        >
          <span className="ds-progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <p className="ds-progress-note">
          {summary.nextRank
            ? `Còn ${(summary.nextRank.min - summary.points).toLocaleString("vi-VN")} điểm để lên ${summary.nextRank.name}`
            : "Đã đạt rank cao nhất"}
        </p>

        <div className="ds-rank-badges-block">
          <div className="ds-rank-badges-head">
            <h3>Huy hiệu</h3>
            <span>
              {earned.length}/{summary.badges.length} đã mở
            </span>
          </div>
          <ul className="ds-rank-badges">
            {summary.badges.map((badge) => (
              <li
                key={badge.key}
                title={badge.description}
                className={badge.earned ? "ds-rank-badge" : "ds-rank-badge ds-rank-badge-locked"}
              >
                <span aria-hidden="true">{badge.icon}</span>
                <span className="ds-rank-badge-title">{badge.title}</span>
                <span
                  className={`ds-badge ds-badge-sm ${rarityStyles[badge.rarity] ?? ""}`}
                >
                  {badge.rarity}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {showColorPreference && (
          <div className="ds-rank-colour">
            <NameColorPreference
              mode={summary.nameColorMode}
              achievementId={summary.nameColorAchievementId}
              achievements={colorAchievements}
            />
          </div>
        )}

        <p className="ds-rank-note">
          AC lần đầu ở phần luyện tập: Dễ +3, Trung bình +8, Khó +15. CE liên tiếp cùng bài luyện tập: −10, −20, −40...; lượt khác CE sẽ đặt lại chuỗi. Contest bật tính rank thưởng top 3: +100, +70, +50 điểm.
        </p>
      </div>
    </section>
  );
}
