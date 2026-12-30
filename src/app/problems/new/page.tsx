import type { Metadata } from "next";
import { ContributeForm } from "@/components/ContributeForm";
import { canPublish, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Clock3, FilePlus2, LockKeyhole, Pencil } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đóng góp bài tập · A2OJ",
  description: "Soạn đề bài mới và quản lý các bài đóng góp đang chờ duyệt.",
};

export default async function NewProblemPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <section className="ds-panel ds-empty">
        <span className="ds-empty-mark" aria-hidden="true"><LockKeyhole /></span>
        <h3>Cần đăng nhập</h3>
        <p>
          Cần{" "}
          <Link href="/login" className="text-[var(--ds-accent)] hover:underline">
            đăng nhập
          </Link>{" "}
          để đóng góp đề.
        </p>
      </section>
    );
  }

  const [pendingProblems, specialCards] = await Promise.all([prisma.problem.findMany({
    where: {
      authorId: user.id,
      published: false,
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      difficulty: true,
      createdAt: true,
      _count: { select: { testCases: true } },
    },
  }), prisma.gachaCard.findMany({
    where: { specialOnly: true, category: "DISPLAY" },
    orderBy: { name: "asc" },
    select: { id: true, name: true, rarity: true },
  })]);

  return (
    <div className="ds-page max-w-5xl">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Kho đề · Đóng góp</p>
          <h1 className="flex items-center gap-2">
            <FilePlus2 className="size-5 text-[var(--ds-accent)]" aria-hidden="true" />
            Tạo / đóng góp bài tập
          </h1>
          <p className="ds-page-subtitle">
            Import nhanh từ 1 file hoặc hàng loạt (Markdown, JSON, ZIP A2OJ/Polygon/Themis) hoặc soạn thủ công. Giáo viên/Admin đăng luôn; học sinh chờ duyệt.
          </p>
        </div>
      </header>

      {pendingProblems.length > 0 && (
        <section className="ds-panel">
          <div className="ds-panel-header">
            <h2 className="flex items-center gap-2">
              <Clock3 className="size-4 text-[var(--ds-warning)]" aria-hidden="true" />
              Bài đóng góp đang chờ duyệt của bạn ({pendingProblems.length})
            </h2>
            <span className="ds-badge ds-badge-warning">
              Có thể chỉnh sửa trước khi duyệt
            </span>
          </div>
          <div className="ds-list">
            {pendingProblems.map((p) => (
              <div key={p.id} className="ds-row">
                <div className="min-w-0">
                  <Link
                    href={`/problems/${p.slug}`}
                    className="ds-row-title hover:text-[var(--ds-accent)] hover:underline"
                  >
                    {p.title}
                  </Link>
                  <p className="ds-mono ds-row-meta">
                    {p.slug} · {p._count.testCases} test · {new Date(p.createdAt).toLocaleDateString("vi-VN")}
                  </p>
                </div>
                <Link href={`/problems/${p.slug}/edit`} className="ds-btn ds-btn-sm">
                  <Pencil aria-hidden="true" />
                  Chỉnh sửa
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      <ContributeForm specialCards={specialCards} canBatchImport={canPublish(user.role)} />
    </div>
  );
}
