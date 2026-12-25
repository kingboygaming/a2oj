import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2, Circle, ExternalLink, Trophy } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { StudyProgressToggle } from "@/components/StudyProgressToggle";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Lộ trình ôn tập - A2OJ" };

export default async function StudyTrackDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const canManage = !!user && canManageContests(user.role);

  const track = await prisma.studyTrack.findUnique({
    where: { slug },
    include: {
      createdBy: { select: { displayName: true, username: true } },
      assignments: {
        orderBy: [{ weekNumber: "asc" }, { startsAt: "asc" }, { createdAt: "asc" }],
        include: {
          contest: { select: { id: true, slug: true, title: true, startAt: true, endAt: true } },
          problems: {
            orderBy: [{ order: "asc" }, { createdAt: "asc" }],
            include: { problem: { select: { id: true, slug: true, title: true, difficulty: true, published: true, authorId: true } } },
          },
        },
      },
    },
  });
  if (!track) notFound();
  if (!track.published && !canManage) notFound();
  // Unpublished problems must not leak to non-manager viewers (students/anonymous)
  // even when a teacher attaches them to a track; managers keep the full view.
  if (!canManage) {
    for (const a of track.assignments) {
      a.problems = a.problems.filter((p) => p.problem.published || p.problem.authorId === user?.id);
    }
  }
  // Policy (Stage 4): no class/cohort scope. Report visible only to ADMIN or track creator.
  const canViewReport = !!user && (user.role === "ADMIN" || track.createdById === user.id);

  const assignmentProblemIds = track.assignments.flatMap((a) => a.problems.map((p) => p.id));
  const problemIds = track.assignments.flatMap((a) => a.problems.map((p) => p.problemId));

  const myManual = user && assignmentProblemIds.length > 0
    ? await prisma.studentProgress.findMany({ where: { userId: user.id, assignmentProblemId: { in: assignmentProblemIds } }, select: { assignmentProblemId: true, source: true } })
    : [];
  const myManualSet = new Set(myManual.map((p) => p.assignmentProblemId));

  const myAc = user && problemIds.length > 0
    ? await prisma.submission.findMany({ where: { userId: user.id, problemId: { in: problemIds }, verdict: "AC" }, select: { problemId: true } })
    : [];
  const myAcSet = new Set(myAc.map((s) => s.problemId));

  const allStudents = canViewReport ? await prisma.user.findMany({ where: { role: "STUDENT" }, select: { id: true, username: true, displayName: true }, orderBy: { username: "asc" }, take: 200 }) : [];
  const allManual = canViewReport && assignmentProblemIds.length > 0
    ? await prisma.studentProgress.findMany({ where: { assignmentProblemId: { in: assignmentProblemIds } }, select: { userId: true, assignmentProblemId: true } })
    : [];
  const allAc = canViewReport && problemIds.length > 0
    ? await prisma.submission.findMany({ where: { problemId: { in: problemIds }, verdict: "AC" }, select: { userId: true, problemId: true } })
    : [];
  const manualByUser = new Map<string, Set<string>>();
  for (const row of allManual) {
    const set = manualByUser.get(row.userId) ?? new Set<string>();
    set.add(row.assignmentProblemId);
    manualByUser.set(row.userId, set);
  }
  const acByUser = new Map<string, Set<string>>();
  for (const row of allAc) {
    const set = acByUser.get(row.userId) ?? new Set<string>();
    set.add(row.problemId);
    acByUser.set(row.userId, set);
  }

  const totalProblems = track.assignments.reduce((sum, a) => sum + a.problems.length, 0);
  const myDone = track.assignments.reduce((sum, a) => sum + a.problems.filter((p) => myManualSet.has(p.id) || myAcSet.has(p.problemId)).length, 0);

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Study Track</p>
          <h1>{track.title}</h1>
          <p className="ds-page-subtitle">{track.description || "Chưa có mô tả."}</p>
          <div className="ds-toolbar" style={{ flexWrap: "wrap", gap: "0.5rem", marginTop: "0.75rem" }}>
            {!track.published && <span className="ds-stamp">Bản nháp</span>}
            {track.audience && <span className="ds-stamp">{track.audience}</span>}
            <span className="ds-badge">{track.assignments.length} nhiệm vụ</span>
            <span className="ds-badge">{totalProblems} bài</span>
            {user && <span className="ds-badge">Tiến độ của bạn: {myDone}/{totalProblems}</span>}
          </div>
        </div>
        <div className="ds-toolbar">
          <Link href="/study" className="ds-btn ds-btn-ghost"><ArrowLeft aria-hidden="true" />Danh sách lộ trình</Link>
          {canManage && <Link href="/study/manage" className="ds-btn ds-btn-secondary">Quản lý</Link>}
        </div>
      </header>

      {track.assignments.length === 0 ? (
        <div className="ds-panel ds-empty">
          <h3>Chưa có nhiệm vụ</h3>
          <p>Giáo viên chưa thêm nhiệm vụ/bài tập cho lộ trình này.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {track.assignments.map((assignment) => {
            const doneCount = assignment.problems.filter((p) => myManualSet.has(p.id) || myAcSet.has(p.problemId)).length;
            return (
              <section key={assignment.id} className="ds-panel">
                <div className="ds-panel-header" style={{ gap: "0.75rem", flexWrap: "wrap" }}>
                  <div>
                    <h2 style={{ margin: 0 }}>{assignment.title}</h2>
                    <div className="ds-toolbar" style={{ flexWrap: "wrap", gap: "0.5rem", marginTop: "0.35rem" }}>
                      {assignment.weekNumber != null && <span className="ds-stamp">Tuần {assignment.weekNumber}</span>}
                      {!assignment.published && <span className="ds-stamp">Nháp</span>}
                      {assignment.startsAt && <span className="text-xs text-[var(--ds-muted)]">Bắt đầu: {assignment.startsAt.toLocaleString("vi-VN")}</span>}
                      {assignment.endsAt && <span className="text-xs text-[var(--ds-muted)]">Hết hạn: {assignment.endsAt.toLocaleString("vi-VN")}</span>}
                    </div>
                  </div>
                  <span className="ds-badge">{doneCount}/{assignment.problems.length} hoàn thành</span>
                </div>

                {assignment.contest && (
                  <div className="ds-panel" style={{ padding: "0.75rem 1rem", marginBottom: "0.75rem" }}>
                    <div className="ds-toolbar" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                      <div>
                        <div className="ds-label">Contest liên quan</div>
                        <Link href={`/contests/${assignment.contest.slug}`} className="text-[var(--ds-accent)] hover:underline font-medium">
                          <Trophy aria-hidden="true" style={{ display: "inline", width: 14, height: 14 }} /> {assignment.contest.title}
                        </Link>
                      </div>
                      <span className="text-xs text-[var(--ds-muted)]">{assignment.contest.startAt.toLocaleString("vi-VN")}</span>
                    </div>
                  </div>
                )}

                {assignment.problems.length === 0 ? (
                  <p className="text-[var(--ds-muted)]">Chưa có bài tập.</p>
                ) : (
                  <div style={{ display: "grid", gap: "0.5rem" }}>
                    {assignment.problems.map((item) => {
                      const manual = myManualSet.has(item.id);
                      const ac = myAcSet.has(item.problemId);
                      const done = manual || ac;
                      return (
                        <div key={item.id} className="ds-panel" style={{ padding: "0.75rem 1rem", display: "flex", justifyContent: "space-between", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                              {done ? <CheckCircle2 aria-hidden="true" style={{ width: 16, height: 16, color: "var(--ds-success, #16a34a)" }} /> : <Circle aria-hidden="true" style={{ width: 16, height: 16, color: "var(--ds-muted)" }} />}
                              <Link href={`/problems/${item.problem.slug}`} className="font-medium text-[var(--ds-accent)] hover:underline">{item.problem.title}</Link>
                              <span className="ds-stamp">{item.problem.difficulty}</span>
                              {item.required ? <span className="ds-stamp ds-stamp-accent">Bắt buộc</span> : <span className="ds-stamp">Tùy chọn</span>}
                              {ac && <span className="ds-stamp ds-stamp-success">Đã AC</span>}
                              {manual && !ac && <span className="ds-stamp">Đã đánh dấu</span>}
                            </div>
                            {item.note && <p className="text-xs text-[var(--ds-muted)]" style={{ margin: "0.25rem 0 0 1.5rem" }}>{item.note}</p>}
                          </div>
                          <div className="ds-toolbar">
                            <Link href={`/problems/${item.problem.slug}`} className="ds-btn ds-btn-sm">Mở bài <ExternalLink aria-hidden="true" /></Link>
                            {user && <StudyProgressToggle assignmentProblemId={item.id} initialDone={manual} disabled={ac} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {canViewReport && (
        <section className="ds-panel">
          <div className="ds-panel-header">
            <h2>Báo cáo tiến độ (học sinh)</h2>
            <span className="ds-badge">{allStudents.length} học sinh</span>
          </div>
          {allStudents.length === 0 ? (
            <p className="text-[var(--ds-muted)]">Chưa có học sinh.</p>
          ) : (
            <div className="ds-table-wrap" tabIndex={0} role="region" aria-label="Báo cáo tiến độ học sinh">
              <table className="ds-table">
                <thead><tr><th>Học sinh</th><th>Hoàn thành</th><th>Tiến độ</th></tr></thead>
                <tbody>
                  {allStudents.map((s) => {
                    const done = track.assignments.reduce((sum, a) => sum + a.problems.filter((p) => (manualByUser.get(s.id)?.has(p.id)) || (acByUser.get(s.id)?.has(p.problemId))).length, 0);
                    const pct = totalProblems > 0 ? Math.round((done / totalProblems) * 100) : 0;
                    return (
                      <tr key={s.id}>
                        <td>{s.displayName} <span className="text-xs text-[var(--ds-muted)]">@{s.username}</span></td>
                        <td>{done}/{totalProblems}</td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <div style={{ flex: 1, height: 8, background: "var(--ds-surface-2)", borderRadius: 999, overflow: "hidden", minWidth: 80 }}>
                              <div style={{ width: `${pct}%`, height: "100%", background: "var(--ds-accent)" }} />
                            </div>
                            <span className="ds-mono text-xs">{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-xs text-[var(--ds-muted)]" style={{ marginTop: "0.75rem" }}>
            Tiến độ được tính từ bản ghi hoàn thành thủ công và bài nộp AC hiện có (không tính trùng).
          </p>
        </section>
      )}
    </div>
  );
}
