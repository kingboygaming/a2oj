import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Download, Pencil } from "lucide-react";
import { AdminDeleteButton } from "@/components/AdminDeleteButton";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản lý contest | A2OJ",
  description: "Quản lý kỳ thi, bài nộp và xuất dữ liệu Themis trong A2OJ.",
};

export default async function AdminContestsPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();

  const contests = await prisma.contest.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { displayName: true, username: true } },
      _count: {
        select: {
          problems: true,
          registrations: true,
          submissions: true,
        },
      },
    },
  });

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị nội dung</p>
          <h1>Quản lý contest</h1>
          <p className="ds-page-subtitle max-w-3xl">
            Xóa contest sẽ xóa lượt đăng ký, bài nộp trong kỳ thi và các bài chỉ thuộc contest đó.
          </p>
        </div>
        <Link href="/admin" className="ds-btn ds-btn-ghost">
          <ArrowLeft aria-hidden="true" />
          Quay lại quản trị
        </Link>
      </header>

      {contests.length === 0 ? (
        <div className="ds-panel">
          <div className="ds-empty">
            <div className="ds-empty-mark" aria-hidden="true">
              <CalendarDays />
            </div>
            <h3>Chưa có contest</h3>
            <p>Chưa có kỳ thi nào được tạo trên hệ thống.</p>
          </div>
        </div>
      ) : (
        <section aria-label="Danh sách contest" className="ds-panel">
          <div className="ds-panel-header">
            <h2>Danh sách contest</h2>
            <span className="ds-badge">{contests.length} kỳ thi</span>
          </div>
          <div className="ds-table-wrap" tabIndex={0} role="region" aria-label="Bảng có thể cuộn ngang">
            <table className="ds-table">
              <caption className="sr-only">Các kỳ thi A2OJ và thao tác quản lý</caption>
              <thead>
                <tr>
                  <th scope="col">Contest</th>
                  <th scope="col">Người tạo</th>
                  <th scope="col">Bài / thí sinh / nộp</th>
                  <th scope="col">Thời gian</th>
                  <th scope="col" style={{ textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {contests.map((contest) => (
                  <tr key={contest.id}>
                    <td>
                      <Link
                        href={`/contests/${contest.slug}`}
                        className="font-medium text-[var(--ds-accent)] hover:underline"
                      >
                        {contest.title}
                      </Link>
                      <p className="ds-mono mt-0.5 text-xs text-[var(--ds-muted)]">{contest.slug}</p>
                    </td>
                    <td>
                      {contest.author.displayName}
                      <p className="text-xs text-[var(--ds-muted)]">@{contest.author.username}</p>
                    </td>
                    <td className="text-[var(--ds-muted)]">
                      {contest._count.problems} bài · {contest._count.registrations} thí sinh ·{" "}
                      {contest._count.submissions} bài nộp
                    </td>
                    <td className="ds-mono whitespace-nowrap text-xs text-[var(--ds-muted)]">
                      {contest.startAt.toLocaleDateString("vi-VN")} –{" "}
                      {contest.endAt.toLocaleDateString("vi-VN")}
                    </td>
                    <td>
                      <div className="ds-toolbar justify-end">
                        <Link
                          href={`/contests/${contest.slug}/edit`}
                          className="ds-btn ds-btn-sm"
                          title="Chỉnh sửa thời gian, số bài và cấu hình contest"
                        >
                          <Pencil aria-hidden="true" />
                          Sửa
                        </Link>
                        <a
                          href={`/api/admin/contests/${contest.id}/export-themis`}
                          download
                          className="ds-btn ds-btn-sm ds-btn-success"
                          title="Tải toàn bộ bài nộp chuẩn Themis (chỉ bài > 0 điểm)"
                        >
                          <Download aria-hidden="true" />
                          Themis (.zip)
                        </a>
                        <AdminDeleteButton
                          endpoint={`/api/admin/contests/${contest.id}`}
                          confirmation={`Xóa contest "${contest.title}"? Thao tác này sẽ xóa ${contest._count.registrations} lượt đăng ký, ${contest._count.submissions} bài nộp trong contest và các bài chỉ dùng ở contest này. Không thể hoàn tác.`}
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
