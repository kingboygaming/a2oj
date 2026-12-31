"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CodeXml,
  FileInput,
  Lock,
  Play,
  Target,
  Terminal,
  Ticket,
} from "lucide-react";
import { CodeEditor, defaultSource } from "./CodeEditor";
import { VerdictBadge } from "./VerdictBadge";
import { EditorSettingsPanel } from "./EditorSettingsPanel";
import { TetSubmissionCelebration } from "./TetAcCelebration";
import { playSound } from "@/lib/sound";

type Language = "CPP" | "PYTHON";
type Sample = { id: string; label: string; input: string; output: string };
type LocalRun = {
  verdict: "OK" | "WA" | "TLE" | "RTE" | "CE";
  output: string;
  error: string;
  timeMs: number;
};
type SampleRun = { sampleId: string; result: LocalRun };
type DraftSnapshot = { source: string; error: string };
const draftListeners = new Map<string, Set<() => void>>();
const memoryDrafts = new Map<string, string>();
const draftSnapshots = new Map<string, DraftSnapshot>();

export function SubmitPanel({
  problemId,
  userId,
  loggedIn,
  contestId,
  practiceContestId,
  samples,
  judgeType,
  ioMode,
  inputFile,
  outputFile,
}: {
  problemId: string;
  userId: string;
  loggedIn: boolean;
  contestId?: string;
  practiceContestId?: string;
  samples: Sample[];
  judgeType?: string | null;
  ioMode?: string | null;
  inputFile?: string | null;
  outputFile?: string | null;
}) {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("CPP");
  const [selectedSample, setSelectedSample] = useState(samples[0]?.id ?? "custom");
  const [input, setInput] = useState(samples[0]?.input ?? "");
  const [pending, setPending] = useState(false);
  const [runPending, setRunPending] = useState(false);
  const [runAllPending, setRunAllPending] = useState(false);
  const [runResult, setRunResult] = useState<LocalRun | null>(null);
  const [sampleRunResults, setSampleRunResults] = useState<SampleRun[] | null>(null);
  const [result, setResult] = useState<{
    id: string;
    verdict: string;
    score: number;
    timeMs: number | null;
    log: string;
    gachaReward?: { rewardType: string; ticketsAwarded: number; card: { name: string; rarity: string } | null } | null;
  } | null>(null);
  const [error, setError] = useState("");

  const pendingSubmissionId = result?.id;
  const pendingSubmissionVerdict = result?.verdict;
  useEffect(() => {
    if (
      !pendingSubmissionId ||
      !pendingSubmissionVerdict ||
      !["QUEUED", "RUNNING"].includes(pendingSubmissionVerdict)
    ) return;

    let active = true;
    let inFlight = false;
    const checkStatus = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const response = await fetch(`/api/submissions/${pendingSubmissionId}`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = await response.json();
        if (!active) return;
        setResult((current) => current?.id === pendingSubmissionId
          ? {
              id: current.id,
              verdict: data.verdict,
              score: data.score,
              timeMs: data.timeMs,
              log: data.log ?? current.log,
              gachaReward: data.gachaReward ?? current.gachaReward,
            }
          : current);
        if (!["QUEUED", "RUNNING"].includes(data.verdict)) {
          if (data.verdict === "AC") playSound("ac");
          else if (data.verdict === "WA") playSound("wa");
          else if (data.verdict === "CE") playSound("ce");
          else if (data.verdict === "TLE") playSound("tle");
          router.refresh();
        }
      } catch {
        // Retry on the next polling interval.
      } finally {
        inFlight = false;
      }
    };

    void checkStatus();
    const timer = window.setInterval(checkStatus, 2000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [pendingSubmissionId, pendingSubmissionVerdict, router]);

  const draftKey = getDraftKey(userId, problemId, language);
  const subscribe = useCallback(
    (listener: () => void) => subscribeToDraft(draftKey, listener),
    [draftKey],
  );
  const getSnapshot = useCallback(() => getDraftSnapshot(draftKey, language), [draftKey, language]);
  const getServerSnapshot = useCallback(
    () => makeDraftSnapshot(`server:${language}`, defaultSource(language), ""),
    [language],
  );
  const draft = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const source = draft.source;

  function changeLanguage(next: Language) {
    setLanguage(next);
    setRunResult(null);
    setSampleRunResults(null);
  }

  function changeSample(sampleId: string) {
    setSelectedSample(sampleId);
    const sample = samples.find((item) => item.id === sampleId);
    if (sample) setInput(sample.input);
    setRunResult(null);
    setSampleRunResults(null);
  }

  async function runCode() {
    setRunPending(true);
    setError("");
    setRunResult(null);
    setSampleRunResults(null);
    try {
      const res = await fetch("/api/ide/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId, language, source, input }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Chạy thử thất bại.");
        return;
      }
      setRunResult(data);
    } catch {
      setError("Không thể kết nối để chạy thử.");
    } finally {
      setRunPending(false);
    }
  }

  async function runAllSamples() {
    setRunAllPending(true);
    setError("");
    setRunResult(null);
    setSampleRunResults(null);
    try {
      const res = await fetch("/api/ide/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId, language, source, input: "", allSamples: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Chạy sample thất bại.");
        return;
      }
      setSampleRunResults(data.results);
    } catch {
      setError("Không thể kết nối để chạy tất cả sample.");
    } finally {
      setRunAllPending(false);
    }
  }

  async function submit() {
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId, language, source, contestId, practiceContestId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Nộp bài thất bại.");
        return;
      }
      setResult(data);
      if (data?.verdict === "AC") playSound("ac");
      else if (data?.verdict === "WA") playSound("wa");
      else if (data?.verdict === "CE") playSound("ce");
      else if (data?.verdict === "TLE") playSound("tle");
      router.refresh();
    } catch {
      setError("Không thể kết nối để nộp bài.");
    } finally {
      setPending(false);
    }
  }

  if (!loggedIn) {
    return (
      <aside className="ds-panel ds-panel-body">
        <div className="ds-empty">
          <span className="ds-empty-mark">
            <Lock aria-hidden="true" />
          </span>
          <p>Đăng nhập để mở editor và nộp bài.</p>
          <Link href="/login" className="ds-btn ds-btn-secondary ds-btn-sm mt-2">
            Đến trang đăng nhập
          </Link>
        </div>
      </aside>
    );
  }

  return (
    <aside className="ds-panel min-w-0">
      <div className="ds-panel-header">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-border)] bg-[var(--ds-accent-soft)] text-[var(--ds-accent)]">
            <CodeXml aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2>Live IDE</h2>
              <span className="ds-badge ds-badge-success">
                <span className="ds-badge-dot" />
                Sẵn sàng
              </span>
            </div>
            <p className="ds-page-subtitle mt-0.5">
              Viết code, chạy thử input hoặc kiểm tra toàn bộ sample
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <EditorSettingsPanel />
          <label className="flex items-center gap-2 text-xs text-[var(--ds-muted)]">
            Ngôn ngữ
            <select
              value={language}
              onChange={(e) => changeLanguage(e.target.value as Language)}
              className="ds-select w-auto min-h-9 text-xs"
            >
              <option value="CPP">C++17</option>
              <option value="PYTHON">Python 3</option>
            </select>
          </label>
        </div>
      </div>

      {judgeType === "HEURISTIC" && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ds-border)] bg-[var(--ds-surface-2)] px-4 py-2.5 text-xs text-[var(--ds-muted)]">
          <div className="flex items-center gap-2">
            <Target aria-hidden="true" className="size-4 text-[var(--ds-accent)]" />
            <span className="font-semibold text-[var(--ds-text)]">Chấm Heuristic:</span>
            <span>Bài tập tính điểm theo độ lệch xấp xỉ so với kết quả mẫu cho từng test.</span>
          </div>
          <span className="ds-badge ds-badge-info">Có điểm thành phần</span>
        </div>
      )}

      {judgeType === "INTERACTIVE" && (
        <div className="border-b border-[var(--ds-border)] bg-[var(--ds-surface-2)] px-4 py-2.5 text-xs text-[var(--ds-muted)]">
          <div className="flex items-center gap-2">
            <Terminal aria-hidden="true" className="size-4 text-[var(--ds-info)]" />
            <span><strong className="text-[var(--ds-text)]">Interactive judge:</strong>{" "}
            contestant và interactor chạy đồng thời; kết quả do interactor xác định, không so sánh output thông thường.</span>
          </div>
        </div>
      )}

      {ioMode === "FILE" && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ds-border)] bg-[var(--ds-surface-2)] px-4 py-2.5 text-xs text-[var(--ds-muted)]">
          <div className="flex items-center gap-2">
            <FileInput aria-hidden="true" className="size-4 text-[var(--ds-warning)]" />
            <span className="font-semibold text-[var(--ds-text)]">Chấm File I/O:</span>
            <span>
              Đọc từ{" "}
              <code className="ds-kbd">{inputFile || "INPUT.INP"}</code>
              {", ghi ra "}
              <code className="ds-kbd">{outputFile || "OUTPUT.OUT"}</code>
            </span>
          </div>
          <span className="ds-badge ds-badge-warning">File I/O</span>
        </div>
      )}

      <div className="ds-panel-body">
        <section className="overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-surface-2)]">
          <div className="flex items-center justify-between border-b border-[var(--ds-border)] bg-[var(--ds-bg-raised)] px-3 py-2.5">
            <div className="flex items-center gap-2">
              <CodeXml aria-hidden="true" className="size-4 text-[var(--ds-accent)]" />
              <span className="ds-mono text-xs font-medium text-[var(--ds-text)]">
                {language === "CPP" ? "main.cpp" : "main.py"}
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-[var(--ds-muted)]">
              Mã nguồn
            </span>
          </div>
        <CodeEditor
          language={language}
          value={source}
          onChange={(value) => {
            try {
              saveDraft(draftKey, value);
              setError("");
            } catch {
              setError("Không thể lưu code nháp trên trình duyệt.");
            }
            setRunResult(null);
            setSampleRunResults(null);
          }}
        />
        </section>
        <div className="mt-4 grid gap-3 xl:grid-cols-2">
          <section className="min-w-0 overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-surface-2)]">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--ds-border)] bg-[var(--ds-bg-raised)] px-3 py-2.5">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--ds-muted)]">
                <Terminal aria-hidden="true" className="size-4 text-[var(--ds-accent)]" />
                Input
              </h3>
              <select
                aria-label="Chọn input mẫu"
                value={selectedSample}
                onChange={(event) => changeSample(event.target.value)}
                className="ds-select max-w-48 min-h-8 px-2 py-1 text-xs"
              >
                {samples.map((sample, index) => (
                  <option key={sample.id} value={sample.id}>
                    {sample.label || `Sample ${index + 1}`}
                  </option>
                ))}
                <option value="custom">Tự nhập input</option>
              </select>
            </div>
            <textarea
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                setSelectedSample("custom");
                setRunResult(null);
                setSampleRunResults(null);
              }}
              aria-label="Dữ liệu đầu vào"
              spellCheck={false}
              className="min-h-36 w-full resize-y bg-transparent p-3 font-mono text-xs leading-5 text-[var(--ds-text)] outline-none placeholder:text-[var(--ds-muted)] focus:ring-0"
              placeholder="Nhập dữ liệu đầu vào..."
            />
            {selectedSample !== "custom" &&
              samples.find((sample) => sample.id === selectedSample) && (
                <p className="border-t border-[var(--ds-border)] px-3 py-2 text-[11px] text-[var(--ds-muted)]">
                  Input mẫu. Có thể sửa để chạy dữ liệu riêng.
                </p>
              )}
          </section>
          <section className="min-w-0 overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-surface-2)]">
            <h3 className="flex items-center gap-2 border-b border-[var(--ds-border)] bg-[var(--ds-bg-raised)] px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--ds-muted)]">
              <Terminal aria-hidden="true" className="size-4 text-[var(--ds-success)]" />
              Output
            </h3>
            <div
              aria-live="polite"
              className={`min-h-36 overflow-auto whitespace-pre-wrap p-3 font-mono text-xs leading-5 ${
                runResult?.verdict === "CE"
                  ? "text-[var(--ds-danger)]"
                  : "text-[var(--ds-text)]"
              }`}
            >
              {runPending
                ? "Đang biên dịch và chạy..."
                : runResult
                  ? runResult.verdict === "CE"
                    ? `Lỗi biên dịch (CE)\n\n${runResult.error || "Không có thông báo lỗi từ compiler."}`
                    : runResult.output || "(Không có output)"
                  : "Output sẽ hiển thị ở đây sau khi chạy thử."}
            </div>
            {runResult && (
              <p
                className={`border-t border-[var(--ds-border)] px-3 py-2 text-[11px] ${
                  runResult.verdict === "OK" ? "text-[var(--ds-success)]" : "text-[var(--ds-danger)]"
                }`}
              >
                <span className={runResult.verdict === "OK" ? "verdict-fx verdict-fx-ac inline-block" : runResult.verdict === "WA" ? "verdict-fx verdict-fx-wa inline-block" : "inline-block"}>{runResult.verdict}</span> · {runResult.timeMs} ms
              </p>
            )}
            {runResult?.error && runResult.verdict !== "CE" && (
              <pre className="max-h-24 overflow-auto whitespace-pre-wrap border-t border-[var(--ds-border)] bg-[color-mix(in_srgb,var(--ds-danger)_8%,transparent)] px-3 py-2 text-xs text-[var(--ds-danger)]">
                {runResult.error}
              </pre>
            )}
            {runResult &&
            selectedSample !== "custom" &&
            samples.find((sample) => sample.id === selectedSample) && (
              <div className="mt-3 border-t border-[var(--ds-border)] pt-2 px-3 pb-3">
                {judgeType === "INTERACTIVE" ? (
                  <p className="text-xs font-medium text-[var(--ds-muted)]">
                    Kết quả phiên tương tác: {runResult.verdict === "OK" ? "Interactor chấp nhận" : runResult.verdict === "WA" ? "Interactor từ chối" : runResult.verdict}
                  </p>
                ) : (
                  <>
                    <p className="text-xs font-medium text-[var(--ds-muted)]">Output mong đợi</p>
                    <pre className="mt-1 max-h-24 overflow-auto whitespace-pre-wrap text-xs text-[var(--ds-text)]">
                      {samples.find((sample) => sample.id === selectedSample)?.output}
                    </pre>
                  </>
                )}
                {judgeType !== "INTERACTIVE" && runResult.verdict === "OK" && (
                  <p
                    className={`mt-1 text-xs ${
                      normalizeOutput(runResult.output) ===
                      normalizeOutput(
                        samples.find((sample) => sample.id === selectedSample)?.output ?? "",
                      )
                        ? "text-[var(--ds-success)]"
                        : "text-[var(--ds-warning)]"
                    }`}
                  >
                    {normalizeOutput(runResult.output) ===
                    normalizeOutput(
                      samples.find((sample) => sample.id === selectedSample)?.output ?? "",
                    )
                      ? "Output khớp sample"
                      : "Output chưa khớp sample"}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
        {runAllPending && (
          <p role="status" className="mt-3 text-xs text-[var(--ds-muted)]">
          Đang biên dịch và chạy lần lượt {samples.length} sample...
          </p>
        )}
        {sampleRunResults && (
          <section className="mt-4 space-y-3" aria-live="polite">
          <h3 className="text-sm font-medium text-[var(--ds-text)]">
            Kết quả:{" "}
            {
              sampleRunResults.filter((item) => {
                const sample = samples.find((candidate) => candidate.id === item.sampleId);
                return judgeType === "INTERACTIVE"
                  ? item.result.verdict === "OK"
                  : item.result.verdict === "OK" &&
                      sample !== undefined &&
                      normalizeOutput(item.result.output) === normalizeOutput(sample.output);
              }).length
            }/{sampleRunResults.length} sample khớp
          </h3>
          {sampleRunResults.map(({ sampleId, result: sampleResult }, index) => {
            const sample = samples.find((item) => item.id === sampleId);
            const matched = judgeType === "INTERACTIVE"
              ? sampleResult.verdict === "OK"
              : sampleResult.verdict === "OK" &&
                sample !== undefined &&
                normalizeOutput(sampleResult.output) === normalizeOutput(sample.output);
            return (
              <article
                key={sampleId}
                className="rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-surface-2)] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <h4 className="font-medium text-[var(--ds-text)]">{sample?.label || `Sample ${index + 1}`}</h4>
                  <span className={matched ? "text-[var(--ds-success)]" : "text-[var(--ds-danger)]"}>
                    <span className={sampleResult.verdict === "OK" ? "verdict-fx verdict-fx-ac inline-block" : sampleResult.verdict === "WA" ? "verdict-fx verdict-fx-wa inline-block" : "inline-block"}>{sampleResult.verdict}</span> · {sampleResult.timeMs} ms
                    {sampleResult.verdict === "OK"
                      ? matched
                        ? judgeType === "INTERACTIVE" ? " · Interactor chấp nhận" : " · Khớp output"
                        : judgeType === "INTERACTIVE" ? " · Interactor từ chối" : " · Chưa khớp output"
                      : ""}
                  </span>
                </div>
                {judgeType !== "INTERACTIVE" && (
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div>
                    <p className="mb-1 text-[10px] uppercase text-[var(--ds-muted)]">Output của bạn</p>
                    <pre className="max-h-32 overflow-auto whitespace-pre-wrap text-xs text-[var(--ds-text)]">
                      {sampleResult.output || "(Không có output)"}
                    </pre>
                  </div>
                  <div>
                    <p className="mb-1 text-[10px] uppercase text-[var(--ds-muted)]">Output mong đợi</p>
                    <pre className="max-h-32 overflow-auto whitespace-pre-wrap text-xs text-[var(--ds-text)]">
                      {sample?.output ?? ""}
                    </pre>
                  </div>
                  </div>
                )}
                {sampleResult.error && (
                  <pre className="mt-2 max-h-24 overflow-auto whitespace-pre-wrap text-xs text-[var(--ds-danger)]">
                    {sampleResult.error}
                  </pre>
                )}
              </article>
            );
          })}
          </section>
        )}
        {error && (
          <p role="alert" className="mt-3 rounded-[var(--ds-radius-sm)] border border-[color-mix(in_srgb,var(--ds-danger)_35%,transparent)] bg-[color-mix(in_srgb,var(--ds-danger)_10%,transparent)] p-2 text-sm text-[var(--ds-danger)]">
            {error}
          </p>
        )}
        {draft.error && (
          <p role="alert" className="mt-3 rounded-[var(--ds-radius-sm)] border border-[color-mix(in_srgb,var(--ds-warning)_35%,transparent)] bg-[color-mix(in_srgb,var(--ds-warning)_10%,transparent)] p-2 text-sm text-[var(--ds-warning)]">
            {draft.error}
          </p>
        )}
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={runCode}
            disabled={runPending || runAllPending || pending}
            className="ds-btn ds-btn-secondary disabled:opacity-50"
          >
            <Play aria-hidden="true" />
            {runPending ? "Đang chạy..." : "Chạy thử"}
          </button>
          {samples.length > 0 && (
            <button
              type="button"
              onClick={runAllSamples}
              disabled={runPending || runAllPending || pending}
              className="ds-btn ds-btn-secondary disabled:opacity-50"
            >
              <Play aria-hidden="true" />
              {runAllPending ? "Đang chạy sample..." : `Chạy tất cả sample (${samples.length})`}
            </button>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={pending || runPending || runAllPending}
            className="ds-btn ds-btn-primary disabled:opacity-50"
          >
            {pending ? "Đang chấm..." : "Nộp bài"}
          </button>
        </div>
      {result && (
        <div className="mt-3 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-surface-2)] p-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <VerdictBadge verdict={result.verdict} />
            <span className="ds-mono text-xs text-[var(--ds-muted)]">
              {result.score} điểm · {result.timeMs ?? 0} ms
            </span>
          </div>
          {["AC", "PAC", "PARTIAL", "WA"].includes(result.verdict) && (
            <TetSubmissionCelebration key={result.id} verdict={result.verdict} />
          )}
          {["QUEUED", "RUNNING"].includes(result.verdict) ? (
            <p role="status" className="mt-2 text-xs text-[var(--ds-muted)]">
              {result.verdict === "QUEUED" ? "Đang chờ đến lượt chấm..." : "Đang chấm bài..."}
            </p>
          ) : (
            <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-xs text-[var(--ds-muted)]">
              {result.log}
            </pre>
          )}
          {result.gachaReward && (
            <p className="mt-2 flex items-center gap-2 rounded-[var(--ds-radius-sm)] border border-[color-mix(in_srgb,var(--ds-warning)_35%,transparent)] bg-[color-mix(in_srgb,var(--ds-warning)_10%,transparent)] px-2.5 py-2 text-xs font-medium text-[var(--ds-warning)]">
              <Ticket aria-hidden="true" className="size-4 shrink-0" />
              <span>Nhận {result.gachaReward.ticketsAwarded} lượt gacha
              {result.gachaReward.card ? ` và thẻ đặc biệt ${result.gachaReward.card.name}!` : "."}</span>
            </p>
          )}
          <Link href={`/submissions/${result.id}`} className="mt-2 inline-block text-xs font-medium text-[var(--ds-accent)] hover:underline">
            Chi tiết submission
          </Link>
        </div>
      )}
      </div>
    </aside>
  );
}

function getDraftKey(userId: string, problemId: string, language: Language) {
  return `a2oj:draft:${encodeURIComponent(userId)}:${encodeURIComponent(problemId)}:${language}`;
}

function subscribeToDraft(key: string, listener: () => void) {
  const listeners = draftListeners.get(key) ?? new Set<() => void>();
  listeners.add(listener);
  draftListeners.set(key, listeners);

  function onStorageChange(event: StorageEvent) {
    if (event.key === key) {
      if (event.newValue === null) memoryDrafts.delete(key);
      else memoryDrafts.set(key, event.newValue);
      listener();
    } else if (event.key === null) {
      memoryDrafts.delete(key);
      listener();
    }
  }
  window.addEventListener("storage", onStorageChange);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) draftListeners.delete(key);
    window.removeEventListener("storage", onStorageChange);
  };
}

function getDraftSnapshot(key: string, language: Language): DraftSnapshot {
  if (typeof window === "undefined") {
    return makeDraftSnapshot(key, defaultSource(language), "");
  }
  const memoryDraft = memoryDrafts.get(key);
  try {
    const saved = window.localStorage.getItem(key);
    return makeDraftSnapshot(key, saved ?? memoryDraft ?? defaultSource(language), "");
  } catch {
    return makeDraftSnapshot(
      key,
      memoryDraft ?? defaultSource(language),
      "Không thể đọc code nháp đã lưu; thay đổi mới sẽ chỉ được giữ trong phiên hiện tại nếu trình duyệt chặn lưu trữ.",
    );
  }
}

function makeDraftSnapshot(key: string, source: string, error: string): DraftSnapshot {
  const current = draftSnapshots.get(key);
  if (current?.source === source && current.error === error) return current;
  const snapshot = { source, error };
  draftSnapshots.set(key, snapshot);
  return snapshot;
}

function saveDraft(key: string, source: string) {
  memoryDrafts.set(key, source);
  try {
    window.localStorage.setItem(key, source);
  } finally {
    for (const listener of draftListeners.get(key) ?? []) listener();
  }
}

function normalizeOutput(value: string) {
  return value.replace(/\r\n/g, "\n").trimEnd();
}
