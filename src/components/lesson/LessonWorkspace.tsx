"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LessonPreview } from "./LessonPreview";
import { PublishBar, type PublishPayload } from "./PublishBar";
import { SectionLedger } from "./SectionLedger";
import { ValidationReport } from "./ValidationReport";
import {
  clearRecovery,
  getSampleTests,
  NoticeBanner,
  normalizeStatus,
  readApiJson,
  readRecovery,
  toApiFailure,
  writeRecovery,
  type ApiFailure,
  type CurrentUser,
  type LessonConfig,
  type LessonContent,
  type LessonDraftDetail,
  type LessonLanguage,
  type LessonSampleTest,
  type RegenerateSection,
  type ValidationReport as ReportData,
  type ValidationStatus,
} from "./types";

function pickField(data: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (data[key] !== undefined) return data[key];
  }
  return undefined;
}

function asContent(value: unknown): LessonContent {
  return value && typeof value === "object" ? (value as LessonContent) : {};
}

export function LessonWorkspace({
  draft,
  user,
  config,
  initialDirty = false,
  detachedCopy = false,
  onPublished,
  onCreateNewDraft,
}: {
  draft: LessonDraftDetail;
  user: CurrentUser | null;
  config: LessonConfig | null;
  initialDirty?: boolean;
  detachedCopy?: boolean;
  onPublished?: (problemId: string | null, validationStatus: ValidationStatus) => void;
  onCreateNewDraft?: (content: LessonContent, sampleTests: LessonSampleTest[]) => Promise<string | null>;
}) {
  const draftId = draft.id;
  const [content, setContent] = useState<LessonContent>(asContent(draft.content));
  const [sampleTests, setSampleTests] = useState<LessonSampleTest[]>(getSampleTests(draft.sampleTests));
  const [hiddenTestCount, setHiddenTestCount] = useState(Number(draft.hiddenTestCount ?? 0));
  const [validationStatus, setValidationStatus] = useState<ValidationStatus>(normalizeStatus(draft.validationStatus));
  const [validationReport, setValidationReport] = useState<ReportData | null>(draft.validationReport ?? null);
  const [status, setStatus] = useState<string>(String(draft.status ?? "DRAFT"));
  const [problemId, setProblemId] = useState<string | null>(draft.problemId ?? null);
  const [dirty, setDirty] = useState(initialDirty);
  const [manualEdits, setManualEdits] = useState<Partial<Record<RegenerateSection, boolean>>>({});
  const [responsible, setResponsible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [regeneratingSection, setRegeneratingSection] = useState<RegenerateSection | null>(null);
  const [actionError, setActionError] = useState<ApiFailure | null>(null);
  const [publishError, setPublishError] = useState<ApiFailure | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [recovery, setRecovery] = useState<{ content?: LessonContent; sampleTests?: LessonSampleTest[] } | null>(null);
  const latestRef = useRef({ content, sampleTests, dirty, saving, draftId });

  useEffect(() => {
    latestRef.current = { content, sampleTests, dirty, saving, draftId };
  }, [content, sampleTests, dirty, saving, draftId]);

  useEffect(() => {
    if (!draftId) return;
    const timer = setTimeout(() => {
      const saved = readRecovery(draftId);
      if (saved && (saved.content || saved.sampleTests)) setRecovery(saved);
    }, 0);
    return () => clearTimeout(timer);
  }, [draftId]);

  useEffect(() => {
    if (!draftId || !dirty) return;
    writeRecovery(draftId, { content, sampleTests });
  }, [draftId, dirty, content, sampleTests]);

  const saveDraft = useCallback(async () => {
    const current = latestRef.current;
    if (current.saving) return;
    setActionError(null);
    setSaving(true);
    try {
      if (current.draftId && !detachedCopy) {
        const res = await fetch(`/api/lessons/${encodeURIComponent(current.draftId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: current.content, sampleTests: current.sampleTests }),
        });
        const body = await readApiJson(res);
        if (!res.ok) {
          setActionError(toApiFailure(res, body));
          return;
        }
        if (body.validationStatus !== undefined) setValidationStatus(normalizeStatus(body.validationStatus));
        if (body.validationReport && typeof body.validationReport === "object") {
          setValidationReport(body.validationReport as ReportData);
        }
        if (body.hiddenTestCount !== undefined) setHiddenTestCount(Number(body.hiddenTestCount));
        clearRecovery(current.draftId);
        setRecovery(null);
        setDirty(false);
        setBanner("Đã lưu bản nháp lên máy chủ.");
      } else if (onCreateNewDraft) {
        const newId = await onCreateNewDraft(current.content, current.sampleTests);
        if (newId) setBanner(`Đã tạo bản nháp mới #${newId} từ nội dung hiện tại.`);
      }
    } catch {
      setActionError({
        code: "NETWORK_ERROR",
        message: "Không lưu được bản nháp. Bản chỉnh sửa vẫn được dự phòng trong trình duyệt.",
        status: 0,
      });
    } finally {
      setSaving(false);
    }
  }, [detachedCopy, onCreateNewDraft]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveDraft();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [saveDraft]);

  function markDirty() {
    setDirty(true);
    setBanner(null);
  }

  function markManualEdit(section: RegenerateSection) {
    setManualEdits((prev) => ({ ...prev, [section]: true }));
    // Chỉnh tay luôn đặt lại trạng thái về CHƯA KIỂM CHỨNG cho tới khi chạy /validate.
    setValidationStatus("UNVERIFIED");
    setValidationReport(null);
    markDirty();
  }

  function updateContent(patch: Partial<LessonContent>) {
    setContent((prev) => ({ ...prev, ...patch }));
    markDirty();
  }

  function updateSamples(tests: LessonSampleTest[]) {
    setSampleTests(tests);
    markDirty();
  }

  async function runValidate() {
    if (detachedCopy) return;
    setActionError(null);
    setValidating(true);
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(draftId)}/validate`, {
        method: "POST",
      });
      const body = await readApiJson(res);
      if (!res.ok) {
        setActionError(toApiFailure(res, body));
        return;
      }
      const nextStatus = normalizeStatus(pickField(body, "validationStatus", "status"));
      setValidationStatus(nextStatus);
      const report = pickField(body, "validationReport", "report");
      if (report && typeof report === "object") setValidationReport(report as ReportData);
      if (body.hiddenTestCount !== undefined) setHiddenTestCount(Number(body.hiddenTestCount));
      setManualEdits({});
      setBanner(nextStatus === "VERIFIED" ? "Kiểm chứng hoàn tất: VERIFIED." : "Đã chạy kiểm chứng; xem báo cáo chi tiết.");
    } catch {
      setActionError({
        code: "NETWORK_ERROR",
        message: "Không chạy được kiểm chứng. Vui lòng thử lại.",
        status: 0,
      });
    } finally {
      setValidating(false);
    }
  }

  async function regenerateSection(section: RegenerateSection, keepManualEdits: boolean) {
    if (detachedCopy) return;
    setActionError(null);
    setRegeneratingSection(section);
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(draftId)}/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section }),
      });
      const body = await readApiJson(res);
      if (!res.ok) {
        setActionError(toApiFailure(res, body));
        return;
      }
      const returnedContent = asContent(pickField(body, "content"));
      const returnedSamples = pickField(body, "sampleTests");
      // Chỉ áp dụng phần được tạo lại; mọi phần khác giữ nguyên trạng thái trên màn hình.
      setContent((prev) => {
        const merged: LessonContent = { ...prev };
        if (section === "statement") {
          if (returnedContent.problemStatement !== undefined) merged.problemStatement = returnedContent.problemStatement;
          if (returnedContent.problem_statement !== undefined) merged.problem_statement = returnedContent.problem_statement;
          if (returnedContent.inputFormat !== undefined) merged.inputFormat = returnedContent.inputFormat;
          if (returnedContent.outputFormat !== undefined) merged.outputFormat = returnedContent.outputFormat;
          if (returnedContent.constraints !== undefined) merged.constraints = returnedContent.constraints;
        } else if (section === "explanation") {
          if (returnedContent.lessonContent !== undefined) merged.lessonContent = returnedContent.lessonContent;
          if (returnedContent.lesson_content !== undefined) merged.lesson_content = returnedContent.lesson_content;
          if (returnedContent.solutionExplanation !== undefined) merged.solutionExplanation = returnedContent.solutionExplanation;
          if (returnedContent.solution_explanation !== undefined) merged.solution_explanation = returnedContent.solution_explanation;
        } else if (section === "solution") {
          if (returnedContent.referenceSolution !== undefined) merged.referenceSolution = returnedContent.referenceSolution;
          if (returnedContent.reference_solution !== undefined) merged.reference_solution = returnedContent.reference_solution;
        }
        return merged;
      });
      if ((section === "samples" || section === "hidden") && Array.isArray(returnedSamples)) {
        if (section === "samples") setSampleTests(getSampleTests(returnedSamples));
      }
      if (body.hiddenTestCount !== undefined) setHiddenTestCount(Number(body.hiddenTestCount));
      if (body.validationStatus !== undefined) setValidationStatus(normalizeStatus(body.validationStatus));
      else setValidationStatus("UNVERIFIED");
      if (body.validationReport && typeof body.validationReport === "object") {
        setValidationReport(body.validationReport as ReportData);
      }
      if (!keepManualEdits) setManualEdits({});
      else setManualEdits((prev) => {
        const next = { ...prev };
        delete next[section];
        return next;
      });
      setBanner(`Đã tạo lại phần «${section}». Các phần khác giữ nguyên; hãy chạy lại kiểm chứng.`);
    } catch {
      setActionError({
        code: "NETWORK_ERROR",
        message: "Không tạo lại được phần này. Vui lòng thử lại.",
        status: 0,
      });
    } finally {
      setRegeneratingSection(null);
    }
  }

  async function publish(payload: PublishPayload) {
    if (detachedCopy) return;
    setPublishError(null);
    setPublishing(true);
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(draftId)}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await readApiJson(res);
      if (!res.ok) {
        setPublishError(toApiFailure(res, body));
        return;
      }
      const newProblemId = typeof body.problemId === "string" ? body.problemId : null;
      const nextStatus = normalizeStatus(body.validationStatus ?? validationStatus);
      setProblemId(newProblemId);
      setStatus("PUBLISHED");
      setValidationStatus(nextStatus);
      clearRecovery(draftId);
      setRecovery(null);
      setBanner(nextStatus === "VERIFIED" ? "Đã xuất bản bài học thành công." : "Đã xuất bản · CHƯA KIỂM CHỨNG.");
      onPublished?.(newProblemId, nextStatus);
    } catch {
      setPublishError({
        code: "NETWORK_ERROR",
        message: "Không xuất bản được. Vui lòng thử lại.",
        status: 0,
      });
    } finally {
      setPublishing(false);
    }
  }

  const canViewHidden = Boolean(user);
  const language: LessonLanguage = content.referenceSolution?.language === "PYTHON" ? "PYTHON" : "CPP";

  return (
    <div className="space-y-6">
      <div className="ds-panel-header flex-wrap gap-3">
        <div>
          <span className="ds-eyebrow">BẢN NHÁP #{draftId}</span>
          <h2 className="mt-1" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h2)" }}>
            {content.title || draft.topic || "Gói bài học"}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="ds-badge">{draft.generationMethod ?? "—"}</span>
          <span className="ds-badge">{status}</span>
          {problemId && (
            <Link href={`/problems/${encodeURIComponent(problemId)}`} className="ds-btn ds-btn-sm min-h-[44px]">
              Mở đề đã xuất bản
            </Link>
          )}
        </div>
      </div>

      {banner && (
        <NoticeBanner
          tone={banner.includes("CHƯA KIỂM CHỨNG") ? "warning" : "success"}
          title="Cập nhật"
          action={
            <button type="button" className="ds-btn ds-btn-ghost ds-btn-sm min-h-[44px]" onClick={() => setBanner(null)}>
              Đóng
            </button>
          }
        >
          {banner}
        </NoticeBanner>
      )}

      {actionError && (
        <NoticeBanner
          tone="danger"
          title={`Thao tác thất bại · ${actionError.code}`}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="ds-btn ds-btn-sm min-h-[44px]"
                onClick={() => {
                  setActionError(null);
                  if (regeneratingSection) void regenerateSection(regeneratingSection, true);
                  else if (validating) void runValidate();
                  else void saveDraft();
                }}
              >
                Thử lại
              </button>
            </div>
          }
        >
          {actionError.message}
        </NoticeBanner>
      )}

      {recovery && (
        <NoticeBanner
          tone="warning"
          title="Phát hiện bản chỉnh dang dở trong trình duyệt"
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="ds-btn ds-btn-primary ds-btn-sm min-h-[44px]"
                onClick={() => {
                  if (recovery.content) setContent(recovery.content);
                  if (recovery.sampleTests) setSampleTests(getSampleTests(recovery.sampleTests));
                  setDirty(true);
                  setRecovery(null);
                }}
              >
                Khôi phục nội dung đã lưu
              </button>
              <button
                type="button"
                className="ds-btn ds-btn-sm min-h-[44px]"
                onClick={() => {
                  clearRecovery(draftId);
                  setRecovery(null);
                }}
              >
                Bỏ bản khôi phục
              </button>
            </div>
          }
        >
          Dữ liệu dự phòng tại khóa <code>a2oj:lesson-draft:{draftId}</code> chưa được lưu lên máy chủ.
        </NoticeBanner>
      )}

      <div className="grid grid-cols-1 gap-6 min-[1180px]:grid-cols-[minmax(340px,0.9fr)_minmax(0,1.1fr)]">
        <SectionLedger
          content={content}
          sampleTests={sampleTests}
          hiddenTestCount={hiddenTestCount}
          language={language}
          manualEdits={manualEdits}
          regeneratingSection={regeneratingSection}
          readOnly={detachedCopy}
          onManualEdit={markManualEdit}
          onEditStatement={(value) => updateContent({ problemStatement: value })}
          onEditSamples={updateSamples}
          onEditSolution={(source) =>
            updateContent({
              referenceSolution: { ...(content.referenceSolution ?? content.reference_solution ?? {}), source },
            })
          }
          onEditExplanation={(value) => updateContent({ solutionExplanation: value })}
          onRegenerate={(section, keepManual) => void regenerateSection(section, keepManual)}
        />
        <LessonPreview
          draftId={detachedCopy ? null : draftId}
          content={content}
          sampleTests={sampleTests}
          hiddenTestCount={hiddenTestCount}
          validationStatus={validationStatus}
          validationReport={validationReport}
          validating={validating}
          canValidate={Boolean(draftId) && !detachedCopy}
          canViewHidden={canViewHidden && !detachedCopy}
          editable={Boolean(draftId) && !detachedCopy}
          onValidate={() => void runValidate()}
          onEditSolution={(source) =>
            updateContent({
              referenceSolution: { ...(content.referenceSolution ?? content.reference_solution ?? {}), source },
            })
          }
          onEditSection={(section, value) => {
            if (section === "statement") updateContent({ problemStatement: value });
            else updateContent({ solutionExplanation: value });
            markManualEdit(section);
          }}
        />
      </div>

      <ValidationReport
        status={validationStatus}
        report={validationReport}
        validating={validating}
        onValidate={() => void runValidate()}
        canValidate={Boolean(draftId) && !detachedCopy}
        sandboxConfigured={config?.sandboxConfigured}
      />

      <PublishBar
        draftId={detachedCopy ? null : draftId}
        user={user}
        status={validationStatus}
        sampleCount={sampleTests.length}
        hiddenCount={hiddenTestCount}
        manualEdited={Object.values(manualEdits).some(Boolean)}
        blockedReason={detachedCopy ? "Bản khôi phục chỉ xem trước — hãy nhấn «Lưu bản nháp» để tạo bản mới." : undefined}
        responsible={responsible}
        onResponsibleChange={setResponsible}
        saving={saving}
        publishing={publishing}
        publishError={publishError}
        onSave={() => void saveDraft()}
        onPublish={(payload) => void publish(payload)}
      />

      <p className="sr-only" aria-live="polite">
        {dirty ? "Có thay đổi chưa lưu" : "Không có thay đổi chưa lưu"}
      </p>
    </div>
  );
}

/** Convenience helper for callers loading a draft detail defensively. */
export function draftFromApi(data: Record<string, unknown>): LessonDraftDetail {
  const id = typeof data.id === "string" ? data.id : "";
  return {
    ...data,
    id,
    content: asContent(data.content),
    sampleTests: getSampleTests(data.sampleTests),
    hiddenTestCount: Number(data.hiddenTestCount ?? 0),
    validationStatus: normalizeStatus(data.validationStatus),
    validationReport:
      data.validationReport && typeof data.validationReport === "object"
        ? (data.validationReport as ReportData)
        : null,
  };
}
