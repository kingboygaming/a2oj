import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { StudyManager } from "@/components/StudyManager";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Quản lý lộ trình ôn tập - A2OJ" };

export default async function StudyManagePage() {
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) notFound();

  const [tracks, problems, contests] = await Promise.all([
    prisma.studyTrack.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        assignments: {
          orderBy: [{ weekNumber: "asc" }, { startsAt: "asc" }, { createdAt: "asc" }],
          include: {
            contest: { select: { id: true, title: true } },
            problems: { orderBy: [{ order: "asc" }, { createdAt: "asc" }], include: { problem: { select: { id: true, slug: true, title: true } } } },
          },
        },
      },
    }),
    prisma.problem.findMany({ orderBy: { title: "asc" }, select: { id: true, slug: true, title: true, difficulty: true } }),
    prisma.contest.findMany({ orderBy: { startAt: "desc" }, select: { id: true, slug: true, title: true } }),
  ]);

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Giáo viên / Admin</p>
          <h1>Quản lý lộ trình ôn tập</h1>
          <p className="ds-page-subtitle">Tạo lộ trình, nhiệm vụ tuần, gắn bài tập/contest hiện có. Dữ liệu lưu trên DB local/test khi bạn kiểm thử.</p>
        </div>
        <Link href="/study" className="ds-btn ds-btn-ghost"><ArrowLeft aria-hidden="true" />Xem trang học sinh</Link>
      </header>
      <StudyManager initialTracks={tracks} problems={problems} contests={contests} />
    </div>
  );
}
