"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { GenerateForm, type GenerateRequest } from "./GenerateForm";
import { HistoryPanel } from "./HistoryPanel";
import { ModeTabs, type LessonModeTab } from "./ModeTabs";
import { draftFromApi } from "./LessonWorkspace";
import { LessonWorkspace } from "./LessonWorkspace";
import {
  GENERATION_STEPS,
  LoadingBlocks,
  NoticeBanner,
  normalizeStatus,
  readApiJson,
  StatusStamp,
  toApiFailure,
  type ApiFailure,
  type CurrentUser,
  type LessonConfig,
  type LessonContent,
  type LessonDraftDetail,
  type LessonDifficulty,
  type LessonLanguage,
  type LessonSampleTest,
  type SourceChoice,
} from "./types";

export function LessonGeneratorShell({
  fromId,
  user,
  initialMode = "quick",
}: {
  fromId?: string | null;
  user: CurrentUser | null;
  initialMode?: "quick" | "guided";
}) {
  const [tab, setTab] = useState<LessonModeTab>(fromId ? "edit" : initialMode);
  const [config, setConfig] = useState<LessonConfig | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [source, setSource] = useState<SourceChoice>("auto");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [genError, setGenError] = useState<ApiFailure | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState<LessonDraftDetail | null>(null);
  const [detachedCopy, setDetachedCopy] = useState(false);
  const [fromLoading, setFromLoading] = useState(Boolean(fromId));
  const [fromError, setFromError] = useState<ApiFailure | null>(null);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [restoredForm, setRestoredForm] = useState<{
    topic: string;
    language: LessonLanguage;
    difficulty: LessonDifficulty;
  }>({ topic: "", language: "CPP", difficulty: null });

  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const res = await fetch("/api/lessons/config", { signal: controller.signal, cache: "no-store" });
        const body = await readApiJson(res);
        if (!res.ok) {
          setConfigError(`Không đọc được cấu hình (HTTP ${res.status}).`);
          return;
        }
        setConfig({
          aiConfigured: Boolean(body.aiConfigured),
          aiProvider: typeof body.aiProvider === "string" ? body.aiProvider : null,
          sandboxConfigured: Boolean(body.sandboxConfigured),
          sandboxMode: body.sandboxMode === "docker" || body.sandboxMode === "cloud" ? body.sandboxMode : null,
          fallbackAvailable: Boolean(body.fallbackAvailable),
          message: typeof body.message === "string" ? body.message : "",
        });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setConfigError("Không kết nối được tới /api/lessons/config.");
      }
    })();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!fromId) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void (async () => {
        setFromLoading(true);
        setFromError(null);
        try {
          const res = await fetch(`/api/lessons/${encodeURIComponent(fromId)}`, {
            signal: controller.signal,
            cache: "no-store",
          });
          const body = await readApiJson(res);
          if (!res.ok) {
            setFromError(toApiFailure(res, body));
            return;
          }
          const loaded = draftFromApi(body);
          setDraft(loaded);
          setDetachedCopy(true);
          setRestoredForm({
            topic: loaded.topic ?? loaded.content?.title ?? "",
            language: loaded.language === "PYTHON" ? "PYTHON" : "CPP",
            difficulty:
              loaded.difficulty === "EASY" || loaded.difficulty === "MEDIUM" || loaded.difficulty === "HARD"
                ? loaded.difficulty
                : null,
          });
          setTab("edit");
          setNotice(
            `Đã nạp bản nháp #${fromId} làm nền xem trước (không ghi đè bản cũ). Nhấn «Lưu bản nháp» để tạo bản mới.`,
          );
        } catch (err) {
          if ((err as Error)?.name === "AbortError") return;
          setFromError({
            code: "NETWORK_ERROR",
            message: "Không nạp được bản nháp nguồn. Vui lòng thử lại.",
            status: 0,
          });
        } finally {
          if (!controller.signal.aborted) setFromLoading(false);
        }
      })();
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [fromId]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function stopGeneration() {
    abortRef.current?.abort();
    abortRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setLoading(false);
    setStep(0);
    setGenError({
      code: "ABORTED",
      message: "Đã dừng tạo bài học theo yêu cầu. Các dữ liệu đã nhập vẫn giữ nguyên.",
      status: 0,
    });
  }

  const handleGenerate = useCallback(async (request: GenerateRequest) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setGenError(null);
    setNotice(null);
    setLoading(true);
    setStep(0);
    let currentStep = 0;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      currentStep = Math.min(GENERATION_STEPS.length - 1, currentStep + 1);
      setStep(currentStep);
    }, 850);

    try {
      const res = await fetch("/api/lessons/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          topic: request.topic,
          language: request.language,
          difficulty: request.difficulty,
          mode: request.mode,
          guidedNotes: request.guidedNotes,
          source: request.source,
        }),
      });
      const body = await readApiJson(res);
      if (!res.ok) {
        setGenError(toApiFailure(res, body));
        return;
      }
      const created: LessonDraftDetail = {
        id: typeof body.id === "string" ? body.id : "",
        topic: request.topic,
        language: request.language,
        difficulty: request.difficulty,
        status: "DRAFT",
        generationMethod: typeof body.generationMethod === "string" ? body.generationMethod : undefined,
        content: body.content && typeof body.content === "object" ? (body.content as LessonContent) : {},
        sampleTests: Array.isArray(body.sampleTests) ? (body.sampleTests as LessonSampleTest[]) : [],
        hiddenTestCount: Number(body.hiddenTestCount ?? 0),
        validationStatus: normalizeStatus(body.validationStatus),
        validationReport:
          body.validationReport && typeof body.validationReport === "object"
            ? (body.validationReport as LessonDraftDetail["validationReport"])
            : null,
      };
      setDraft(created);
      setDetachedCopy(false);
      setHistoryRefresh((value) => value + 1);
      setTab("edit");
      setNotice(
        `Đã tạo bản nháp #${created.id}. Nội dung bắt đầu CHƯA KIỂM CHỨNG — hãy xem trước, chỉnh sửa và chạy kiểm chứng.`,
      );
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setGenError({
        code: "NETWORK_ERROR",
        message: "Mất kết nối hoặc yêu cầu vượt quá thời gian chờ. Bạn có thể thử lại hoặc chuyển sang nhập tay.",
        status: 0,
      });
    } finally {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  }, []);

  /** Non-destructive restore: create a fresh draft via /generate then copy content with PATCH. */
  const handleCreateNewDraft = useCallback(
    async (content: LessonContent, sampleTests: LessonSampleTest[]): Promise<string | null> => {
      const topic = content.title || content.topic || draft?.topic || "Bản nháp khôi phục";
      const language: LessonLanguage = content.referenceSolution?.language === "PYTHON" ? "PYTHON" : "CPP";
      const res = await fetch("/api/lessons/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: String(topic).slice(0, 160),
          language,
          difficulty: draft?.difficulty ?? null,
          mode: "GUIDED",
          guidedNotes: `Khôi phục không phá hủy từ bản nháp ${fromId ?? draft?.id ?? ""}`,
          source: "template",
        }),
      });
      const body = await readApiJson(res);
      if (!res.ok || typeof body.id !== "string") {
        setGenError(toApiFailure(res, body));
        return null;
      }
      const newId = body.id;
      const patch = await fetch(`/api/lessons/${encodeURIComponent(newId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, sampleTests }),
      });
      if (!patch.ok) {
        const patchBody = await readApiJson(patch);
        setGenError(toApiFailure(patch, patchBody));
        return null;
      }
      const patchData = await readApiJson(patch);
      const created: LessonDraftDetail = {
        id: newId,
        topic: String(topic),
        language,
        difficulty: draft?.difficulty ?? null,
        status: "DRAFT",
        generationMethod: "TEMPLATE",
        content,
        sampleTests,
        hiddenTestCount: Number(patchData.hiddenTestCount ?? 0),
        validationStatus: "UNVERIFIED",
        validationReport: null,
      };
      setDraft(created);
      setDetachedCopy(false);
      setHistoryRefresh((value) => value + 1);
      setNotice(`Đã tạo bản nháp mới #${newId}, bản gốc không bị thay đổi.`);
      return newId;
    },
    [draft, fromId],
  );

  function selectTab(next: LessonModeTab) {
    setTab(next);
    if (next === "history") setHistoryRefresh((value) => value + 1);
  }

  return (
    <div className="space-y-6">
      <div className="ds-panel-header flex-wrap gap-3">
        <div>
          <span className="ds-eyebrow">CH.05 / LỘ TRÌNH / TẠO BÀI HỌC</span>
          <h1 className="mt-2" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h2)" }}>
            Trình tạo bài học tức thì
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusStamp status={draft?.validationStatus ?? "UNVERIFIED"} short />
          <Link href="/lessons" className="ds-btn ds-btn-sm min-h-[44px]">
            Danh sách bản nháp
          </Link>
        </div>
      </div>

      <ModeTabs active={tab} onChange={selectTab} />

      {notice && (
        <NoticeBanner tone="info" title="Thông báo" action={
          <button type="button" className="ds-btn ds-btn-ghost ds-btn-sm min-h-[44px]" onClick={() => setNotice(null)}>
            Đóng
          </button>
        }>
          {notice}
        </NoticeBanner>
      )}

      {fromError && (
        <NoticeBanner
          tone="danger"
          title={`Không nạp được bản nháp nguồn · ${fromError.code}`}
          action={
            <button type="button" className="ds-btn ds-btn-sm min-h-[44px]" onClick={() => setTab("history")}>
              Về lịch sử
            </button>
          }
        >
          {fromError.message}
        </NoticeBanner>
      )}

      {fromLoading && <LoadingBlocks label="Đang nạp bản nháp nguồn" />}

      {(tab === "quick" || tab === "guided") && !fromLoading && (
        <div
          role="tabpanel"
          id={`lesson-mode-panel-${tab}`}
          aria-labelledby={`lesson-mode-tab-${tab}`}
          className="ds-panel"
        >
          <div className="ds-panel-header">
            <div>
              <span className="ds-eyebrow">{tab === "quick" ? "TẠO NHANH" : "TẠO THEO HƯỚNG DẪN"}</span>
              <h2 className="mt-1" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h3)" }}>
                {tab === "quick" ? "Một câu chủ đề · bắt đầu ngay" : "Bổ sung bối cảnh cho bài học"}
              </h2>
            </div>
            <span className="ds-badge">{tab === "quick" ? "3 TRƯỜNG" : "TỐI ĐA 6 TRƯỜNG"}</span>
          </div>
          <div className="ds-panel-body">
            <GenerateForm
              mode={tab === "quick" ? "QUICK" : "GUIDED"}
              config={config}
              configError={configError}
              loading={loading}
              step={step}
              error={genError}
              initialTopic={restoredForm.topic}
              initialLanguage={restoredForm.language}
              initialDifficulty={restoredForm.difficulty}
              source={source}
              onSourceChange={setSource}
              onGenerate={(request) => void handleGenerate(request)}
              onStop={stopGeneration}
              onRetry={() => setGenError(null)}
              onSwitchToManual={() => selectTab("edit")}
            />
          </div>
        </div>
      )}

      {tab === "edit" && !fromLoading && (
        <div role="tabpanel" id="lesson-mode-panel-edit" aria-labelledby="lesson-mode-tab-edit">
          {draft ? (
            <LessonWorkspace
              draft={draft}
              user={user}
              config={config}
              initialDirty={detachedCopy}
              detachedCopy={detachedCopy}
              onCreateNewDraft={handleCreateNewDraft}
            />
          ) : (
            <div className="ds-panel ds-empty text-center">
              <div className="ds-empty-mark mx-auto" aria-hidden="true">
                03
              </div>
              <h2>Chưa có bài học để biên tập</h2>
              <p>
                Hãy tạo bài từ «Tạo nhanh» hoặc «Hướng dẫn», hoặc mở một bản nháp trong «Lịch sử». Nội dung sinh ra bắt
                đầu <strong style={{ color: "var(--ds-warning)" }}>CHƯA KIỂM CHỨNG</strong>.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button type="button" className="ds-btn ds-btn-primary min-h-[44px]" onClick={() => selectTab("quick")}>
                  Tạo nhanh
                </button>
                <button type="button" className="ds-btn min-h-[44px]" onClick={() => selectTab("guided")}>
                  Hướng dẫn
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "history" && (
        <div role="tabpanel" id="lesson-mode-panel-history" aria-labelledby="lesson-mode-tab-history">
          <HistoryPanel
            refreshKey={historyRefresh}
            onCreateQuick={() => selectTab("quick")}
            onCreateGuided={() => selectTab("guided")}
          />
        </div>
      )}
    </div>
  );
}
