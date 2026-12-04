import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, CalendarDays, LockKeyhole, Trophy, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Practice Contest · A2OJ",
  description: "Luyện tập lại các kỳ thi đã kết thúc.",
};

export default async function PracticeContestsPage() {
  const now = new Date();
  const [user, contests] = await Promise.all([
    getCurrentUser(),
    prisma.contest.findMany({
      where: { endAt: { lte: now } },
      orderBy: { endAt: "desc" },
      include: {
        author: { select: { displayName: true, username: true } },
        _count: { select: { problems: true } },
      },
    }),
  ]);

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <Link
            href="/contests"
            className="mb-3 inline-flex items-center gap-1.5 text-[var(--ds-small)] text-[var(--ds-muted)] hover:text-[var(--ds-accent)] hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Contest
          </Link>
          <p className="ds-eyebrow">Luyện tập theo đề cũ</p>
          <h1>Practice Contest</h1>
          <p className="ds-page-subtitle">
            Làm lại các contest đã kết thúc theo nhịp độ của bạn. Bài nộp luyện tập được chấm độc lập, không ảnh hưởng bảng xếp hạng contest.
          </p>
        </div>
        <span className="ds-badge ds-badge-accent">{contests.length} đề cũ</span>
      </header>

      <div className="ds-grid ds-grid-2">
        {contests.map((contest) => (
          <Link
            key={contest.id}
            href={`/contests/${contest.slug}?practice=1`}
            className="ds-panel ds-card-hover ds-panel-body flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2>{contest.title}</h2>
                <p className="ds-page-subtitle">
                  {contest.description || "Luyện tập lại các bài trong contest này."}
                </p>
              </div>
              <span className="ds-badge ds-badge-sm">
                <BookOpen className="size-3.5" aria-hidden="true" />
                {contest._count.problems} bài · {contest.passwordHash ? "Cần mật khẩu" : "Mở"}
              </span>
            </div>
            <div className="ds-toolbar text-[var(--ds-small)] text-[var(--ds-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                Kết thúc: {contest.endAt.toLocaleString("vi-VN")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="size-3.5" aria-hidden="true" />
                {contest.author.displayName} (@{contest.author.username})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="size-3.5" aria-hidden="true" />
                {contest.scoringMode === "VNOI" ? "Chấm VNOI" : "Chấm ICPC"}
              </span>
            </div>
            {contest.passwordHash && !user && (
              <p className="inline-flex items-center gap-1.5 text-[var(--ds-small)] text-[var(--ds-warning)]">
                <LockKeyhole className="size-3.5" aria-hidden="true" />
                Đăng nhập và nhập mật khẩu contest để mở đề.
              </p>
            )}
          </Link>
        ))}
      </div>

      {contests.length === 0 && (
        <section className="ds-panel">
          <EmptyState
            type="no-contests"
            title="Chưa có contest để luyện tập"
            description="Các contest đã kết thúc sẽ xuất hiện tại đây."
            action={{ label: "Xem danh sách contest", href: "/contests" }}
          />
        </section>
      )}
    </div>
  );
}
