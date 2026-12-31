import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Compass,
  Inbox,
  Map as MapIcon,
  Send,
  Sparkles,
  Swords,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { VerdictBadge } from "@/components/VerdictBadge";
import { GlobalAcmLeaderboard } from "@/components/GlobalAcmLeaderboard";
import { HomeRefreshButton } from "@/components/HomeRefreshButton";
import { getGlobalAcmLeaderboard } from "@/lib/global-leaderboard";
import { Markdown } from "@/components/Markdown";
import { getRankColorClasses } from "@/lib/ranks";
import { Reveal } from "@/components/Reveal";
import { TetSeasonBanner } from "@/components/TetSeasonBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tổng quan A2OJ",
  description: "Thông báo, thống kê và hoạt động mới nhất của cộng đồng A2OJ.",
};

export default async function HomePage() {
  const now = new Date();
  const [
    user,
    news,
    problemCount,
    contestCount,
    submissionCount,
    recentSubmissions,
    standings,
    activeCoders,
    newProblems,
    recentContests,
    activeContest,
  ] = await Promise.all([
    getCurrentUser(),
    prisma.news.findMany({
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
      include: { author: { select: { displayName: true } } },
      take: 5,
    }),
    prisma.problem.count({ where: { published: true, contestOnly: false } }),
    prisma.contest.count(),
    prisma.submission.count({ where: { contestId: null } }),
    prisma.submission.findMany({
      where: { contestId: null },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        user: { select: { id: true, displayName: true, username: true } },
        problem: { select: { slug: true, scoringMode: true, judgeType: true } },
      },
    }),
    getGlobalAcmLeaderboard(),
    getActiveCoders(),
    prisma.problem.findMany({
      where: { published: true, contestOnly: false },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { slug: true, title: true, createdAt: true },
    }),
    prisma.contest.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { slug: true, title: true, startAt: true, endAt: true },
    }),
    prisma.contest.findFirst({
      where: { startAt: { lte: now }, endAt: { gte: now } },
      orderBy: { startAt: "desc" },
      select: { slug: true, title: true, endAt: true },
    }),
  ]);

  const [personalSolvedGroups, personalSubmissionCount] = user
    ? await Promise.all([
        prisma.submission.groupBy({
          by: ["problemId"],
          where: { userId: user.id, verdict: "AC" },
        }),
        prisma.submission.count({ where: { userId: user.id } }),
      ])
    : [[], 0];
  const personalSolved = personalSolvedGroups.length;
  const progressPercent =
    problemCount > 0
      ? Math.min(100, Math.round((personalSolved / problemCount) * 100))
      : 0;
  const personalAcRate =
    personalSubmissionCount > 0
      ? Math.round((personalSolved / personalSubmissionCount) * 100)
      : 0;

  const rankColors = await getRankColorClasses(standings.map((standing) => standing.userId));
  const recentSubmissionRankColors = await getRankColorClasses(
    recentSubmissions.map((submission) => submission.user.id),
  );
  const standingsWithRankColors = standings.map((standing) => ({
    ...standing,
    rankColorClass: rankColors[standing.userId],
  }));
  const weekday = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(now);
  const date = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(now);
  const season = now.getFullYear();

  return (
    <div className="a2-home">
      <TetSeasonBanner />
      <Reveal>
        <section className="a2-hero" aria-labelledby="home-heading">
          <div className="a2-hero-copy">
            <p className="ds-eyebrow">
              <Sparkles aria-hidden="true" width={13} height={13} />
              A2OJ · Chuyên Tin
            </p>
            <h1 id="home-heading">
              {user ? (
                <>
                  Chào, <span className="a2-hero-accent">{user.displayName}</span>
                </>
              ) : (
                <>
                  Sân chơi thuật toán <span className="a2-hero-accent">A2OJ</span>
                </>
              )}
            </h1>
            <p className="a2-hero-lead">
              {user
                ? "Tiếp tục hành trình giải đề, theo dõi tiến độ và giữ nhịp thi đấu cùng cộng đồng Chuyên Tin."
                : "Luyện đề, thi đấu và học hỏi cùng cộng đồng Chuyên Tin. Mọi bài nộp, kỳ thi và thành tích đều được ghi lại tại đây."}
            </p>

            <div className="a2-hero-actions">
              <Link href="/problems" className="ds-btn ds-btn-primary">
                Giải bài tập
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <Link href="/problems/new" className="ds-btn ds-btn-secondary">
                Đóng góp đề
              </Link>
              <HomeRefreshButton />
            </div>

            {user ? (
              <div className="a2-hero-progress">
                <div className="ds-progress-meta">
                  <span>
                    Đã giải {personalSolved.toLocaleString("vi-VN")} /{" "}
                    {problemCount.toLocaleString("vi-VN")} bài
                  </span>
                  <span>{progressPercent}%</span>
                </div>
                <div
                  className="ds-progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={problemCount}
                  aria-valuenow={personalSolved}
                  aria-label={`Đã giải ${personalSolved} trên ${problemCount} bài tập`}
                >
                  <span
                    className="ds-progress-bar"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p>
                  Tỉ lệ AC {personalAcRate}% ·{" "}
                  {personalSubmissionCount.toLocaleString("vi-VN")} lượt nộp
                </p>
              </div>
            ) : null}
          </div>

          <aside className="a2-today" aria-label="Hôm nay và truy cập nhanh">
            <div className="a2-today-head">
              <span className="a2-today-label">
                <CalendarDays aria-hidden="true" width={14} height={14} />
                Hôm nay
              </span>
              <span className="ds-badge">Niên giám {season}</span>
            </div>
            <p className="a2-today-date">{weekday}</p>
            <p className="a2-today-sub">{date}</p>

            {activeContest ? (
              <Link
                href={`/contests/${activeContest.slug}`}
                className="a2-today-contest"
              >
                <strong>
                  <span className="a2-live-dot" aria-hidden="true" />
                  Đang diễn ra
                </strong>
                <span>{activeContest.title}</span>
                <small>
                  Kết thúc{" "}
                  {activeContest.endAt.toLocaleString("vi-VN", {
                    timeZone: "Asia/Ho_Chi_Minh",
                  })}
                </small>
              </Link>
            ) : (
              <Link href="/contests" className="a2-today-contest">
                <strong>Lịch thi</strong>
                <span>Không có kỳ thi đang mở</span>
                <small>Xem lịch kỳ thi tiếp theo</small>
              </Link>
            )}

            <div className="a2-quick">
              <Link href="/status">
                <Send aria-hidden="true" />
                Bài nộp
              </Link>
              <Link href="/leaderboard">
                <Trophy aria-hidden="true" />
                Xếp hạng
              </Link>
              <Link href="/wiki">
                <BookOpen aria-hidden="true" />
                Wiki
              </Link>
              <Link href="/contests/practice">
                <Swords aria-hidden="true" />
                Luyện tập
              </Link>
            </div>
          </aside>
        </section>
      </Reveal>

      <Reveal delay={0.05}>
        <section className="a2-stats" aria-label="Thống kê A2OJ">
          <Link href="/problems" className="a2-stat a2-stat--cyan">
            <span className="a2-stat-icon">
              <BookOpen aria-hidden="true" />
            </span>
            <span className="a2-stat-copy">
              <span className="a2-stat-label">Bài tập có sẵn</span>
              <span className="a2-stat-value">
                {problemCount.toLocaleString("vi-VN")}
              </span>
              <span className="a2-stat-meta">Đề đã xuất bản</span>
            </span>
          </Link>

          <Link href="/contests" className="a2-stat a2-stat--violet">
            <span className="a2-stat-icon">
              <Trophy aria-hidden="true" />
            </span>
            <span className="a2-stat-copy">
              <span className="a2-stat-label">Kỳ thi / Contest</span>
              <span className="a2-stat-value">
                {contestCount.toLocaleString("vi-VN")}
              </span>
              <span className="a2-stat-meta">Đã tổ chức</span>
            </span>
          </Link>

          <Link href="/status" className="a2-stat a2-stat--amber">
            <span className="a2-stat-icon">
              <Send aria-hidden="true" />
            </span>
            <span className="a2-stat-copy">
              <span className="a2-stat-label">Lượt bài nộp</span>
              <span className="a2-stat-value">
                {submissionCount.toLocaleString("vi-VN")}
              </span>
              <span className="a2-stat-meta">Không tính contest</span>
            </span>
          </Link>

          <Link href="/leaderboard" className="a2-stat a2-stat--green">
            <span className="a2-stat-icon">
              <Users aria-hidden="true" />
            </span>
            <span className="a2-stat-copy">
              <span className="a2-stat-label">Thí sinh tham gia</span>
              <span className="a2-stat-value">
                {standings.length.toLocaleString("vi-VN")}
              </span>
              <span className="a2-stat-meta">Trên bảng ACM</span>
            </span>
          </Link>
        </section>
      </Reveal>

      <Reveal delay={0.08}>
        <div className="a2-main-grid">
          <section
            className="a2-panel a2-announcements"
            id="announcements"
            aria-labelledby="announcements-heading"
          >
            <div className="a2-panel-head">
              <div>
                <p className="ds-eyebrow">Ban tổ chức</p>
                <h2 id="announcements-heading">Thông báo</h2>
              </div>
              <span className="ds-section-index">{news.length} mới nhất</span>
            </div>

            {news.length > 0 ? (
              <div>
                {news.map((item) => (
                  <details key={item.id} className="a2-announcement">
                    <summary>
                      <span className="a2-announcement-title">
                        {item.pinned ? (
                          <span className="ds-stamp ds-stamp-warning">Ghim</span>
                        ) : null}
                        <span>{item.title}</span>
                      </span>
                      <span className="a2-announcement-meta">
                        {item.author.displayName} ·{" "}
                        {item.createdAt.toLocaleDateString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                        })}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className="a2-announcement-chevron"
                      />
                    </summary>
                    <div className="a2-announcement-body">
                      <Markdown source={item.body} />
                    </div>
                  </details>
                ))}
              </div>
            ) : (
              <div className="ds-empty">
                <Inbox aria-hidden="true" />
                <h3>Chưa có thông báo</h3>
                <p>Các thông báo mới từ ban tổ chức sẽ xuất hiện tại đây.</p>
              </div>
            )}

            <div className="a2-announcements-foot">
              <span>{user ? `Xin chào ${user.displayName}` : "Cộng đồng A2OJ"}</span>
              <span>{news.length} thông báo mới nhất</span>
            </div>
          </section>

          <aside className="a2-side-stack">
            <section className="a2-panel" aria-labelledby="active-coders-heading">
              <div className="a2-panel-head">
                <div>
                  <p className="ds-eyebrow">Bảng ghi</p>
                  <h2 id="active-coders-heading">Coder tích cực</h2>
                </div>
                <Link href="/status" className="a2-panel-link">
                  Bài nộp
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>

              {activeCoders.length > 0 ? (
                <ol className="a2-list">
                  {activeCoders.slice(0, 8).map((coder, index) => (
                    <li key={coder.userId}>
                      <Link href={`/users/${encodeURIComponent(coder.username)}`}>
                        <span className="a2-list-rank">{index + 1}.</span>
                        <span className="a2-list-main">
                          <span className="a2-list-title">{coder.displayName}</span>
                          <span className="a2-list-sub">@{coder.username}</span>
                        </span>
                        <span className="a2-list-meta">
                          {coder.submissions.toLocaleString("vi-VN")} bài đã giải
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="ds-empty">
                  <Inbox aria-hidden="true" />
                  <p>Chưa có hoạt động bài nộp.</p>
                </div>
              )}
            </section>

            <section className="a2-panel" aria-labelledby="study-heading">
              <div className="a2-panel-head">
                <div>
                  <p className="ds-eyebrow">Đi tiếp</p>
                  <h2 id="study-heading">Góc học tập</h2>
                </div>
              </div>
              <ul className="a2-list">
                <li>
                  <Link href="/wiki">
                    <Compass aria-hidden="true" className="a2-list-icon" />
                    <span className="a2-list-main">
                      <span className="a2-list-title">Sổ tay Wiki</span>
                      <span className="a2-list-sub">Kiến thức và thuật toán</span>
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/wiki/roadmap">
                    <MapIcon aria-hidden="true" className="a2-list-icon" />
                    <span className="a2-list-main">
                      <span className="a2-list-title">Lộ trình học</span>
                      <span className="a2-list-sub">Từ cơ bản đến nâng cao</span>
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/problems/new">
                    <BookOpen aria-hidden="true" className="a2-list-icon" />
                    <span className="a2-list-main">
                      <span className="a2-list-title">Đóng góp đề</span>
                      <span className="a2-list-sub">Chia sẻ bài tập mới</span>
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href={user ? "/profile" : "/login"}>
                    <UserRound aria-hidden="true" className="a2-list-icon" />
                    <span className="a2-list-main">
                      <span className="a2-list-title">
                        {user ? "Hồ sơ của bạn" : "Đăng nhập"}
                      </span>
                      <span className="a2-list-sub">
                        {user ? "Thành tích và tiến độ" : "Lưu tiến độ học tập"}
                      </span>
                    </span>
                  </Link>
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="a2-panel a2-leaderboard">
          <div className="a2-panel-body">
            <GlobalAcmLeaderboard standings={standingsWithRankColors} />
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.12}>
        <div className="a2-card-grid">
          <section className="a2-panel" aria-labelledby="new-problems-heading">
            <div className="a2-panel-head">
              <div>
                <p className="ds-eyebrow">Danh mục</p>
                <h2 id="new-problems-heading">Bài tập mới</h2>
              </div>
              <Link href="/problems" className="a2-panel-link">
                Tất cả
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>

            {newProblems.length > 0 ? (
              <ul className="a2-list">
                {newProblems.slice(0, 7).map((problem) => (
                  <li key={problem.slug}>
                    <Link href={`/problems/${problem.slug}`}>
                      <span className="a2-list-main">
                        <span className="a2-list-title">{problem.title}</span>
                        <span className="a2-list-sub">{problem.slug}</span>
                      </span>
                      <span className="a2-list-meta">
                        {problem.createdAt.toLocaleDateString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                        })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="ds-empty">
                <Inbox aria-hidden="true" />
                <p>Chưa có bài tập nào.</p>
              </div>
            )}

            <div className="a2-card-foot">
              <span>{problemCount.toLocaleString("vi-VN")} đề đã xuất bản</span>
              <Link href="/problems" className="a2-panel-link">
                Khám phá
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="a2-panel" aria-labelledby="recent-contests-heading">
            <div className="a2-panel-head">
              <div>
                <p className="ds-eyebrow">Niên giám</p>
                <h2 id="recent-contests-heading">Kỳ thi gần đây</h2>
              </div>
              <Link href="/contests" className="a2-panel-link">
                Tất cả
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>

            {recentContests.length > 0 ? (
              <ul className="a2-list">
                {recentContests.slice(0, 7).map((contest) => (
                  <li key={contest.slug}>
                    <Link href={`/contests/${contest.slug}`}>
                      <span className="a2-list-main">
                        <span className="a2-list-title">{contest.title}</span>
                        <span className="a2-list-sub">
                          {contest.startAt.toLocaleDateString("vi-VN", {
                            timeZone: "Asia/Ho_Chi_Minh",
                          })}
                        </span>
                      </span>
                      <span className="a2-list-meta">
                        {getContestStatus(contest.startAt, contest.endAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="ds-empty">
                <Inbox aria-hidden="true" />
                <p>Chưa có kỳ thi nào.</p>
              </div>
            )}

            <div className="a2-card-foot">
              <span>{contestCount.toLocaleString("vi-VN")} kỳ thi</span>
              <Link href="/contests/practice" className="a2-panel-link">
                Luyện tập
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="a2-panel" aria-labelledby="explore-heading">
            <div className="a2-panel-head">
              <div>
                <p className="ds-eyebrow">Cộng đồng</p>
                <h2 id="explore-heading">Khám phá A2OJ</h2>
              </div>
            </div>
            <ul className="a2-list">
              <li>
                <Link href="/leaderboard">
                  <Trophy aria-hidden="true" className="a2-list-icon" />
                  <span className="a2-list-main">
                    <span className="a2-list-title">Bảng xếp hạng</span>
                    <span className="a2-list-sub">Thành tích toàn hệ thống</span>
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/users">
                  <Users aria-hidden="true" className="a2-list-icon" />
                  <span className="a2-list-main">
                    <span className="a2-list-title">Thành viên</span>
                    <span className="a2-list-sub">Hồ sơ cộng đồng</span>
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/gacha">
                  <Sparkles aria-hidden="true" className="a2-list-icon" />
                  <span className="a2-list-main">
                    <span className="a2-list-title">Gacha & bộ sưu tập</span>
                    <span className="a2-list-sub">Quay thưởng thẻ bài</span>
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/world">
                  <Compass aria-hidden="true" className="a2-list-icon" />
                  <span className="a2-list-main">
                    <span className="a2-list-title">Thế giới A2</span>
                    <span className="a2-list-sub">Sự kiện và căn cứ</span>
                  </span>
                </Link>
              </li>
            </ul>
            <div className="a2-card-foot">
              <span>Điều hướng đầy đủ ở chân trang</span>
            </div>
          </section>
        </div>
      </Reveal>

      <Reveal delay={0.14}>
        <section className="a2-panel" aria-labelledby="recent-submissions-heading">
          <div className="a2-panel-head">
            <div>
              <p className="ds-eyebrow">Hoạt động trực tiếp</p>
              <h2 id="recent-submissions-heading">Bài nộp gần đây</h2>
            </div>
            <Link href="/status" className="a2-panel-link">
              Xem tất cả
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>

          {recentSubmissions.length > 0 ? (
            <div className="a2-table-wrap">
              <table className="a2-table">
                <thead>
                  <tr>
                    <th scope="col">Thí sinh</th>
                    <th scope="col">Bài tập</th>
                    <th scope="col">Ngôn ngữ</th>
                    <th scope="col">Kết quả</th>
                    <th scope="col" className="a2-num">Điểm</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSubmissions.map((submission) => (
                    <tr key={submission.id}>
                      <td>
                        <span className="a2-coder">
                          <Link
                            href={`/users/${encodeURIComponent(submission.user.username)}`}
                            className={recentSubmissionRankColors[submission.user.id] ?? ""}
                          >
                            {submission.user.displayName}
                          </Link>
                          <time
                            dateTime={submission.createdAt.toISOString()}
                          >
                            {submission.createdAt.toLocaleString("vi-VN", {
                              timeZone: "Asia/Ho_Chi_Minh",
                            })}
                          </time>
                        </span>
                      </td>
                      <td>
                        <Link
                          href={`/problems/${submission.problem.slug}`}
                          className="a2-problem-link"
                        >
                          {submission.problem.slug}
                        </Link>
                      </td>
                      <td className="a2-lang">
                        {submission.language === "CPP" ? "C++17" : "Python 3"}
                      </td>
                      <td>
                        <VerdictBadge verdict={submission.verdict} />
                      </td>
                      <td className="a2-num">
                        {submission.problem.scoringMode === "VNOI" ||
                        submission.problem.judgeType === "HEURISTIC"
                          ? submission.score
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="ds-empty">
              <Inbox aria-hidden="true" />
              <h3>Chưa có bài nộp nào</h3>
              <p>Hãy bắt đầu với một bài tập để thấy hoạt động tại đây.</p>
              <Link href="/problems" className="ds-btn ds-btn-secondary ds-btn-sm">
                Tìm bài tập
              </Link>
            </div>
          )}
        </section>
      </Reveal>
    </div>
  );
}

async function getActiveCoders() {
  const groups = await prisma.submission.groupBy({
    by: ["userId", "problemId"],
    where: { verdict: "AC", contestId: null },
  });
  if (groups.length === 0) return [];

  const solvedByUser = new Map<string, number>();
  for (const group of groups) {
    solvedByUser.set(group.userId, (solvedByUser.get(group.userId) ?? 0) + 1);
  }
  const top = [...solvedByUser.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const users = await prisma.user.findMany({
    where: { id: { in: top.map(([userId]) => userId) } },
    select: { id: true, username: true, displayName: true },
  });
  const byId = new Map(users.map((item) => [item.id, item]));

  return top.flatMap(([userId, submissions]) => {
    const user = byId.get(userId);
    return user
      ? [{ ...user, userId: user.id, submissions }]
      : [];
  });
}

function getContestStatus(startAt: Date, endAt: Date) {
  const now = Date.now();
  if (now < startAt.getTime()) return `Sắp diễn ra · ${startAt.toLocaleDateString("vi-VN")}`;
  if (now > endAt.getTime()) return "Đã kết thúc";
  return "Đang diễn ra";
}
