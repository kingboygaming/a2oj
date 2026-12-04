import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, ClipboardList } from "lucide-react";
import { AdminDeleteButton } from "@/components/AdminDeleteButton";
import { VerdictBadge } from "@/components/VerdictBadge";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lịch sử bài nộp | A2OJ",
  description: "Xem và quản lý toàn bộ lượt nộp bài trong A2OJ.",
};

const PAGE_SIZE = 50;

export default async function AdminSubmissionsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();
  const { page: pageParam } = await searchParams;
  const requestedPage = Number(pageParam ?? 1);
  const total = await prisma.submission.count();
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1;
  const submissions = await prisma.submission.findMany({
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      verdict: true,
      score: true,
      language: true,
      createdAt: true,
      user: { select: { username: true, displayName: true } },
      problem: {
        select: { slug: true, title: true, scoringMode: true, judgeType: true },
      },
      contest: { select: { title: true, scoringMode: true } },
    },
  });

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị bài nộp</p>
          <h1>Lịch sử bài nộp</h1>
          <p className="ds-page-subtitle max-w-3xl">
            <span className="ds-mono">{total}</span> lượt nộp, bao gồm cả bài trong contest. Xóa bài
            nộp sẽ cập nhật lại các thống kê liên quan.
          </p>
        </div>
        <Link href="/admin" className="ds-btn ds-btn-ghost">
          <ArrowLeft aria-hidden="true" />
          Quay lại quản trị
        </Link>
      </header>

      {submissions.length === 0 ? (
        <div className="ds-panel">
          <div className="ds-empty">
            <div className="ds-empty-mark" aria-hidden="true">
              <ClipboardList />
            </div>
            <h3>Chưa có bài nộp</h3>
            <p>Chưa có lượt nộp nào được ghi nhận.</p>
          </div>
        </div>
      ) : (
        <section aria-label="Danh sách bài nộp" className="ds-panel">
          <div className="ds-panel-header">
            <h2>Danh sách bài nộp</h2>
            <span className="ds-badge">
              Trang {page} / {totalPages}
            </span>
          </div>
          <div className="ds-table-wrap" tabIndex={0} role="region" aria-label="Bảng có thể cuộn ngang">
            <table className="ds-table">
              <caption className="sr-only">Lượt nộp bài gần đây trong toàn hệ thống</caption>
              <thead>
                <tr>
                  <th scope="col">Thời gian</th>
                  <th scope="col">Người nộp</th>
                  <th scope="col">Bài tập / contest</th>
                  <th scope="col">Ngôn ngữ</th>
                  <th scope="col">Kết quả</th>
                  <th scope="col" className="num">Điểm</th>
                  <th scope="col" style={{ textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id}>
                    <td className="ds-mono whitespace-nowrap text-xs text-[var(--ds-muted)]">
                      {submission.createdAt.toLocaleString("vi-VN")}
                    </td>
                    <td>
                      <Link
                        href={`/users/${encodeURIComponent(submission.user.username)}`}
                        className="font-medium text-[var(--ds-accent)] hover:underline"
                      >
                        {submission.user.displayName}
                      </Link>
                      <p className="text-xs text-[var(--ds-muted)]">@{submission.user.username}</p>
                    </td>
                    <td>
                      <Link
                        href={`/submissions/${submission.id}`}
                        className="font-medium text-[var(--ds-accent)] hover:underline"
                      >
                        {submission.problem.slug} · {submission.problem.title}
                      </Link>
                      {submission.contest && (
                        <p className="text-xs text-[var(--ds-muted)]">
                          Contest: {submission.contest.title}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap">
                      {submission.language === "CPP" ? "C++17" : "Python 3"}
                    </td>
                    <td><VerdictBadge verdict={submission.verdict} /></td>
                    <td className="num">
                      {(submission.contest?.scoringMode ?? submission.problem.scoringMode) === "VNOI" || submission.problem.judgeType === "HEURISTIC" ? submission.score : "—"}
                    </td>
                    <td>
                      <AdminDeleteButton
                        endpoint={`/api/admin/submissions/${submission.id}`}
                        confirmation={`Xóa bài nộp ${submission.problem.slug} của @${submission.user.username}? Thao tác này không thể hoàn tác.`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav
            aria-label="Phân trang bài nộp"
            className="ds-panel-footer flex items-center justify-between gap-3"
          >
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className="ds-btn ds-btn-sm">
                <ChevronLeft aria-hidden="true" />
                Trang trước
              </Link>
            ) : (
              <span />
            )}
            <span className="ds-mono text-[var(--ds-muted)]">
              {page} / {totalPages}
            </span>
            {page < totalPages ? (
              <Link href={pageHref(page + 1)} className="ds-btn ds-btn-sm">
                Trang sau
                <ChevronRight aria-hidden="true" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </section>
      )}
    </div>
  );
}

function pageHref(page: number) {
  return page > 1 ? `/admin/submissions?page=${page}` : "/admin/submissions";
}
