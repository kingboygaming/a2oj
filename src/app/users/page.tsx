import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { getGlobalAcmLeaderboard } from "@/lib/global-leaderboard";
import { EmptyState } from "@/components/EmptyState";
import { getRankColorClasses } from "@/lib/ranks";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Danh sách thí sinh | A2OJ",
  description: "Danh sách thí sinh A2OJ xếp theo số bài giải được và penalty ACM.",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default async function UsersPage() {
  const standings = await getGlobalAcmLeaderboard();
  const rankColors = await getRankColorClasses(standings.map((standing) => standing.userId));
  const maxSolved = standings[0]?.solved ?? 0;

  return (
    <div className="ds-page">
      <header className="ds-chapter">
        <div>
          <p className="ds-chapter-mark">
            <strong>Chương 06</strong>
            <span aria-hidden="true">/</span>
            <span>Danh bạ thí sinh</span>
          </p>
          <h1>Danh sách thí sinh</h1>
          <p className="ds-chapter-sub">
            Danh bạ công khai của những người đã nộp bài trên A2OJ. Thứ tự theo số bài
            AC giảm dần, sau đó là penalty ACM tăng dần.
          </p>
        </div>
        <div className="ds-chapter-aside">
          <span className="ds-stamp ds-stamp-accent">
            <Users aria-hidden="true" className="size-3" />
            {standings.length.toLocaleString("vi-VN")} thí sinh
          </span>
          <span className="ds-chapter-position">ACM · toàn hệ thống</span>
        </div>
      </header>

      <section className="ds-index-section" aria-labelledby="users-ledger-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Danh bạ toàn hệ thống</p>
            <h2 id="users-ledger-heading">Xếp hạng ACM</h2>
          </div>
          <span className="ds-section-index">
            {standings.length > 0
              ? `Cao nhất ${maxSolved} AC`
              : "Chưa có dữ liệu"}
          </span>
        </div>

        {standings.length === 0 ? (
          <EmptyState
            type="no-users"
            title="Chưa có thí sinh nào"
            description="Chưa có tài khoản nào tham gia giải bài trên hệ thống."
            action={{
              label: "Khám phá bài tập",
              href: "/problems",
            }}
          />
        ) : (
          <div
            className="ds-ledger-wrap"
            tabIndex={0}
            role="region"
            aria-label="Danh sách thí sinh xếp theo ACM"
          >
            <table className="ds-ledger ds-ledger-global">
              <caption className="sr-only">
                Thí sinh A2OJ xếp theo số bài AC và penalty ACM
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="ord">Hạng</th>
                  <th scope="col">Thí sinh</th>
                  <th scope="col" className="num">Đã giải</th>
                  <th scope="col">Tiến độ</th>
                  <th scope="col" className="num">Penalty</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((standing, index) => {
                  const rank = index + 1;
                  const percent = maxSolved > 0 ? Math.round((standing.solved / maxSolved) * 100) : 0;

                  return (
                    <tr key={standing.userId}>
                      <td className={rank <= 3 ? "ord ord-top" : "ord"}>
                        {String(rank).padStart(2, "0")}
                      </td>
                      <td>
                        <div className="ds-standings-person">
                          {standing.hasAvatar ? (
                            <img
                              src={`/api/users/${encodeURIComponent(standing.username)}/avatar`}
                              alt=""
                              className="size-8 shrink-0 border border-[var(--ds-border)] object-cover"
                            />
                          ) : (
                            <span className="ds-standings-initials">
                              {getInitials(standing.displayName)}
                            </span>
                          )}
                          <div className="min-w-0">
                            <Link
                              href={`/users/${encodeURIComponent(standing.username)}`}
                              className={`ds-ledger-title ${rankColors[standing.userId] ?? ""}`}
                            >
                              {standing.displayName}
                            </Link>
                            <span className="ds-ledger-slug">@{standing.username}</span>
                          </div>
                        </div>
                      </td>
                      <td className="num font-semibold text-[var(--ds-success)]">
                        {standing.solved}
                      </td>
                      <td>
                        <div
                          className="ds-progress ds-progress-inline"
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={maxSolved}
                          aria-valuenow={standing.solved}
                          aria-label={`${standing.displayName}: ${standing.solved} trên ${maxSolved} bài của người dẫn đầu`}
                        >
                          <span className="ds-progress-bar" style={{ width: `${percent}%` }} />
                        </div>
                      </td>
                      <td className="num text-[var(--ds-muted)]">
                        {standing.penalty > 0
                          ? standing.penalty.toLocaleString("vi-VN")
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="ds-ledger-note">
          Mỗi bài chỉ tính lần AC đầu tiên · mỗi lượt nộp sai trước AC cộng 20 phút
          penalty. Bảng dùng lượt nộp luyện tập, không tính contest.
        </p>
      </section>
    </div>
  );
}
