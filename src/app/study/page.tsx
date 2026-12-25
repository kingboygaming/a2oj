import Link from "next/link";
import type { Metadata } from "next";
import { BookOpen, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lộ trình ôn tập - A2OJ",
  description: "Lộ trình và nhiệm vụ ôn tập lập trình.",
};

export default async function StudyPage() {
  const user = await getCurrentUser();
  const canManage = !!user && canManageContests(user.role);
  const tracks = await prisma.studyTrack.findMany({
    where: canManage ? {} : { published: true },
    orderBy: { updatedAt: "desc" },
    include: {
      createdBy: { select: { displayName: true, username: true } },
      _count: { select: { assignments: true } },
    },
  });

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Ôn tập có lộ trình</p>
          <h1>Study Tracks</h1>
          <p className="ds-page-subtitle">Lộ trình ôn tập theo chủ đề và nhiệm vụ theo tuần. Tiến độ được tính từ bài nộp AC hiện có.</p>
        </div>
        <div className="ds-toolbar">
          <span className="ds-badge">{tracks.length} lộ trình</span>
          {canManage && <Link href="/study/manage" className="ds-btn ds-btn-primary"><Plus aria-hidden="true" />Quản lý lộ trình</Link>}
        </div>
      </header>

      {tracks.length === 0 ? (
        <div className="ds-panel ds-empty">
          <span className="ds-empty-mark" aria-hidden="true"><BookOpen /></span>
          <h3>Chưa có lộ trình</h3>
          <p>{canManage ? "Tạo lộ trình đầu tiên để bắt đầu giao nhiệm vụ ôn tập." : "Giáo viên chưa xuất bản lộ trình ôn tập."}</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {tracks.map((track) => (
            <Link key={track.id} href={`/study/${track.slug}`} className="ds-panel" style={{ display: "block", textDecoration: "none" }}>
              <div className="ds-panel-header" style={{ gap: "0.75rem", flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ margin: 0, color: "var(--ds-text-strong)" }}>{track.title}</h2>
                  <p className="ds-page-subtitle" style={{ margin: "0.25rem 0 0" }}>{track.description || "Chưa có mô tả."}</p>
                </div>
                <div className="ds-toolbar">
                  {!track.published && <span className="ds-stamp">Bản nháp</span>}
                  <span className="ds-badge">{track._count.assignments} tuần/nhiệm vụ</span>
                </div>
              </div>
              <div className="ds-toolbar" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
                {track.audience && <span className="ds-stamp">{track.audience}</span>}
                <span className="text-xs text-[var(--ds-muted)]">Tạo bởi @{track.createdBy.username}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
