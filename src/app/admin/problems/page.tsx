import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FilePlus2, FileText, Folder, Pencil, Target, Trash2 } from "lucide-react";
import { AdminDeleteButton } from "@/components/AdminDeleteButton";
import {
  BulkProblemScoringModeQuickEdit,
  ProblemScoringModeQuickEdit,
} from "@/components/ProblemScoringModeQuickEdit";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản lý bài tập | A2OJ",
  description: "Xem, duyệt và chỉnh sửa các đề bài trong A2OJ.",
};

export default async function AdminProblemsPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();

  const problems = await prisma.problem.findMany({
    where: { contestOnly: false },
    orderBy: [{ published: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      difficulty: true,
      published: true,
      scoringMode: true,
      createdAt: true,
      judgeType: true,
      ioMode: true,
      inputFile: true,
      outputFile: true,
      author: { select: { displayName: true, username: true } },
      _count: { select: { testCases: true, submissions: true, contestLinks: true } },
    },
  });

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị nội dung</p>
          <h1>Quản lý bài tập</h1>
          <p className="ds-page-subtitle">
            Xem và chỉnh sửa các đề đã đóng góp, kể cả đề đang chờ duyệt.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/problems/new" className="ds-btn ds-btn-primary ds-btn-sm">
            <FilePlus2 aria-hidden="true" />
            Tạo / Import bài mới
          </Link>
          <Link href="/admin" className="ds-btn ds-btn-ghost">
            <ArrowLeft aria-hidden="true" />
            Quay lại quản trị
          </Link>
        </div>
      </header>

      <BulkProblemScoringModeQuickEdit />

      {problems.length === 0 ? (
        <div className="ds-panel">
          <div className="ds-empty">
            <div className="ds-empty-mark" aria-hidden="true">
              <FileText />
            </div>
            <h3>Chưa có bài tập</h3>
            <p>Chưa có đề bài nào được đóng góp.</p>
          </div>
        </div>
      ) : (
        <section aria-label="Danh sách bài tập" className="ds-panel">
          <div className="ds-panel-header">
            <h2>Danh sách bài tập</h2>
            <span className="ds-badge">{problems.length} đề</span>
          </div>
          <div className="ds-table-wrap" tabIndex={0} role="region" aria-label="Bảng có thể cuộn ngang">
            <table className="ds-table">
              <caption className="sr-only">Các đề bài A2OJ và trạng thái xuất bản</caption>
              <thead>
                <tr>
                  <th scope="col">Bài tập</th>
                  <th scope="col">Tác giả</th>
                  <th scope="col">Kiểu chấm</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Test / nộp</th>
                  <th scope="col" style={{ textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {problems.map((problem) => (
                  <tr key={problem.id}>
                    <td>
                      <Link
                        href={`/problems/${problem.slug}`}
                        className="font-medium text-[var(--ds-accent)] hover:underline"
                      >
                        {problem.title}
                      </Link>
                      <p className="ds-mono mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--ds-muted)]">
                        <span>{problem.slug}</span>
                        {problem.ioMode === "FILE" && (
                          <span className="ds-badge ds-badge-sm ds-badge-warning">
                            <Folder aria-hidden="true" className="h-3 w-3" />
                            {problem.inputFile || `${problem.slug.toUpperCase()}.INP`} /{" "}
                            {problem.outputFile || `${problem.slug.toUpperCase()}.OUT`}
                          </span>
                        )}
                        {problem.judgeType === "HEURISTIC" && (
                          <span className="ds-badge ds-badge-sm ds-badge-info">
                            <Target aria-hidden="true" className="h-3 w-3" />
                            Heuristic
                          </span>
                        )}
                      </p>
                    </td>
                    <td>
                      <span>{problem.author.displayName}</span>
                      <span className="ml-1 text-xs text-[var(--ds-muted)]">
                        @{problem.author.username}
                      </span>
                    </td>
                    <td>
                      <ProblemScoringModeQuickEdit
                        problemId={problem.id}
                        scoringMode={problem.scoringMode}
                      />
                    </td>
                    <td>
                      <span
                        className={`ds-badge ${problem.published ? "ds-badge-success" : "ds-badge-warning"}`}
                      >
                        <span className="ds-badge-dot" aria-hidden="true" />
                        {problem.published ? "Đã xuất bản" : "Chờ duyệt"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap text-[var(--ds-muted)]">
                      {problem._count.testCases} test · {problem._count.submissions} bài nộp
                    </td>
                    <td>
                      <div className="ds-toolbar justify-end">
                        <Link
                          href={`/admin/problems/${problem.id}/edit`}
                          className="ds-btn ds-btn-sm"
                        >
                          <Pencil aria-hidden="true" />
                          Chỉnh sửa
                        </Link>
                        <AdminDeleteButton
                          endpoint={`/api/admin/problems/${problem.id}`}
                          confirmation={`Xóa bài tập "${problem.title}"? Thao tác này sẽ xóa ${problem._count.testCases} test case, ${problem._count.submissions} bài nộp${problem._count.contestLinks > 0 ? `, gỡ khỏi ${problem._count.contestLinks} contest` : ""}. Không thể hoàn tác.`}
                          className="ds-btn ds-btn-sm ds-btn-danger"
                          icon={<Trash2 aria-hidden="true" />}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
