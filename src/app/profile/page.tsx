import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpen,
  Clock3,
  FileText,
  GraduationCap,
  Pencil,
  Plus,
  Settings2,
  Sparkles,
  UserRound,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { VerdictBadge } from "@/components/VerdictBadge";
import { DifficultyBadge } from "@/components/Badge";
import Image from "next/image";
import { getUserRankSummary } from "@/lib/ranks";
import { RankSummary } from "@/components/RankSummary";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hồ sơ của tôi · A2OJ",
  description: "Thống kê giải bài, thẻ trưng bày và bài đóng góp của bạn.",
};

const ROLE_LABELS: Record<string, string> = {
  STUDENT: "Học sinh",
  TEACHER: "Giáo viên",
  ADMIN: "Quản trị viên",
};

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [profile, submissionCount, solvedProblems, contestAcSubmissions, recentSubmissions, myContributedProblems] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: {
        bio: true,
        school: true,
        avatarMimeType: true,
        featuredGachaCard: {
          select: { id: true, name: true, rarity: true, description: true },
        },
      },
    }),
    prisma.submission.count({ where: { userId: user.id, contestId: null } }),
    prisma.problem.findMany({
      where: {
        contestOnly: false,
        submissions: { some: { userId: user.id, verdict: "AC", contestId: null } },
      },
      orderBy: { title: "asc" },
      select: { id: true, slug: true, title: true, difficulty: true },
    }),
    prisma.submission.findMany({
      where: { userId: user.id, verdict: "AC", contestId: { not: null } },
      select: { contestId: true, problemId: true },
    }),
    prisma.submission.findMany({
      where: { userId: user.id, contestId: null },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        verdict: true,
        score: true,
        timeMs: true,
        createdAt: true,
        problem: { select: { slug: true, title: true } },
      },
    }),
    prisma.problem.findMany({
      where: { authorId: user.id, contestOnly: false },
      orderBy: { createdAt: "desc" },
      select: { id: true, slug: true, title: true, difficulty: true, published: true },
    }),
  ]);
  const contestSolvedCount = new Set(
    contestAcSubmissions.map((submission) => `${submission.contestId}:${submission.problemId}`),
  ).size;
  const rankSummary = await getUserRankSummary(user.id);
  const nameColor = rankSummary.nameColor;

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div className="flex min-w-0 items-center gap-4">
          {profile.avatarMimeType ? (
            <Image
              src={`/api/users/${encodeURIComponent(user.username)}/avatar`}
              alt={`Ảnh đại diện của ${user.displayName}`}
              width={56}
              height={56}
              unoptimized
              className="size-14 shrink-0 rounded-full border border-[color:var(--ds-border)] bg-[var(--ds-surface-2)] object-cover"
            />
          ) : (
            <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--ds-surface-2)] text-xl font-semibold text-[var(--ds-accent)] ring-1 ring-inset ring-[color:var(--ds-border)]">
              {user.displayName.trim().charAt(0).toUpperCase() || "?"}
            </span>
          )}
          <div className="min-w-0">
            <p className="ds-eyebrow">Hồ sơ</p>
            <h1 className={`truncate ${nameColor ?? "text-[var(--ds-text-strong)]"}`}>
              {user.displayName}
            </h1>
            <p className="ds-page-subtitle">
              @{user.username} · <span className="ds-badge ds-badge-sm">{ROLE_LABELS[user.role] ?? user.role}</span>
            </p>
          </div>
        </div>
        <div className="ds-page-actions">
          <Link href="/settings/profile" className="ds-btn ds-btn-sm">
            <Settings2 aria-hidden="true" />
            Cài đặt trang cá nhân
          </Link>
          <Link
            href={`/users/${encodeURIComponent(user.username)}`}
            className="ds-btn ds-btn-sm"
          >
            <UserRound aria-hidden="true" />
            Hồ sơ công khai
          </Link>
        </div>
      </header>

      <div className="ds-stat-grid">
        <div className="ds-stat">
          <span className="ds-stat-label">Bài thường đã AC</span>
          <span className="ds-stat-value">{solvedProblems.length}</span>
        </div>
        <div className="ds-stat">
          <span className="ds-stat-label">Bài contest đã AC</span>
          <span className="ds-stat-value">{contestSolvedCount}</span>
        </div>
        <div className="ds-stat">
          <span className="ds-stat-label">Lần nộp</span>
          <span className="ds-stat-value">{submissionCount}</span>
        </div>
        <div className="ds-stat">
          <span className="ds-stat-label">Bài đóng góp</span>
          <span className="ds-stat-value">{myContributedProblems.length}</span>
        </div>
      </div>

      {(profile.school || profile.bio) && (
        <section className="ds-panel">
          <div className="ds-panel-header">
            <h2 className="flex items-center gap-2">
              <UserRound className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
              Giới thiệu
            </h2>
          </div>
          <div className="ds-panel-body ds-stack text-[var(--ds-small)]">
            {profile.school && (
              <p className="inline-flex items-center gap-2">
                <GraduationCap className="size-4 text-[var(--ds-muted)]" aria-hidden="true" />
                <span><span className="font-semibold">Trường học:</span> {profile.school}</span>
              </p>
            )}
            {profile.bio && <p className="whitespace-pre-wrap text-[var(--ds-muted)]">{profile.bio}</p>}
          </div>
        </section>
      )}

      <section className="ds-panel">
        <div className="ds-panel-header">
          <h2 className="flex items-center gap-2">
            <Sparkles className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Thẻ trưng bày
          </h2>
          <Link href="/gacha" className="ds-btn ds-btn-sm">
            Quản lý bộ sưu tập
          </Link>
        </div>
        <div className="ds-panel-body">
          <p className="ds-page-subtitle">Thẻ này hiển thị trên hồ sơ công khai của bạn.</p>
          {profile.featuredGachaCard ? (
            <div className="mt-4 flex items-center gap-4">
              <Image
                src={`/api/gacha/cards/${profile.featuredGachaCard.id}/image`}
                alt={profile.featuredGachaCard.name}
                width={112}
                height={144}
                unoptimized
                className="h-36 w-28 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border)] object-cover"
              />
              <div className="min-w-0">
                <p className="font-semibold text-[var(--ds-text-strong)]">{profile.featuredGachaCard.name}</p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--ds-accent)]">
                  {profile.featuredGachaCard.rarity}
                </p>
                {profile.featuredGachaCard.description && (
                  <p className="mt-2 text-[var(--ds-small)] text-[var(--ds-muted)]">
                    {profile.featuredGachaCard.description}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-[var(--ds-small)] text-[var(--ds-muted)]">
              Chưa chọn thẻ nào. Hãy vào gacha, mở bộ sưu tập và chọn “Trưng bày trên hồ sơ”.
            </p>
          )}
        </div>
      </section>

      <RankSummary summary={rankSummary} showColorPreference />

      {myContributedProblems.length > 0 && (
        <section className="ds-panel">
          <div className="ds-panel-header">
            <h2 className="flex items-center gap-2">
              <FileText className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
              Bài tập đã đóng góp
            </h2>
            <Link href="/problems/new" className="ds-btn ds-btn-sm">
              <Plus aria-hidden="true" />
              Đóng góp đề mới
            </Link>
          </div>
          <div className="ds-list">
            {myContributedProblems.map((problem) => (
              <div key={problem.id} className="ds-row">
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="ds-mono ds-row-meta">{problem.slug}</span>
                  <Link
                    href={`/problems/${problem.slug}`}
                    className="ds-row-title hover:text-[var(--ds-accent)] hover:underline"
                  >
                    {problem.title}
                  </Link>
                  <DifficultyBadge difficulty={problem.difficulty as "EASY" | "MEDIUM" | "HARD"} />
                  <span className={`ds-badge ds-badge-sm ${problem.published ? "ds-badge-success" : "ds-badge-warning"}`}>
                    {problem.published ? "Đã duyệt" : "Chờ duyệt"}
                  </span>
                </div>
                {!problem.published && (
                  <Link href={`/problems/${problem.slug}/edit`} className="ds-btn ds-btn-sm">
                    <Pencil aria-hidden="true" />
                    Chỉnh sửa
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="ds-panel">
        <div className="ds-panel-header">
          <h2 className="flex items-center gap-2">
            <BookOpen className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Bài đã giải
          </h2>
          <Link href="/problems" className="ds-btn ds-btn-sm">
            Danh sách bài tập
          </Link>
        </div>
        {solvedProblems.length === 0 ? (
          <div className="ds-empty">
            <span className="ds-empty-mark" aria-hidden="true"><BookOpen /></span>
            <p>Chưa có bài nào được chấm AC.</p>
          </div>
        ) : (
          <div className="ds-list">
            {solvedProblems.map((problem) => (
              <Link
                key={problem.id}
                href={`/problems/${problem.slug}`}
                className="ds-row"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="ds-mono ds-row-meta">{problem.slug}</span>
                  <span className="ds-row-title">{problem.title}</span>
                  <DifficultyBadge difficulty={problem.difficulty as "EASY" | "MEDIUM" | "HARD"} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="ds-panel">
        <div className="ds-panel-header">
          <h2 className="flex items-center gap-2">
            <Clock3 className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Bài nộp gần đây
          </h2>
          <Link href="/submissions" className="ds-btn ds-btn-sm">
            Xem tất cả
          </Link>
        </div>
        {recentSubmissions.length === 0 ? (
          <div className="ds-empty">
            <span className="ds-empty-mark" aria-hidden="true"><Clock3 /></span>
            <p>Bạn chưa nộp bài nào.</p>
          </div>
        ) : (
          <div className="ds-list">
            {recentSubmissions.map((submission) => (
              <div key={submission.id} className="ds-row">
                <Link
                  href={`/submissions/${submission.id}`}
                  className="min-w-0 truncate ds-row-title text-[var(--ds-accent)] hover:underline"
                >
                  {submission.problem.slug} · {submission.problem.title}
                </Link>
                <div className="flex shrink-0 items-center gap-3">
                  <VerdictBadge verdict={submission.verdict} />
                  <span className="ds-mono ds-row-meta">
                    {submission.createdAt.toLocaleDateString("vi-VN")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
