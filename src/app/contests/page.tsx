import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, Clock3, Plus, RotateCcw, Trophy } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, canManageContests } from "@/lib/auth";
import { ContestCountdownBadge } from "@/components/ContestCountdownBadge";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kỳ thi — A2OJ",
  description: "Danh sách kỳ thi nội bộ A2OJ, trạng thái và lịch thi.",
};

function formatDateTime(d: Date): string {
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function getContestStatus(startAt: Date, endAt: Date) {
  const now = Date.now();
  return {
    isUpcoming: now < startAt.getTime(),
    isOngoing: now >= startAt.getTime() && now <= endAt.getTime(),
    isEnded: now > endAt.getTime(),
  };
}

export default async function ContestsPage() {
  const user = await getCurrentUser();
  const contests = await prisma.contest.findMany({
    orderBy: { startAt: "desc" },
    include: {
      author: { select: { displayName: true, username: true } },
      _count: { select: { problems: true, registrations: true } },
    },
  });

  const canCreate = user && canManageContests(user.role);
  // Server component with force-dynamic: the clock is read once per request, not per re-render.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const ongoing = contests.find(
    (contest) => now >= contest.startAt.getTime() && now <= contest.endAt.getTime(),
  );
  const upcoming = contests
    .filter((contest) => now < contest.startAt.getTime())
    .sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
  const featured = ongoing ?? upcoming[0] ?? contests[0];
  const featuredStatus = featured ? getContestStatus(featured.startAt, featured.endAt) : null;

  return (
    <div className="ds-page">
      <header className="ds-chapter">
        <div>
          <p className="ds-chapter-mark">
            <strong>Chương 03</strong>
            <span aria-hidden="true">/</span>
            <span>Đấu trường</span>
          </p>
          <h1>Kỳ thi</h1>
          <p className="ds-chapter-sub">
            Lịch thi nội bộ, kỳ thi luyện tập và bảng xếp hạng của từng đợt. Mỗi kỳ thi
            là một chương được ghi vào sổ đăng bộ.
          </p>
        </div>
        <div className="ds-chapter-aside">
          <span className="ds-stamp ds-stamp-accent">
            {contests.length.toLocaleString("vi-VN")} kỳ thi
          </span>
          {canCreate && (
            <Link href="/contests/new" className="ds-btn ds-btn-primary ds-btn-sm">
              <Plus aria-hidden="true" />
              Tạo kỳ thi mới
            </Link>
          )}
        </div>
      </header>

      {featured && featuredStatus && (
        <section className="ds-fixture" aria-labelledby="featured-contest-heading">
          <div className="ds-fixture-head">
            <span className="ds-fixture-label">
              {featuredStatus.isOngoing
                ? "Đang diễn ra"
                : featuredStatus.isUpcoming
                  ? "Kỳ thi kế tiếp"
                  : "Kỳ thi gần nhất"}
            </span>
            <span className="ds-section-index">
              {featured.scoringMode === "VNOI" ? "VNOI" : "ICPC"} ·{" "}
              {featured._count.problems} bài · {featured._count.registrations} đăng ký
            </span>
          </div>

          <div className="ds-fixture-body">
            <div className="ds-fixture-main">
              <h2 id="featured-contest-heading">
                <Link href={`/contests/${featured.slug}`}>{featured.title}</Link>
              </h2>
              {featured.description && (
                <p className="ds-fixture-desc">{featured.description}</p>
              )}
              <div className="ds-fixture-meta">
                <span>
                  Bắt đầu <strong>{formatDateTime(featured.startAt)}</strong>
                </span>
                <span>
                  Kết thúc <strong>{formatDateTime(featured.endAt)}</strong>
                </span>
                <span>
                  Giảng viên <strong>{featured.author.displayName}</strong>
                </span>
              </div>
            </div>

            <div className="ds-fixture-side">
              <ContestCountdownBadge startAt={featured.startAt} endAt={featured.endAt} />
              <Link href={`/contests/${featured.slug}`} className="ds-btn ds-btn-primary">
                Vào kỳ thi
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <Link href="/contests/practice" className="ds-fixture-row">
        <RotateCcw aria-hidden="true" className="ds-fixture-row-icon" />
        <span className="ds-fixture-row-text">
          <strong>Practice Contest</strong>
          <span>Luyện lại các kỳ thi đã kết thúc để nâng cao kỹ năng</span>
        </span>
        <span className="ds-stamp">Luyện tự do</span>
        <ArrowRight aria-hidden="true" className="ds-fixture-row-icon" />
      </Link>

      <section className="ds-index-section" aria-labelledby="contest-list-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Niên giám</p>
            <h2 id="contest-list-heading">Danh sách kỳ thi</h2>
          </div>
          <span className="ds-section-index">{contests.length} mục</span>
        </div>

        {contests.length === 0 ? (
          <EmptyState
            type="no-contests"
            title="Chưa có kỳ thi nào"
            description="Hiện tại chưa có kỳ thi hoặc lớp học nào diễn ra."
            action={
              canCreate
                ? { label: "Tạo kỳ thi mới", href: "/contests/new" }
                : { label: "Khám phá bài tập", href: "/problems" }
            }
          />
        ) : (
          <div
            className="ds-ledger-wrap"
            tabIndex={0}
            role="region"
            aria-label="Bảng kỳ thi có thể cuộn ngang"
          >
            <table className="ds-ledger ds-ledger-contests">
              <caption className="ds-ledger-caption">
                Các kỳ thi nội bộ A2OJ theo thời gian bắt đầu
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="ord">STT</th>
                  <th scope="col">Kỳ thi</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col" className="num">Bài</th>
                  <th scope="col" className="num">Đăng ký</th>
                  <th scope="col">Thời gian</th>
                  <th scope="col" className="num">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {contests.map((c, index) => {
                  const { isUpcoming, isOngoing, isEnded } = getContestStatus(
                    c.startAt,
                    c.endAt,
                  );

                  return (
                    <tr key={c.id}>
                      <td className="ord">{String(index + 1).padStart(2, "0")}</td>
                      <td>
                        <div className="ds-ledger-cell">
                          <div className="ds-ledger-heading">
                            <Link href={`/contests/${c.slug}`} className="ds-ledger-title">
                              {c.title}
                            </Link>
                            <span className="ds-stamp">
                              {c.scoringMode === "VNOI" ? "VNOI" : "ICPC"}
                            </span>
                          </div>
                          <div className="ds-ledger-sub">
                            <span className="ds-ledger-slug">@{c.author.username}</span>
                            {c.description && (
                              <span className="ds-ledger-excerpt">{c.description}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="ds-status-cell">
                          {isOngoing && (
                            <span className="ds-stamp ds-stamp-success">
                              <span className="ds-live-dot" aria-hidden="true" />
                              Đang diễn ra
                            </span>
                          )}
                          {isUpcoming && (
                            <span className="ds-stamp ds-stamp-accent">
                              <Clock3 aria-hidden="true" className="size-3" />
                              Sắp diễn ra
                            </span>
                          )}
                          {isEnded && (
                            <span className="ds-stamp">
                              <Check aria-hidden="true" className="size-3" />
                              Đã kết thúc
                            </span>
                          )}
                          <ContestCountdownBadge startAt={c.startAt} endAt={c.endAt} />
                        </div>
                      </td>
                      <td className="num">{c._count.problems}</td>
                      <td className="num">{c._count.registrations}</td>
                      <td className="ds-ledger-date">
                        <span>{formatDateTime(c.startAt)}</span>
                        <span className="ds-ledger-slug">{formatDateTime(c.endAt)}</span>
                      </td>
                      <td className="num">
                        <Link
                          href={`/contests/${c.slug}`}
                          className="ds-ledger-edit"
                          aria-label={`Xem chi tiết kỳ thi ${c.title}`}
                        >
                          Xem
                          <ArrowRight aria-hidden="true" className="size-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="ds-note">
        <Trophy aria-hidden="true" className="mr-1 inline size-3 align-[-1px]" />
        Kỳ thi đang diễn ra được đánh dấu trên thanh trạng thái đầu trang. Kết quả và
        bảng xếp hạng của từng kỳ thi nằm trong trang chi tiết.
      </p>
    </div>
  );
}
