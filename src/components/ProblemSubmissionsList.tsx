import Link from "next/link";
import { ArrowLeft, ArrowRight, Inbox } from "lucide-react";
import { VerdictBadge } from "@/components/VerdictBadge";
import type { getProblemSubmissionPage } from "@/lib/problem-submissions";

type SubmissionPage = Awaited<ReturnType<typeof getProblemSubmissionPage>>;

export function ProblemSubmissionsList({
  submissions,
  problemSlug,
  currentPage,
  totalPages,
  contestSlug,
  showPagination = true,
  showScores = true,
  rankColors = {},
}: {
  submissions: SubmissionPage["items"];
  problemSlug: string;
  currentPage: number;
  totalPages: number;
  contestSlug?: string;
  showPagination?: boolean;
  showScores?: boolean;
  rankColors?: Record<string, string>;
}) {
  if (submissions.length === 0) {
    return (
      <div className="ds-empty">
        <span className="ds-empty-mark">
          <Inbox aria-hidden="true" />
        </span>
        <p>Bài tập này chưa có bài nộp nào.</p>
      </div>
    );
  }

  return (
    <>
      <div
        className="ds-ledger-wrap"
        tabIndex={0}
        role="region"
        aria-label="Bảng bài nộp của bài tập"
      >
        <table className="ds-ledger ds-ledger-submissions">
          <thead>
            <tr>
              <th scope="col">Thời gian</th>
              <th scope="col">Thí sinh</th>
              <th scope="col">Ngôn ngữ</th>
              <th scope="col">Kết quả</th>
              {showScores && <th scope="col" className="num">Điểm</th>}
              <th scope="col" className="num">Chạy</th>
              <th scope="col" className="num">Chi tiết</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((submission) => (
              <tr key={submission.id}>
                <td className="ds-mono whitespace-nowrap text-xs text-[var(--ds-muted)]">
                  {submission.createdAt.toLocaleString("vi-VN")}
                </td>
                <td className="whitespace-nowrap">
                  <span className={rankColors[submission.user.id] ?? "text-[var(--ds-text)]"}>
                    {submission.user.displayName}
                  </span>
                </td>
                <td className="whitespace-nowrap text-[var(--ds-muted)]">
                  {submission.language === "CPP" ? "C++17" : "Python 3"}
                </td>
                <td>
                  <VerdictBadge verdict={submission.verdict} />
                </td>
                {showScores && (
                  <td className="num">
                    {submission.score}
                  </td>
                )}
                <td className="num text-[var(--ds-muted)]">
                  {submission.timeMs === null ? "—" : `${submission.timeMs} ms`}
                </td>
                <td className="num">
                  <Link
                    href={`/submissions/${submission.id}`}
                    className="text-[var(--ds-accent)] hover:underline"
                  >
                    Xem
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showPagination && totalPages > 1 && (
        <nav
          aria-label="Phân trang bài nộp của bài tập"
          className="ds-toolbar mt-4 justify-between"
        >
          {currentPage > 1 ? (
            <Link
              href={`/problems/${problemSlug}/submissions?page=${currentPage - 1}${contestSlug ? `&contest=${contestSlug}` : ""}`}
              className="ds-btn ds-btn-secondary ds-btn-sm"
            >
              <ArrowLeft aria-hidden="true" />
              Trang trước
            </Link>
          ) : (
            <span />
          )}
          <span className="ds-mono text-xs text-[var(--ds-muted)]">
            Trang {currentPage} / {totalPages}
          </span>
          {currentPage < totalPages ? (
            <Link
              href={`/problems/${problemSlug}/submissions?page=${currentPage + 1}${contestSlug ? `&contest=${contestSlug}` : ""}`}
              className="ds-btn ds-btn-secondary ds-btn-sm"
            >
              Trang sau
              <ArrowRight aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
