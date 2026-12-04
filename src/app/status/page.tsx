import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, ListFilter } from "lucide-react";
import { VerdictBadge } from "@/components/VerdictBadge";
import { SubmissionScopeToggle } from "@/components/SubmissionScopeToggle";
import { EmptyState } from "@/components/EmptyState";
import { getCurrentUser } from "@/lib/auth";
import {
  getPublicSubmissionPage,
  PUBLIC_SUBMISSIONS_PAGE_SIZE,
} from "@/lib/public-submissions";
import { getRankColorClasses } from "@/lib/ranks";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nhật ký chấm bài — A2OJ",
  description: "Lịch sử bài nộp công khai và kết quả chấm trên A2OJ.",
};

export default async function PublicStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; myself?: string }>;
}) {
  const { page: pageParam, myself: myselfParam } = await searchParams;
  const mine = myselfParam === "1";
  const user = await getCurrentUser();
  if (mine && !user) return <LoginRequired />;

  const requestedPage = Number(pageParam ?? "1");
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const { items: submissions, total, totalPages, page: currentPage } =
    await getPublicSubmissionPage(page, mine ? user?.id : undefined);
  const rankColors = await getRankColorClasses(
    submissions.map((submission) => submission.user.id),
  );

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">
            {mine ? `Bài nộp của ${user?.displayName ?? ""}` : "Thời gian thực"}
          </p>
          <h1>{mine ? "Lịch sử nộp bài" : "Nhật ký chấm bài"}</h1>
          <p className="ds-page-subtitle">
            Tổng cộng{" "}
            <span className="ds-mono text-[var(--ds-text-strong)]">
              {total.toLocaleString("vi-VN")}
            </span>{" "}
            bài nộp · {PUBLIC_SUBMISSIONS_PAGE_SIZE} bài/trang · Trang{" "}
            <span className="ds-mono">{currentPage}/{totalPages}</span>
            {!mine && " · Bài nộp được cập nhật tự động"}
          </p>
        </div>
        <div className="ds-page-actions">
          <SubmissionScopeToggle mine={mine} loggedIn={Boolean(user)} />
        </div>
      </header>

      {submissions.length === 0 ? (
        <div className="ds-panel">
          <EmptyState
            type="no-submissions"
            title={mine ? "Bạn chưa nộp bài nào" : "Chưa có bài nộp nào"}
            description={
              mine
                ? "Bắt đầu làm bài để ghi nhận điểm số và lịch sử nộp bài của bạn."
                : "Hệ thống chưa có lượt nộp bài nào gần đây."
            }
            action={{ label: "Chọn bài để luyện tập", href: "/problems" }}
          />
        </div>
      ) : (
        <section className="ds-panel" aria-label="Danh sách bài nộp">
          <div className="ds-panel-header">
            <div className="flex items-center gap-2">
              <ListFilter className="h-4 w-4 text-[var(--ds-accent)]" aria-hidden="true" />
              <h2>Bài nộp gần đây</h2>
            </div>
            <span className="ds-badge ds-badge-sm ds-mono">
              {submissions.length} bài trên trang này
            </span>
          </div>

          <div className="ds-table-wrap" tabIndex={0} role="region" aria-label="Bảng có thể cuộn ngang">
            <table className="ds-table">
              <caption className="sr-only">Nhật ký bài nộp công khai trên A2OJ</caption>
              <thead>
                <tr>
                  <th scope="col">Thời gian</th>
                  <th scope="col">Thí sinh</th>
                  <th scope="col">Bài tập</th>
                  <th scope="col">Ngôn ngữ</th>
                  <th scope="col">Kết quả</th>
                  <th scope="col" className="num">Điểm</th>
                  <th scope="col" className="num">Thời gian chạy</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id}>
                    <td className="ds-mono whitespace-nowrap text-[12px] text-[var(--ds-muted)]">
                      {submission.createdAt.toLocaleDateString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "2-digit",
                        month: "2-digit",
                      })}
                    </td>
                    <td className="whitespace-nowrap">
                      <Link
                        href={`/users/${encodeURIComponent(submission.user.username)}`}
                        className={`font-medium hover:underline ${
                          rankColors[submission.user.id] ?? "text-[var(--ds-text-strong)]"
                        }`}
                      >
                        {submission.user.displayName}
                      </Link>
                    </td>
                    <td>
                      <Link
                        href={`/problems/${submission.problem.slug}`}
                        className="inline-flex items-center gap-1.5 text-[var(--ds-accent)] hover:underline"
                        aria-label={`Xem bài tập ${submission.problem.slug}`}
                      >
                        <span className="ds-badge ds-badge-sm ds-mono font-semibold">
                          {submission.problem.slug}
                        </span>
                      </Link>
                    </td>
                    <td className="whitespace-nowrap">
                      <span className="ds-badge ds-badge-sm ds-mono">
                        {submission.language === "CPP" ? "C++17" : "Python 3"}
                      </span>
                    </td>
                    <td>
                      <VerdictBadge verdict={submission.verdict} />
                    </td>
                    <td className="num font-semibold text-[var(--ds-text-strong)]">
                      {submission.problem.scoringMode === "VNOI" ||
                      submission.problem.judgeType === "HEURISTIC"
                        ? submission.score
                        : "—"}
                    </td>
                    <td className="num text-[12px] text-[var(--ds-muted)]">
                      {submission.timeMs === null ? "—" : `${submission.timeMs} ms`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Phân trang bài nộp"
              className="ds-panel-footer flex flex-wrap items-center justify-center gap-2"
            >
              {currentPage > 1 ? (
                <Link
                  href={statusPageHref(currentPage - 1, mine)}
                  className="ds-btn ds-btn-sm"
                >
                  <ChevronLeft aria-hidden="true" />
                  Trang trước
                </Link>
              ) : (
                <span
                  className="ds-btn ds-btn-sm ds-btn-ghost cursor-not-allowed opacity-40"
                  aria-disabled="true"
                >
                  <ChevronLeft aria-hidden="true" />
                  Trang trước
                </span>
              )}

              <span className="ds-badge ds-badge-accent ds-mono" aria-current="page">
                {currentPage} / {totalPages}
              </span>

              {currentPage < totalPages ? (
                <Link
                  href={statusPageHref(currentPage + 1, mine)}
                  className="ds-btn ds-btn-sm"
                >
                  Trang sau
                  <ChevronRight aria-hidden="true" />
                </Link>
              ) : (
                <span
                  className="ds-btn ds-btn-sm ds-btn-ghost cursor-not-allowed opacity-40"
                  aria-disabled="true"
                >
                  Trang sau
                  <ChevronRight aria-hidden="true" />
                </span>
              )}
            </nav>
          )}
        </section>
      )}
    </div>
  );
}

function statusPageHref(page: number, mine: boolean) {
  const params = new URLSearchParams({ page: String(page) });
  if (mine) params.set("myself", "1");
  return `/status?${params}`;
}

function LoginRequired() {
  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Lịch sử cá nhân</p>
          <h1>Yêu cầu đăng nhập</h1>
        </div>
      </header>
      <div className="ds-panel">
        <EmptyState
          type="login-required"
          title="Đăng nhập để xem lịch sử bài nộp"
          description="Đăng nhập để xem toàn bộ lịch sử các bài nộp và mã nguồn của bạn."
          action={{ label: "Đăng nhập ngay", href: "/login" }}
          secondaryAction={{
            label: "Chưa có tài khoản? Đăng ký tại đây",
            href: "/register",
          }}
        />
      </div>
    </div>
  );
}
