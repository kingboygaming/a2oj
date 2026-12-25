"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Problem = { id: string; slug: string; title: string; difficulty: string };
type Contest = { id: string; slug: string; title: string };
type AssignmentProblem = { id: string; problemId: string; order: number; required: boolean; note: string; problem: { id: string; slug: string; title: string } };
type Assignment = { id: string; title: string; weekNumber: number | null; startsAt: string | Date | null; endsAt: string | Date | null; published: boolean; contestId: string | null; contest: { id: string; title: string } | null; problems: AssignmentProblem[] };
type Track = { id: string; slug: string; title: string; description: string; audience: string; published: boolean; assignments: Assignment[] };

async function api(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || "Request failed");
  return data;
}

export function StudyManager({ initialTracks, problems, contests }: { initialTracks: Track[]; problems: Problem[]; contests: Contest[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState("");
  const [published, setPublished] = useState(false);

  function run(fn: () => Promise<void>) {
    setErr(null); setMsg(null);
    startTransition(async () => {
      try { await fn(); router.refresh(); } catch (e) { setErr(e instanceof Error ? e.message : "Lỗi"); }
    });
  }

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      {err && <div className="ds-panel" style={{ borderColor: "var(--ds-danger, #dc2626)" }}>{err}</div>}
      {msg && <div className="ds-panel">{msg}</div>}

      <section className="ds-panel">
        <div className="ds-panel-header"><h2>Tạo lộ trình mới</h2></div>
        <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          <label style={{ display: "grid", gap: "0.35rem" }}><span className="ds-label">Tiêu đề</span><input className="ds-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Ôn tập Học kỳ 2 - C++ cơ bản" /></label>
          <label style={{ display: "grid", gap: "0.35rem" }}><span className="ds-label">Slug (tùy chọn)</span><input className="ds-input" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="on-tap-hk2" /></label>
          <label style={{ display: "grid", gap: "0.35rem" }}><span className="ds-label">Đối tượng</span><input className="ds-input" value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Lớp 10 / Câu lạc bộ..." /></label>
        </div>
        <label style={{ display: "grid", gap: "0.35rem", marginTop: "0.75rem" }}><span className="ds-label">Mô tả</span><textarea className="ds-input" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} /></label>
        <label style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.75rem" }}><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} /><span className="ds-label" style={{ margin: 0 }}>Published</span></label>
        <div className="ds-toolbar" style={{ marginTop: "0.75rem" }}>
          <button className="ds-btn ds-btn-primary" disabled={pending || !title.trim()} onClick={() => run(async () => {
            await api("/api/study/tracks", "POST", { title, slug, description, audience, published });
            setTitle(""); setSlug(""); setDescription(""); setAudience(""); setPublished(false); setMsg("Đã tạo lộ trình.");
          })}>Tạo lộ trình</button>
        </div>
      </section>

      {initialTracks.map((track) => (
        <TrackCard key={track.id} track={track} problems={problems} contests={contests} pending={pending} run={run} />
      ))}
    </div>
  );
}

function TrackCard({ track, problems, contests, pending, run }: { track: Track; problems: Problem[]; contests: Contest[]; pending: boolean; run: (fn: () => Promise<void>) => void }) {
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [weekNumber, setWeekNumber] = useState("");
  const [contestId, setContestId] = useState("");
  return (
    <section className="ds-panel">
      <div className="ds-panel-header" style={{ gap: "0.75rem", flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0 }}>{track.title} <span className="text-xs text-[var(--ds-muted)]">/{track.slug}</span></h2>
          <p className="text-xs text-[var(--ds-muted)]" style={{ margin: "0.25rem 0 0" }}>{track.description || "Không có mô tả"} {track.audience ? `• ${track.audience}` : ""}</p>
        </div>
        <div className="ds-toolbar">
          <span className={track.published ? "ds-stamp ds-stamp-success" : "ds-stamp"}>{track.published ? "Published" : "Draft"}</span>
          <button className="ds-btn ds-btn-sm" disabled={pending} onClick={() => run(async () => { await api(`/api/study/tracks/${track.id}`, "PATCH", { published: !track.published }); })}>{track.published ? "Unpublish" : "Publish"}</button>
          <button className="ds-btn ds-btn-sm ds-btn-danger" disabled={pending} onClick={() => { if (confirm("Xóa lộ trình này?")) run(async () => { await api(`/api/study/tracks/${track.id}`, "DELETE"); }); }}>Xóa</button>
        </div>
      </div>

      <div className="ds-panel" style={{ padding: "0.75rem", marginBottom: "0.75rem" }}>
        <div className="ds-label" style={{ marginBottom: "0.5rem" }}>Thêm nhiệm vụ tuần</div>
        <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <input className="ds-input" value={assignmentTitle} onChange={(e) => setAssignmentTitle(e.target.value)} placeholder="VD: Tuần 1 - Mảng & vòng lặp" />
          <input className="ds-input" value={weekNumber} onChange={(e) => setWeekNumber(e.target.value)} placeholder="Tuần số (tùy chọn)" type="number" />
          <select className="ds-input" value={contestId} onChange={(e) => setContestId(e.target.value)}>
            <option value="">Không gắn contest</option>
            {contests.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <button className="ds-btn ds-btn-primary" disabled={pending || !assignmentTitle.trim()} onClick={() => run(async () => {
            await api("/api/study/assignments", "POST", { trackId: track.id, title: assignmentTitle, weekNumber: weekNumber ? Number(weekNumber) : null, contestId: contestId || null, published: true });
            setAssignmentTitle(""); setWeekNumber(""); setContestId("");
          })}>Thêm nhiệm vụ</button>
        </div>
      </div>

      <div style={{ display: "grid", gap: "0.75rem" }}>
        {track.assignments.length === 0 && <p className="text-[var(--ds-muted)]">Chưa có nhiệm vụ.</p>}
        {track.assignments.map((a) => (
          <AssignmentCard key={a.id} assignment={a} problems={problems} pending={pending} run={run} />
        ))}
      </div>
    </section>
  );
}

function AssignmentCard({ assignment, problems, pending, run }: { assignment: Assignment; problems: Problem[]; pending: boolean; run: (fn: () => Promise<void>) => void }) {
  const [problemId, setProblemId] = useState(problems[0]?.id || "");
  const [note, setNote] = useState("");
  const available = problems.filter((p) => !assignment.problems.some((ap) => ap.problemId === p.id));
  return (
    <div className="ds-panel" style={{ padding: "0.75rem" }}>
      <div className="ds-panel-header" style={{ gap: "0.5rem", flexWrap: "wrap" }}>
        <div>
          <strong>{assignment.title}</strong>
          <div className="text-xs text-[var(--ds-muted)]">
            {assignment.weekNumber != null ? `Tuần ${assignment.weekNumber}` : "Không có tuần"} {assignment.contest ? `• Contest: ${assignment.contest.title}` : ""}
          </div>
        </div>
        <button className="ds-btn ds-btn-sm ds-btn-danger" disabled={pending} onClick={() => { if (confirm("Xóa nhiệm vụ này?")) run(async () => { await api(`/api/study/assignments/${assignment.id}`, "DELETE"); }); }}>Xóa nhiệm vụ</button>
      </div>
      <div style={{ display: "grid", gap: "0.4rem", marginBottom: "0.75rem" }}>
        {assignment.problems.map((p) => (
          <div key={p.id} style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
            <span>{p.problem.title} <span className="text-xs text-[var(--ds-muted)]">({p.problem.slug})</span> {p.note ? <span className="text-xs text-[var(--ds-muted)]">— {p.note}</span> : null}</span>
            <button className="ds-btn ds-btn-sm" disabled={pending} onClick={() => run(async () => { await api(`/api/study/assignment-problems/${p.id}`, "DELETE"); })}>Gỡ</button>
          </div>
        ))}
        {assignment.problems.length === 0 && <p className="text-xs text-[var(--ds-muted)]">Chưa có bài tập.</p>}
      </div>
      <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "minmax(180px,2fr) minmax(140px,1fr) auto" }}>
        <select className="ds-input" value={problemId} onChange={(e) => setProblemId(e.target.value)}>
          <option value="">Chọn bài tập...</option>
          {available.map((p) => <option key={p.id} value={p.id}>{p.title} ({p.slug})</option>)}
        </select>
        <input className="ds-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú (tùy chọn)" />
        <button className="ds-btn ds-btn-sm ds-btn-primary" disabled={pending || !problemId} onClick={() => run(async () => {
          await api(`/api/study/assignments/${assignment.id}/problems`, "POST", { problemId, note, required: true, order: assignment.problems.length });
          setNote("");
        })}>Gắn bài</button>
      </div>
    </div>
  );
}
