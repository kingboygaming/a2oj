import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Gift,
  Info,
  LockKeyhole,
  Pencil,
  ShieldCheck,
  Users,
} from "lucide-react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { RegisterContestButton } from "@/components/RegisterContestButton";
import { ContestNavigation } from "@/components/ContestNavigation";
import { ContestCountdownBadge } from "@/components/ContestCountdownBadge";
import { RejudgeButton } from "@/components/RejudgeButton";
import { ContestPasswordForm } from "@/components/ContestPasswordForm";
import { hasContestAccess } from "@/lib/auth";
import { DifficultyBadge } from "@/components/Badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chi tiết kỳ thi · A2OJ",
  description: "Thông tin, lịch thi và trạng thái tham gia kỳ thi.",
};

export default async function ContestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ practice?: string }>;
}) {
  const [{ id }, { practice: practiceParam }] = await Promise.all([params, searchParams]);
  const practice = practiceParam === "1";
  const user = await getCurrentUser();
  const contest = await prisma.contest.findFirst({
    where: { OR: [{ slug: id }, { id }] },
    include: {
      problems: {
        include: {
          problem: { select: { id: true, slug: true, title: true, difficulty: true } },
        },
        orderBy: { letter: "asc" },
      },
      registrations: true,
      specialGachaCard: { select: { name: true } },
    },
  });
  if (!contest) notFound();
  if (practice && contest.endAt > new Date()) notFound();

  const joined = user
    ? contest.registrations.some((r) => r.userId === user.id)
    : false;
  const acceptedProblemIds = user
    ? new Set(
        (
          await prisma.submission.findMany({
            where: { userId: user.id, contestId: contest.id, verdict: "AC" },
            select: { problemId: true },
          })
        ).map((submission) => submission.problemId),
      )
    : new Set<string>();

  const isOrganizer = user && (user.role === "ADMIN" || user.id === contest.authorId);
  const passwordUnlocked = isOrganizer || await hasContestAccess(contest.id, contest.passwordHash);
  const scoringLabel = contest.scoringMode === "VNOI" ? "VNOI · điểm từng test" : "ICPC · AC và penalty";
  const now = new Date();
  const isUpcoming = now < contest.startAt;
  const isOngoing = now >= contest.startAt && now <= contest.endAt;
  const canViewProblems = passwordUnlocked && !isUpcoming;
  const solvedCount = acceptedProblemIds.size;
  const solvedPercent =
    contest.problems.length > 0
      ? Math.round((solvedCount / contest.problems.length) * 100)
      : 0;

  return (
    <div className="ds-page">
      <div className="ds-problem-top">
        <Link href="/contests" className="ds-btn ds-btn-ghost ds-btn-sm">
          <ArrowLeft aria-hidden="true" />
          Danh sách kỳ thi
        </Link>
        <span className="ds-chapter-position">
          {isOngoing ? "Đang diễn ra" : isUpcoming ? "Sắp diễn ra" : "Đã kết thúc"}
        </span>
      </div>

      <header className="ds-chapter ds-problem-chapter">
        <div>
          <p className="ds-chapter-mark">
            <strong>Chương 03</strong>
            <span aria-hidden="true">/</span>
            <span>Kỳ thi</span>
          </p>
          <h1>{contest.title}</h1>
          {contest.description && <p className="ds-chapter-sub">{contest.description}</p>}
          <div className="ds-problem-meta">
            <span className="ds-stamp ds-stamp-accent">
              {contest.scoringMode === "VNOI" ? "VNOI" : "ICPC"}
            </span>
            <span className="ds-stamp">{contest.problems.length} bài</span>
            <span className="ds-stamp">{contest.registrations.length} thí sinh</span>
            <span className="ds-stamp">
              {isOngoing ? "Đang mở" : isUpcoming ? "Chưa mở" : "Đã đóng"}
            </span>
          </div>
        </div>
        <div className="ds-chapter-aside">
          <ContestCountdownBadge startAt={contest.startAt} endAt={contest.endAt} />
        </div>
      </header>

      <ContestNavigation slug={contest.slug} active="overview" practice={practice} />

      {practice && (
        <p role="status" className="ds-notice-strip ds-notice-strip-accent">
          <Info aria-hidden="true" className="size-4 shrink-0" />
          Đang ở chế độ Practice: bài nộp không tính vào bảng xếp hạng contest.
        </p>
      )}

      <dl className="ds-spec" aria-label="Thông số kỳ thi">
        <div className="ds-spec-item">
          <dt>Bắt đầu</dt>
          <dd>{contest.startAt.toLocaleString("vi-VN")}</dd>
        </div>
        <div className="ds-spec-item">
          <dt>Kết thúc</dt>
          <dd>{contest.endAt.toLocaleString("vi-VN")}</dd>
        </div>
        <div className="ds-spec-item">
          <dt>Cách chấm</dt>
          <dd>{scoringLabel}</dd>
        </div>
        <div className="ds-spec-item">
          <dt>Pretest</dt>
          <dd>{contest.testLimit > 0 ? `${contest.testLimit} test đầu` : "Tất cả test"}</dd>
        </div>
        {!practice && (
          <div className="ds-spec-item ds-spec-wide">
            <dt>Phần thưởng</dt>
            <dd>
              AC {contest.gachaAcRewardMin}–{contest.gachaAcRewardMax} · PAC{" "}
              {contest.gachaPacRewardMin}–{contest.gachaPacRewardMax} lượt
              {contest.specialGachaCard &&
                ` · ${contest.specialGachaCard.name} ${contest.specialGachaDropRate}%`}
            </dd>
          </div>
        )}
      </dl>

      <div className="ds-record">
        <section className="ds-record-main" aria-labelledby="contest-contents-heading">
          <div className="ds-section-head">
            <div>
              <p className="ds-eyebrow">Mục lục</p>
              <h2 id="contest-contents-heading">Nội dung kỳ thi</h2>
            </div>
            <span className="ds-section-index">
              {canViewProblems ? `${contest.problems.length} bài` : "Đang khóa"}
            </span>
          </div>

          {canViewProblems ? (
            <ol className="ds-contest-problem-list">
              {contest.problems.map(({ problem, letter, customTitle }) => {
                const accepted = acceptedProblemIds.has(problem.id);
                return (
                  <li key={problem.id}>
                    <span className="ds-contest-letter">{letter}</span>
                    <span className="ds-contest-problem-title">
                      {customTitle || problem.title}
                    </span>
                    <DifficultyBadge
                      difficulty={problem.difficulty as "EASY" | "MEDIUM" | "HARD"}
                      showLabel={false}
                    />
                    {accepted && (
                      <span className="ds-stamp ds-stamp-success">
                        <CheckCircle2 aria-hidden="true" className="size-3" />
                        AC
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="ds-locked">
              {contest.passwordHash && !passwordUnlocked && (
                <ContestPasswordForm contestId={contest.id} />
              )}
              {isUpcoming ? (
                <p className="ds-ledger-note">
                  Đề bài sẽ mở lúc {contest.startAt.toLocaleString("vi-VN")}.
                </p>
              ) : !passwordUnlocked ? (
                <p className="ds-ledger-note">
                  <LockKeyhole aria-hidden="true" className="mr-1 inline size-3 align-[-2px]" />
                  Nhập mật khẩu contest để mở đề bài.
                </p>
              ) : null}
            </div>
          )}

          <div className="ds-contest-actions">
            <Link
              href={`/contests/${contest.slug}/problems${practice ? "?practice=1" : ""}`}
              className="ds-btn ds-btn-primary"
            >
              Mở đề bài
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link
              href={`/contests/${contest.slug}/leaderboard${practice ? "?practice=1" : ""}`}
              className="ds-btn ds-btn-secondary"
            >
              Bảng xếp hạng
            </Link>
            {!practice && contest.endAt <= now && (
              <Link
                href={`/contests/${contest.slug}?practice=1`}
                className="ds-btn ds-btn-secondary"
              >
                Luyện tập kỳ này
              </Link>
            )}
          </div>

          {isOrganizer && (
            <section className="ds-section-block ds-contest-organizer" aria-labelledby="contest-organizer-heading">
              <div className="ds-section-head">
                <div>
                  <p className="ds-eyebrow">Ban tổ chức</p>
                  <h2 id="contest-organizer-heading">Dành cho giáo viên</h2>
                </div>
                <span className="ds-section-index">
                  <ShieldCheck aria-hidden="true" className="mr-1 inline size-3 align-[-2px]" />
                  Quyền quản lý
                </span>
              </div>
              <div className="ds-contest-actions">
                <Link href={`/contests/${contest.slug}/edit`} className="ds-btn ds-btn-sm">
                  <Pencil aria-hidden="true" />
                  Chỉnh sửa kỳ thi
                </Link>
                <a
                  href={`/api/admin/contests/${contest.id}/export-themis`}
                  download
                  className="ds-btn ds-btn-sm"
                >
                  <Download aria-hidden="true" />
                  Tải bài nộp Themis (.zip)
                </a>
                <RejudgeButton contestId={contest.id} />
              </div>
            </section>
          )}
        </section>

        <aside className="ds-record-rail" aria-labelledby="contest-join-heading">
          <div className="ds-section-head">
            <div>
              <p className="ds-eyebrow">Tham gia</p>
              <h2 id="contest-join-heading">Thí sinh</h2>
            </div>
            <span className="ds-section-index">
              {contest.registrations.length} người
            </span>
          </div>

          <div className="ds-join-block">
            {user && !practice && (
              <RegisterContestButton contestId={contest.id} joined={joined} />
            )}

            {!practice && (
              <>
                <p className="ds-ledger-note">
                  <Users aria-hidden="true" className="mr-1 inline size-3 align-[-2px]" />
                  {contest.registrations.length} thí sinh đã đăng ký kỳ thi này.
                </p>

                {user && (
                  <div className="ds-progress-block ds-contest-progress">
                    <div className="ds-progress-meta">
                      <span>
                        Đã AC {solvedCount} / {contest.problems.length} bài
                      </span>
                      <span>{solvedPercent}%</span>
                    </div>
                    <div
                      className="ds-progress"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={contest.problems.length}
                      aria-valuenow={solvedCount}
                      aria-label={`Đã AC ${solvedCount} trên ${contest.problems.length} bài của kỳ thi`}
                    >
                      <span className="ds-progress-bar" style={{ width: `${solvedPercent}%` }} />
                    </div>
                  </div>
                )}
              </>
            )}

            {practice && (
              <p className="ds-ledger-note">
                Chế độ luyện tập không ghi nhận đăng ký và không tính điểm xếp hạng.
              </p>
            )}
          </div>

          {!practice && (
            <div className="ds-note">
              <span className="ds-note-title">Thể lệ</span>
              <p>
                {contest.scoringMode === "VNOI"
                  ? "Mỗi test được chấm điểm riêng; tổng điểm là căn cứ xếp hạng."
                  : "Chỉ AC đầu tiên được tính; mỗi lần nộp sai trước AC cộng 20 phút penalty."}
              </p>
            </div>
          )}

          {!practice && contest.endAt <= now && (
            <p className="ds-note">
              <Gift aria-hidden="true" className="mr-1 inline size-3 align-[-1px] text-[var(--ds-warning)]" />
              Kỳ thi đã kết thúc — mở chế độ luyện tập để làm lại mà không ảnh hưởng bảng xếp hạng.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
