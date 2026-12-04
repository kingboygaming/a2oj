import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { ContestForm } from "@/components/ContestForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tạo kỳ thi mới · A2OJ",
  description: "Thiết lập kỳ thi, danh sách bài và cấu hình chấm điểm.",
};

export default async function NewContestPage() {
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) {
    return (
      <section className="ds-panel ds-empty">
        <span className="ds-empty-mark" aria-hidden="true"><LockKeyhole /></span>
        <h3>Cần quyền giáo viên</h3>
        <p>
          Chỉ giáo viên được tạo contest.{" "}
          <Link href="/login" className="text-[var(--ds-accent)] hover:underline">
            Đăng nhập
          </Link>
        </p>
      </section>
    );
  }

  const [problems, specialCards] = await Promise.all([prisma.problem.findMany({
    where: { published: true, contestOnly: false },
    orderBy: { title: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      difficulty: true,
      judgeType: true,
      ioMode: true,
      inputFile: true,
      outputFile: true,
    },
  }), prisma.gachaCard.findMany({
    where: { specialOnly: true, category: "DISPLAY" },
    orderBy: { name: "asc" },
    select: { id: true, name: true, rarity: true },
  })]);

  return (
    <div className="ds-page max-w-3xl">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Contest · Quản lý</p>
          <h1 className="flex items-center gap-2">
            <Plus className="size-5 text-[var(--ds-accent)]" aria-hidden="true" />
            Tạo kỳ thi mới
          </h1>
          <p className="ds-page-subtitle">
            Thiết lập thời gian, bài tập, cấu hình số test chấm và thêm các bài thi độc lập.
          </p>
        </div>
      </header>

      <ContestForm availableProblems={problems} specialCards={specialCards} />
    </div>
  );
}
