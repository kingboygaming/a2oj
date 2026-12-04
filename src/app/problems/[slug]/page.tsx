import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Crosshair,
  ExternalLink,
  EyeOff,
  FileText,
  FlaskConical,
  LockKeyhole,
  Pencil,
  Trophy,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasContestAccess } from "@/lib/auth";
import { Markdown } from "@/components/Markdown";
import { SubmitPanel } from "@/components/SubmitPanel";
import { PreviousPageButton } from "@/components/PreviousPageButton";
import { getProblemSubmissionPage } from "@/lib/problem-submissions";
import { ProblemSubmissionsList } from "@/components/ProblemSubmissionsList";
import { ContestPasswordForm } from "@/components/ContestPasswordForm";
import { getRankColorClasses } from "@/lib/ranks";
import { DifficultyBadge } from "@/components/Badge";
import {
  getProblemPdfStorage,
  PDF_STATEMENT_PLACEHOLDER,
} from "@/lib/problem-statement-pdf";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chi tiết bài tập · A2OJ",
  description: "Đề bài, sample và lịch sử nộp cho một bài tập trên A2OJ.",
};

export default async function ProblemDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ contest?: string; practice?: string }>;
}) {
  const { slug } = await params;
  const { contest, practice: practiceParam } = await searchParams;
  const practice = practiceParam === "1";
  const user = await getCurrentUser();
  const problem = await prisma.problem.findUnique({
    where: { slug },
    include: {
      // Chỉ tải test mẫu (sample) để hiển thị, không tải toàn bộ test ẩn nặng nề
      testCases: { where: { isSample: true }, orderBy: { order: "asc" } },
      tags: { orderBy: { name: "asc" } },
      author: { select: { displayName: true } },
      specialGachaCard: { select: { name: true } },
      contestLinks: {
        select: {
          contest: {
            select: {
              id: true,
              slug: true,
              title: true,
              authorId: true,
              startAt: true,
              endAt: true,
              passwordHash: true,
              gachaAcRewardMin: true,
              gachaAcRewardMax: true,
              gachaPacRewardMin: true,
              gachaPacRewardMax: true,
              specialGachaDropRate: true,
              specialGachaCard: { select: { name: true } },
            },
          },
        },
      },
    },
  });
  if (!problem) notFound();

  const staff = user?.role === "TEACHER" || user?.role === "ADMIN";
  if (!problem.published && !staff && user?.id !== problem.authorId) notFound();
  const contestContext = contest
    ? await prisma.contest.findFirst({
        where: {
          OR: [{ id: contest }, { slug: contest }],
          problems: { some: { problemId: problem.id } },
        },
        select: {
          id: true,
          slug: true,
          title: true,
          authorId: true,
          startAt: true,
          endAt: true,
          scoringMode: true,
          gachaAcRewardMin: true,
          gachaAcRewardMax: true,
          gachaPacRewardMin: true,
          gachaPacRewardMax: true,
          specialGachaDropRate: true,
          specialGachaCard: { select: { name: true } },
          passwordHash: true,
          problems: {
            where: { problemId: problem.id },
            select: {
              letter: true,
              customTitle: true,
              judgeType: true,
              ioMode: true,
              inputFile: true,
              outputFile: true,
            },
          },
        },
      })
    : null;
  if ((contest && !contestContext) || (problem.contestOnly && !contestContext && !staff)) {
    notFound();
  }
  if (practice && (!contestContext || contestContext.endAt > new Date())) notFound();

  const accessContests = contestContext
    ? [contestContext]
    : problem.contestLinks.map(({ contest: linkedContest }) => linkedContest);
  let blockedContest: (typeof accessContests)[number] | null = null;
  for (const linkedContest of accessContests) {
    const organizer = user?.role === "ADMIN" || user?.id === linkedContest.authorId;
    const unlocked = organizer || await hasContestAccess(linkedContest.id, linkedContest.passwordHash);
    if (!organizer && (!unlocked || (!practice && new Date() < linkedContest.startAt))) {
      blockedContest = linkedContest;
      break;
    }
  }
  if (blockedContest) {
    return (
      <div className="ds-page ds-page-narrow">
        <Link
          href={`/contests/${blockedContest.slug}/problems${practice ? "?practice=1" : ""}`}
          className="ds-btn ds-btn-ghost ds-btn-sm w-fit"
        >
          <ArrowLeft aria-hidden="true" />
          {blockedContest.title}
        </Link>

        <header className="ds-chapter">
          <div>
            <p className="ds-chapter-mark">
              <strong>Chương 02</strong>
              <span aria-hidden="true">/</span>
              <span>Đề bài</span>
            </p>
            <h1>Đề bài đang được khóa</h1>
            <p className="ds-chapter-sub">
              Đề này nằm trong một kỳ thi chưa mở hoặc cần mật khẩu truy cập. Nhập mật
              khẩu để tiếp tục, hoặc quay lại danh sách đề của kỳ thi.
            </p>
          </div>
          <div className="ds-chapter-aside">
            <span className="ds-stamp ds-stamp-warning">
              <LockKeyhole aria-hidden="true" className="size-3" />
              Đang khóa
            </span>
          </div>
        </header>

        <div className="ds-locked">
          {blockedContest.passwordHash && (
            <ContestPasswordForm contestId={blockedContest.id} />
          )}
          {new Date() < blockedContest.startAt && (
            <p className="ds-ledger-note">
              Nội dung đề sẽ mở lúc {blockedContest.startAt.toLocaleString("vi-VN")}.
            </p>
          )}
        </div>
      </div>
    );
  }

  let statementPdfUrl: string | null = null;
  if (problem.statementPdfPath) {
    const { data, error } = await getProblemPdfStorage().createSignedUrl(
      problem.statementPdfPath,
      60 * 60,
    );
    if (error) {
      console.error("Could not create signed problem PDF URL:", error);
      throw new Error("Không thể tải PDF đề bài.");
    }
    statementPdfUrl = data.signedUrl;
  }

  const samples = problem.testCases.filter((t) => t.isSample);
  const { items: recentSubmissions, total, page, totalPages } =
    await getProblemSubmissionPage(problem.id, 1, 10, practice ? null : contestContext?.id ?? null);
  const submissionRankColors = await getRankColorClasses(recentSubmissions.map((submission) => submission.user.id));

  const currentContestProblem = contestContext?.problems?.[0];
  const problemDisplayName = currentContestProblem?.customTitle || problem.title;
  const effectiveJudgeType = currentContestProblem?.judgeType || problem.judgeType || "STANDARD";
  const effectiveScoringMode = practice ? problem.scoringMode : contestContext?.scoringMode ?? problem.scoringMode;
  const gachaRewardConfig = practice ? problem : contestContext ?? problem;
  const effectiveIoMode = currentContestProblem?.ioMode || problem.ioMode || "STDIO";
  const effectiveInputFile =
    effectiveIoMode === "FILE"
      ? currentContestProblem?.inputFile || problem.inputFile || `${problem.slug.toUpperCase()}.INP`
      : null;
  const effectiveOutputFile =
    effectiveIoMode === "FILE"
      ? currentContestProblem?.outputFile || problem.outputFile || `${problem.slug.toUpperCase()}.OUT`
      : null;

  return (
    <div className="ds-page">
      <div className="ds-problem-top">
        {contestContext ? (
          <Link
            href={`/contests/${contestContext.slug}/problems${practice ? "?practice=1" : ""}`}
            className="ds-btn ds-btn-ghost ds-btn-sm"
          >
            <ArrowLeft aria-hidden="true" />
            {contestContext.title}
          </Link>
        ) : (
          <Link href="/problems" className="ds-btn ds-btn-ghost ds-btn-sm">
            <ArrowLeft aria-hidden="true" />
            Danh sách bài tập
          </Link>
        )}

        <div className="ds-problem-top-actions">
          {practice && (
            <span className="ds-stamp ds-stamp-warning">
              <FlaskConical aria-hidden="true" className="size-3" />
              Luyện tập · không tính bảng xếp hạng
            </span>
          )}
          {user?.role === "ADMIN" && (
            <PreviousPageButton fallbackHref="/admin" />
          )}
          {problem.published && user?.role === "ADMIN" && (
            <Link
              href={`/admin/problems/${problem.id}/edit${contestContext ? `?contest=${encodeURIComponent(contestContext.id)}` : ""}`}
              className="ds-btn ds-btn-secondary ds-btn-sm"
            >
              <Pencil aria-hidden="true" />
              Chỉnh sửa bài tập
            </Link>
          )}
        </div>
      </div>

      <header className="ds-chapter ds-problem-chapter">
        <div>
          <p className="ds-chapter-mark">
            <strong>Chương 02</strong>
            <span aria-hidden="true">/</span>
            <span>Đề bài</span>
          </p>
          {currentContestProblem && (
            <p className="ds-problem-kicker">
              <Trophy aria-hidden="true" className="size-3" />
              Bài {currentContestProblem.letter}
              {contestContext ? ` · ${contestContext.title}` : ""}
            </p>
          )}
          <h1>{problemDisplayName}</h1>

          <div className="ds-problem-meta">
            <span className="ds-ledger-slug">{problem.slug}</span>
            <DifficultyBadge difficulty={problem.difficulty as "EASY" | "MEDIUM" | "HARD"} />
            {problem.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/problems?tag=${encodeURIComponent(tag.name)}`}
                className="ds-ledger-tag"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="ds-chapter-aside">
          <span
            className={`ds-stamp ${problem.published ? "ds-stamp-success" : "ds-stamp-warning"}`}
          >
            {problem.published ? "Đã xuất bản" : "Chờ duyệt"}
          </span>
          {effectiveJudgeType === "HEURISTIC" && (
            <span className="ds-stamp ds-stamp-accent">
              <Crosshair aria-hidden="true" className="size-3" />
              Chấm xấp xỉ
            </span>
          )}
          <span className="ds-chapter-position">{problem.author.displayName}</span>
        </div>
      </header>

      <dl className="ds-spec" aria-label="Thông số bài tập">
        <div className="ds-spec-item">
          <dt>Thời gian</dt>
          <dd>{problem.timeLimitMs} ms</dd>
        </div>
        <div className="ds-spec-item">
          <dt>Bộ nhớ</dt>
          <dd>{problem.memoryLimitMb} MB</dd>
        </div>
        <div className="ds-spec-item">
          <dt>Vào / ra</dt>
          <dd>
            {effectiveIoMode === "FILE"
              ? `${effectiveInputFile} / ${effectiveOutputFile}`
              : "stdin / stdout"}
          </dd>
        </div>
        <div className="ds-spec-item">
          <dt>Cách chấm</dt>
          <dd>{effectiveScoringMode === "VNOI" ? "VNOI · từng test" : "ICPC · toàn bộ test"}</dd>
        </div>
        <div className="ds-spec-item ds-spec-wide">
          <dt>Người ra đề</dt>
          <dd>{problem.author.displayName}</dd>
        </div>
        <div className="ds-spec-item ds-spec-wide">
          <dt>Phần thưởng</dt>
          <dd>
            AC {gachaRewardConfig.gachaAcRewardMin}–{gachaRewardConfig.gachaAcRewardMax} · PAC{" "}
            {gachaRewardConfig.gachaPacRewardMin}–{gachaRewardConfig.gachaPacRewardMax} lượt
            {gachaRewardConfig.specialGachaCard &&
              ` · ${gachaRewardConfig.specialGachaCard.name} ${gachaRewardConfig.specialGachaDropRate}%`}
          </dd>
        </div>
      </dl>

      {!problem.published && (
        <div className="ds-notice-strip">
          <div>
            <span className="ds-stamp ds-stamp-warning">
              <EyeOff aria-hidden="true" className="size-3" />
              Chờ duyệt
            </span>
            <p>
              Bài tập chưa được xuất bản công khai. Tác giả có quyền chỉnh sửa nội dung và
              bộ test trước khi quản trị viên phê duyệt.
            </p>
          </div>
          {(user?.role === "ADMIN" || user?.id === problem.authorId) && (
            <Link
              href={`/problems/${problem.slug}/edit`}
              className="ds-btn ds-btn-secondary ds-btn-sm"
            >
              <Pencil aria-hidden="true" />
              Chỉnh sửa bài tập
            </Link>
          )}
        </div>
      )}

      {problem.achievementBadgeTitle && (
        <p className="ds-spec-note">
          <Award aria-hidden="true" />
          Huy hiệu riêng: {problem.achievementBadgeTitle} · đạt từ{" "}
          {problem.achievementScoreThreshold ?? 90} điểm
        </p>
      )}

      <div className="ds-problem-layout">
        <article className="ds-problem-main">
          <div className="problem-statement">
            {problem.statement !== PDF_STATEMENT_PLACEHOLDER && (
              <Markdown source={problem.statement} />
            )}
            {statementPdfUrl && (
              <section className="ds-doc" aria-labelledby="problem-pdf-heading">
                <div className="ds-doc-head">
                  <h2 id="problem-pdf-heading">
                    <FileText aria-hidden="true" className="size-4 text-[var(--ds-accent)]" />
                    Đề bài PDF
                  </h2>
                  <a
                    href={statementPdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ds-btn ds-btn-sm ds-btn-secondary"
                  >
                    Mở hoặc tải PDF
                    <ExternalLink aria-hidden="true" />
                  </a>
                </div>
                <iframe
                  src={statementPdfUrl}
                  title={`Đề bài ${problem.title} dạng PDF`}
                  className="h-[75vh] min-h-[480px] w-full border border-[var(--ds-border)] bg-white"
                />
              </section>
            )}
            {samples.length > 0 && (
              <section className="ds-samples" aria-labelledby="samples-heading">
                <div className="ds-section-head">
                  <div>
                    <p className="ds-eyebrow">Ví dụ</p>
                    <h2 id="samples-heading">Ví dụ mẫu</h2>
                  </div>
                  <span className="ds-section-index">{samples.length} mẫu</span>
                </div>
                <div className="ds-sample-list">
                  {samples.map((s, index) => (
                    <div key={s.id} className="ds-sample">
                      <div className="ds-sample-head">
                        <span className="ds-sample-index">
                          Ví dụ {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="ds-ledger-slug">Dữ liệu vào / Kết quả</span>
                      </div>
                      <div className="ds-sample-grid">
                        <div>
                          <span className="ds-label">Input</span>
                          <pre>
                            {s.input || "(Rỗng)"}
                          </pre>
                        </div>
                        <div>
                          <span className="ds-label">Output</span>
                          <pre>
                            {s.output || "(Rỗng)"}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </article>

        <div className="ds-problem-desk">
          <p className="ds-desk-label">Bàn nộp bài</p>
          <SubmitPanel
            problemId={problem.id}
            userId={user?.id ?? ""}
            loggedIn={Boolean(user)}
            contestId={practice ? undefined : contestContext?.id}
            practiceContestId={practice ? contestContext?.id : undefined}
            judgeType={effectiveJudgeType}
            ioMode={effectiveIoMode}
            inputFile={effectiveInputFile}
            outputFile={effectiveOutputFile}
            samples={samples.map((sample, index) => ({
              id: sample.id,
              label: `Ví dụ ${index + 1}`,
              input: sample.input,
              output: sample.output,
            }))}
          />
        </div>
      </div>

      <section className="ds-index-section" aria-labelledby="problem-submissions-heading">
        <div className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Lịch sử</p>
            <h2 id="problem-submissions-heading">Bài nộp gần đây</h2>
            <p className="ds-page-subtitle">{total} bài nộp cho đề này</p>
          </div>
          <span className="ds-section-index">
            {total > 10 ? (
              <Link
                href={`/problems/${problem.slug}/submissions${practice ? "" : contestContext ? `?contest=${contestContext.slug}` : ""}`}
                className="ds-btn ds-btn-sm ds-btn-ghost"
              >
                Xem tất cả
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ) : (
              "Trang 1"
            )}
          </span>
        </div>
        <ProblemSubmissionsList
          submissions={recentSubmissions}
          rankColors={submissionRankColors}
          problemSlug={problem.slug}
          currentPage={page}
          totalPages={totalPages}
          showPagination={false}
          showScores={effectiveScoringMode === "VNOI" || effectiveJudgeType === "HEURISTIC"}
        />
      </section>
    </div>
  );
}
