import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award } from "lucide-react";
import { AchievementAdminForm } from "@/components/AchievementAdminForm";
import { AdminDeleteButton } from "@/components/AdminDeleteButton";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản lý thành tựu | A2OJ",
  description: "Tạo huy hiệu, điều kiện mở khóa và màu tên cho thành tựu A2OJ.",
};

const rarityNames: Record<string, string> = { COMMON: "Common", UNCOMMON: "Uncommon", RARE: "Rare", EPIC: "Epic", LEGENDARY: "Legendary", SECRET: "Secret" };
const triggerNames: Record<string, string> = { SOLVED_PROBLEMS: "Giải bài", CONTESTS: "Tham gia contest", CONTEST_PODIUMS: "Top 3 contest", CONTEST_WINS: "Vô địch contest", RANK_POINTS: "Điểm rank", PROBLEM_AC: "AC bài cụ thể", HEURISTIC_SCORE: "Điểm heuristic (%)", WRONG_ANSWERS: "Số lượt WA", CE_STREAK: "CE liên tiếp" };

export default async function AdminAchievementsPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();
  const achievements = await prisma.achievement.findMany({ orderBy: [{ rarity: "asc" }, { createdAt: "desc" }] });

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị cộng đồng</p>
          <h1>Thành tựu</h1>
          <p className="ds-page-subtitle">
            Thành tựu Secret được giấu cho tới khi người dùng vô tình thỏa điều kiện.
          </p>
        </div>
        <Link href="/admin" className="ds-btn ds-btn-ghost">
          <ArrowLeft aria-hidden="true" />
          Quay lại quản trị
        </Link>
      </header>

      <AchievementAdminForm />

      <section aria-label="Thành tựu đã tạo" className="ds-panel">
        <div className="ds-panel-header">
          <h2>Thành tựu đã tạo</h2>
          <span className="ds-badge">{achievements.length} huy hiệu</span>
        </div>
        {achievements.length === 0 ? (
          <div className="ds-empty">
            <div className="ds-empty-mark" aria-hidden="true">
              <Award />
            </div>
            <h3>Chưa có thành tựu</h3>
            <p>Chưa có thành tựu tùy chỉnh.</p>
          </div>
        ) : (
          <div className="ds-list">
            {achievements.map((achievement) => (
              <article key={achievement.id} className="ds-row">
                <div className="min-w-0">
                  <p className="ds-row-title">
                    <span className="ds-mono mr-1.5 text-[var(--ds-accent)]" aria-hidden="true">
                      {achievement.icon}
                    </span>
                    {achievement.title}
                    <span className="ds-badge ml-2 ds-badge-sm">
                      {rarityNames[achievement.rarity] ?? achievement.rarity}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-[var(--ds-muted)]">{achievement.description}</p>
                  <p className="ds-row-meta mt-1">
                    {triggerNames[achievement.triggerType] ?? achievement.triggerType} · mốc{" "}
                    {achievement.threshold}
                    {achievement.problemSlug ? ` · ${achievement.problemSlug}` : ""}
                    {achievement.secret ? " · Ẩn đến khi mở khóa" : ""}
                    {achievement.nameColorEnabled ? ` · Màu ${achievement.nameColor}` : ""}
                  </p>
                </div>
                <AdminDeleteButton
                  endpoint={`/api/admin/achievements/${achievement.id}`}
                  confirmation={`Xóa thành tựu “${achievement.title}”?`}
                />
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
