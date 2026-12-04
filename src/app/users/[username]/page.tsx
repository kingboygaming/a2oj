import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getUserRankSummary } from "@/lib/ranks";
import { getUserPersonalStatistics } from "@/lib/user-stats";
import { RankSummary } from "@/components/RankSummary";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { ProfileOverviewStats } from "@/components/ProfileOverviewStats";
import { SkillDistribution } from "@/components/SkillDistribution";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hồ sơ thành viên | A2OJ",
  description: "Thông tin, thống kê giải bài và tiến trình xếp hạng của một thành viên A2OJ.",
};

const ROLE_LABELS = {
  STUDENT: "Học sinh",
  TEACHER: "Giáo viên",
  ADMIN: "Quản trị viên",
} as const;

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      displayName: true,
      role: true,
      bio: true,
      school: true,
      createdAt: true,
      avatarMimeType: true,
      featuredGachaCard: {
        select: { id: true, name: true, rarity: true, description: true, attack: true, defense: true, element: true },
      },
    },
  });
  if (!user) notFound();

  const [rankSummary, stats] = await Promise.all([
    getUserRankSummary(user.id),
    getUserPersonalStatistics(user.id),
  ]);
  const nameColor = rankSummary.nameColor;
  const joined = user.createdAt.toLocaleDateString("vi-VN");

  return (
    <div className="ds-page ds-dossier-page">
      <header className="ds-chapter ds-dossier-head">
        <div className="ds-dossier-intro">
          <p className="ds-chapter-mark">
            <strong>Chương 06</strong>
            <span aria-hidden="true">/</span>
            <span>Hồ sơ thí sinh</span>
          </p>

          <div className="ds-dossier-identity">
            {user.avatarMimeType ? (
              <Image
                src={`/api/users/${encodeURIComponent(user.username)}/avatar`}
                alt={`Ảnh đại diện của ${user.displayName}`}
                width={120}
                height={120}
                unoptimized
                className="ds-dossier-portrait"
              />
            ) : (
              <span className="ds-dossier-portrait ds-dossier-monogram" aria-hidden="true">
                {user.displayName.trim().charAt(0).toUpperCase() || "?"}
              </span>
            )}

            <div className="min-w-0">
              <h1 className={`ds-dossier-name ${nameColor ?? ""}`}>
                {user.displayName}
              </h1>
              <p className="ds-dossier-handle">@{user.username}</p>
              <p className="ds-dossier-deck">
                {user.school
                  ? `Học tại ${user.school}`
                  : "Một hồ sơ công khai trong sổ đăng bộ A2OJ."}
              </p>
            </div>
          </div>
        </div>

        <div className="ds-chapter-aside">
          <span className="ds-stamp ds-stamp-accent">{ROLE_LABELS[user.role]}</span>
          <span className="ds-chapter-position">Gia nhập {joined}</span>
          <Link href="/problems" className="ds-btn ds-btn-sm">
            <ArrowLeft aria-hidden="true" />
            Danh sách bài tập
          </Link>
        </div>
      </header>

      <section className="ds-dossier-register" aria-labelledby="dossier-register-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Biên mục</p>
            <h2 id="dossier-register-heading">Thông tin hồ sơ</h2>
          </div>
          <span className="ds-section-index">Hồ sơ công khai</span>
        </div>

        <div className="ds-register-body">
          <div className="ds-register-main">
            <dl className="ds-register-facts">
              <div>
                <dt>Vai trò</dt>
                <dd>{ROLE_LABELS[user.role]}</dd>
              </div>
              <div>
                <dt>Gia nhập</dt>
                <dd>{joined}</dd>
              </div>
              <div>
                <dt>Trường học</dt>
                <dd>{user.school || "Chưa cập nhật"}</dd>
              </div>
              <div>
                <dt>Thẻ đại diện</dt>
                <dd>{user.featuredGachaCard?.name || "Chưa chọn"}</dd>
              </div>
            </dl>

            <div className="ds-register-bio">
              <h3>Giới thiệu</h3>
              {user.bio ? (
                <p className="ds-register-bio-text">{user.bio}</p>
              ) : (
                <p className="ds-register-bio-text ds-register-bio-empty">
                  Thí sinh chưa thêm lời giới thiệu.
                </p>
              )}
            </div>
          </div>

          <aside className="ds-register-card" aria-label="Thẻ đại diện của thí sinh">
            {user.featuredGachaCard ? (
              <figure className="ds-featured">
                <Image
                  src={`/api/gacha/cards/${user.featuredGachaCard.id}/image`}
                  alt={user.featuredGachaCard.name}
                  width={150}
                  height={200}
                  unoptimized
                  className="ds-featured-art"
                />
                <figcaption className="ds-featured-caption">
                  <p className="ds-eyebrow">Thẻ đại diện</p>
                  <p className="ds-featured-name">{user.featuredGachaCard.name}</p>
                  <p className="ds-featured-rarity">
                    <span className="ds-stamp ds-stamp-accent">
                      {user.featuredGachaCard.rarity}
                    </span>
                  </p>
                  <dl className="ds-featured-stats">
                    <div>
                      <dt>ATK</dt>
                      <dd>{user.featuredGachaCard.attack}</dd>
                    </div>
                    <div>
                      <dt>DEF</dt>
                      <dd>{user.featuredGachaCard.defense}</dd>
                    </div>
                    <div>
                      <dt>Hệ</dt>
                      <dd>{user.featuredGachaCard.element}</dd>
                    </div>
                  </dl>
                  {user.featuredGachaCard.description && (
                    <p className="ds-featured-description">
                      {user.featuredGachaCard.description}
                    </p>
                  )}
                </figcaption>
              </figure>
            ) : (
              <div className="ds-register-card-empty">
                <Sparkles aria-hidden="true" />
                <p>Chưa chọn thẻ đại diện.</p>
                <span>Thẻ trưng bày sẽ xuất hiện tại đây.</span>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section aria-labelledby="dossier-figures-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Số liệu</p>
            <h2 id="dossier-figures-heading">Tổng quan hoạt động</h2>
          </div>
          <span className="ds-section-index">Tính đến hôm nay</span>
        </div>
        <ProfileOverviewStats
          totalSolved={stats.totalSolved}
          totalSubmissions={stats.totalSubmissions}
          currentStreak={stats.currentStreak}
          activityPoints={stats.activityPoints}
          a2Coins={stats.a2Coins}
        />
      </section>

      <div className="ds-record">
        <div className="ds-record-main">
          <ActivityHeatmap
            data={stats.dailyActivity}
            totalSubmissionsInYear={stats.totalSubmissionsInYear}
            currentStreak={stats.currentStreak}
            longestStreak={stats.longestStreak}
          />

          <SkillDistribution
            categories={stats.skillCategories}
            totalSolved={stats.totalSolved}
          />
        </div>

        <aside className="ds-record-rail" aria-label="Xếp hạng và thành tựu">
          <RankSummary summary={rankSummary} />
        </aside>
      </div>
    </div>
  );
}
