"use client";

import { useEffect, useMemo, useState } from "react";
import {
  GENERATION_STEPS,
  NoticeBanner,
  type ApiFailure,
  type GenerateMode,
  type LessonConfig,
  type LessonDifficulty,
  type LessonLanguage,
  type SourceChoice,
} from "./types";

export interface GenerateRequest {
  topic: string;
  language: LessonLanguage;
  difficulty: LessonDifficulty;
  mode: GenerateMode;
  guidedNotes: string;
  source: SourceChoice;
}

const LANGUAGES: Array<{ value: LessonLanguage; label: string }> = [
  { value: "CPP", label: "C++" },
  { value: "PYTHON", label: "Python" },
];

const DIFFICULTIES: Array<{ value: LessonDifficulty; label: string }> = [
  { value: null, label: "Tự động" },
  { value: "EASY", label: "Dễ" },
  { value: "MEDIUM", label: "Trung bình" },
  { value: "HARD", label: "Khó" },
];

const LENGTHS = [
  { value: "short", label: "Ngắn gọn" },
  { value: "standard", label: "Tiêu chuẩn" },
  { value: "extended", label: "Mở rộng" },
];

export function GenerateForm({
  mode,
  config,
  configError,
  loading,
  step,
  error,
  initialTopic = "",
  initialLanguage = "CPP",
  initialDifficulty = null,
  source,
  onSourceChange,
  onGenerate,
  onStop,
  onRetry,
  onSwitchToManual,
}: {
  mode: GenerateMode;
  config: LessonConfig | null;
  configError: string | null;
  loading: boolean;
  step: number;
  error: ApiFailure | null;
  initialTopic?: string;
  initialLanguage?: LessonLanguage;
  initialDifficulty?: LessonDifficulty;
  source: SourceChoice;
  onSourceChange: (source: SourceChoice) => void;
  onGenerate: (request: GenerateRequest) => void;
  onStop: () => void;
  onRetry: () => void;
  onSwitchToManual: () => void;
}) {
  const [topic, setTopic] = useState(initialTopic);
  const [language, setLanguage] = useState<LessonLanguage>(initialLanguage);
  const [difficulty, setDifficulty] = useState<LessonDifficulty>(initialDifficulty);
  const [prerequisites, setPrerequisites] = useState("");
  const [length, setLength] = useState("standard");
  const [makeExamples, setMakeExamples] = useState(true);
  const [touched, setTouched] = useState(false);
  const [lastRequest, setLastRequest] = useState<GenerateRequest | null>(null);

  useEffect(() => {
    // Sync when parent restores a draft (e.g. ?from=). Deferred to avoid sync setState-in-effect lint.
    const id = setTimeout(() => {
      if (initialTopic) setTopic(initialTopic);
      if (initialLanguage) setLanguage(initialLanguage);
      if (initialDifficulty !== undefined) setDifficulty(initialDifficulty);
    }, 0);
    return () => clearTimeout(id);
  }, [initialTopic, initialLanguage, initialDifficulty]);

  const trimmed = topic.trim();
  const topicValid = trimmed.length >= 6 && trimmed.length <= 160;

  const guidedNotes = useMemo(() => {
    if (mode !== "GUIDED") return "";
    const parts: string[] = [];
    if (prerequisites.trim()) parts.push(`Kiến thức nền: ${prerequisites.trim()}`);
    parts.push(`Độ dài: ${LENGTHS.find((item) => item.value === length)?.label ?? "Tiêu chuẩn"}`);
    parts.push(`Sinh ví dụ & test: ${makeExamples ? "Có" : "Không"}`);
    return parts.join("\n");
  }, [mode, prerequisites, length, makeExamples]);

  const aiUnavailable = Boolean(config && !config.aiConfigured);
  const autoBlocked = aiUnavailable && source !== "template";
  const allowTemplate = Boolean(config?.fallbackAvailable ?? true);

  function submit(explicitSource?: SourceChoice) {
    setTouched(true);
    if (!topicValid || loading) return;
    const request: GenerateRequest = {
      topic: trimmed,
      language,
      difficulty,
      mode,
      guidedNotes,
      source: explicitSource ?? source,
    };
    setLastRequest(request);
    onGenerate(request);
  }

  return (
    <div className="space-y-5">
      {config && (
        <details className="ds-notice" open={!config.aiConfigured || !config.sandboxConfigured}>
          <summary>
            <span className="ds-notice-title">
              Cấu hình hiện tại · {config.aiConfigured ? `AI: ${config.aiProvider ?? "đã kết nối"}` : "Chưa cấu hình AI"}
              <span
                className="ds-stamp"
                style={{ color: config.sandboxConfigured ? "var(--ds-info)" : "var(--ds-warning)" }}
              >
                {config.sandboxConfigured ? `SANDBOX ${(config.sandboxMode ?? "").toUpperCase()}` : "KHÔNG CÓ SANDBOX"}
              </span>
            </span>
          </summary>
          <div className="ds-notice-body">
            <p>{config.message || "Nội dung sinh ra bắt đầu CHƯA KIỂM CHỨNG."}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Nguồn sinh bài học">
              <span className="ds-label mr-1">Nguồn sinh</span>
              {(
                [
                  { value: "auto", label: "Tự động" },
                  { value: "template", label: "Mẫu (Template)" },
                  { value: "llm", label: "AI (LLM)" },
                ] as Array<{ value: SourceChoice; label: string }>
              ).map((option) => {
                const selected = source === option.value;
                const blocked = aiUnavailable && option.value !== "template";
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-disabled={blocked || (option.value === "template" && !allowTemplate)}
                    onClick={() => onSourceChange(option.value)}
                    className="ds-btn ds-btn-sm min-h-[44px]"
                    style={{
                      borderColor: selected ? "var(--ds-accent)" : "var(--ds-border)",
                      color: selected ? "var(--ds-accent)" : "var(--ds-muted)",
                      background: selected ? "var(--ds-accent-soft)" : "transparent",
                      opacity: blocked ? 0.6 : 1,
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </details>
      )}

      {configError && (
        <NoticeBanner tone="warning" title="Chưa đọc được cấu hình máy chủ">
          {configError} Bạn vẫn có thể thử tạo bài hoặc nhập tay; trạng thái kiểm chứng luôn trung thực theo phản hồi API.
        </NoticeBanner>
      )}

      {error && (
        <NoticeBanner
          tone={error.code === "RATE_LIMITED" || error.code === "UNAUTHORIZED" ? "warning" : "danger"}
          title={`Không thể tạo bài học · ${error.code}`}
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="ds-btn ds-btn-sm min-h-[44px]"
                onClick={() => (lastRequest ? onGenerate(lastRequest) : onRetry())}
              >
                Thử lại
              </button>
              <button type="button" className="ds-btn ds-btn-sm min-h-[44px]" onClick={onSwitchToManual}>
                Chuyển sang nhập tay
              </button>
            </div>
          }
        >
          {error.message ||
            "Yêu cầu sinh bài học thất bại. Hãy thử lại hoặc chuyển sang biên tập thủ công."}
        </NoticeBanner>
      )}

      {aiUnavailable && (
        <NoticeBanner
          tone="info"
          title="Chưa cấu hình AI — dùng chế độ mẫu (Template)"
          action={
            allowTemplate ? (
              <button
                type="button"
                className="ds-btn ds-btn-sm min-h-[44px]"
                onClick={() => {
                  setTouched(true);
                  if (topicValid && !loading) onGenerate({ topic: trimmed, language, difficulty, mode, guidedNotes, source: "template" });
                }}
              >
                Tạo bằng mẫu (Template)
              </button>
            ) : undefined
          }
        >
          Nút sinh tự động bằng AI bị tắt ({config?.message ?? "NOT_CONFIGURED"}). Chế độ biên tập, lưu nháp và kiểm
          chứng vẫn hoạt động bình thường; nội dung sinh ra bắt đầu CHƯA KIỂM CHỨNG.
        </NoticeBanner>
      )}

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="space-y-5"
        aria-describedby="lesson-initial-honesty"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="lesson-topic" className="ds-label">
            Chủ đề hoặc mục tiêu bài học <span style={{ color: "var(--ds-accent)" }}>*</span>
          </label>
          <textarea
            id="lesson-topic"
            className="ds-input min-h-[44px] py-3"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            onBlur={() => setTouched(true)}
            maxLength={180}
            placeholder="Ví dụ: Tổng của mảng số nguyên, tìm số nguyên tố, đảo chuỗi..."
            aria-required="true"
            aria-invalid={touched && !topicValid}
            aria-describedby="lesson-topic-hint"
          />
          <div id="lesson-topic-hint" className="flex justify-between gap-3" style={{ color: "var(--ds-muted)" }}>
            <span style={touched && !topicValid ? { color: "var(--ds-danger)" } : undefined}>
              {touched && !topicValid
                ? trimmed.length < 6
                  ? "Cần ít nhất 6 ký tự để mô tả chủ đề."
                  : "Chủ đề tối đa 160 ký tự."
                : "Bắt buộc · từ 6 đến 160 ký tự."}
            </span>
            <span className="font-mono">{trimmed.length}/160</span>
          </div>
        </div>

        <fieldset className="space-y-2" role="radiogroup" aria-label="Ngôn ngữ lời giải">
          <legend className="ds-label">Ngôn ngữ lời giải</legend>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((option) => {
              const selected = language === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setLanguage(option.value)}
                  className="ds-btn min-h-[44px]"
                  style={{
                    borderColor: selected ? "var(--ds-accent)" : "var(--ds-border-strong)",
                    background: selected ? "var(--ds-accent-soft)" : "transparent",
                    color: selected ? "var(--ds-accent)" : "var(--ds-text)",
                  }}
                >
                  {option.label} · {option.value}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset
          className="space-y-2"
          role="radiogroup"
          aria-label="Độ khó (tùy chọn)"
        >
          <legend className="ds-label">Độ khó (tùy chọn — để hệ thống đề xuất nếu bỏ trống)</legend>
          <div className="flex flex-wrap gap-2">
            {DIFFICULTIES.map((option) => {
              const selected = difficulty === option.value;
              return (
                <button
                  key={option.label}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setDifficulty(option.value)}
                  className="ds-btn ds-btn-sm min-h-[44px]"
                  style={{
                    borderColor: selected ? "var(--ds-accent)" : "var(--ds-border)",
                    background: selected ? "var(--ds-accent-soft)" : "transparent",
                    color: selected ? "var(--ds-accent)" : "var(--ds-muted)",
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {mode === "GUIDED" && (
          <div className="space-y-5 border-t pt-5" style={{ borderColor: "var(--ds-border)" }}>
            <div className="flex flex-col gap-2">
              <label htmlFor="lesson-prerequisites" className="ds-label">
                Kiến thức nền (tùy chọn)
              </label>
              <textarea
                id="lesson-prerequisites"
                className="ds-input min-h-[44px] py-3"
                value={prerequisites}
                onChange={(event) => setPrerequisites(event.target.value)}
                maxLength={500}
                placeholder="Ví dụ: mảng một chiều, vòng lặp, nhập xuất cơ bản..."
              />
            </div>

            <fieldset className="space-y-2" role="radiogroup" aria-label="Độ dài">
              <legend className="ds-label">Độ dài (tùy chọn)</legend>
              <div className="flex flex-wrap gap-2">
                {LENGTHS.map((option) => {
                  const selected = length === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setLength(option.value)}
                      className="ds-btn ds-btn-sm min-h-[44px]"
                      style={{
                        borderColor: selected ? "var(--ds-accent)" : "var(--ds-border)",
                        background: selected ? "var(--ds-accent-soft)" : "transparent",
                        color: selected ? "var(--ds-accent)" : "var(--ds-muted)",
                      }}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="lesson-make-examples" className="ds-label">
                Sinh ví dụ & test
              </label>
              <button
                id="lesson-make-examples"
                type="button"
                role="switch"
                aria-checked={makeExamples}
                onClick={() => setMakeExamples((value) => !value)}
                className="ds-btn ds-btn-sm min-h-[44px]"
                style={{
                  borderColor: makeExamples ? "var(--ds-accent)" : "var(--ds-border-strong)",
                  background: makeExamples ? "var(--ds-accent-soft)" : "transparent",
                  color: makeExamples ? "var(--ds-accent)" : "var(--ds-muted)",
                }}
              >
                {makeExamples ? "Có · sinh ví dụ & test" : "Không · tự biên tập sau"}
              </button>
            </div>
          </div>
        )}

        <div className="ds-panel-footer -mx-5 -mb-5 flex flex-wrap items-center gap-3 px-5 py-4">
          {loading ? (
            <button
              type="button"
              className="ds-btn ds-btn-danger min-h-[44px]"
              onClick={onStop}
            >
              Dừng tạo
            </button>
          ) : (
            <>
              <button
                type="submit"
                className="ds-btn ds-btn-primary ds-btn-lg min-h-[44px]"
                aria-disabled={autoBlocked || !topicValid}
                onClick={(event) => {
                  if (autoBlocked) {
                    event.preventDefault();
                    setTouched(true);
                  }
                }}
              >
                Tạo bài học
              </button>
              {aiUnavailable && allowTemplate && (
                <button
                  type="button"
                  className="ds-btn min-h-[44px]"
                  onClick={() => submit("template")}
                >
                  Tạo bằng mẫu (Template)
                </button>
              )}
              <button
                type="button"
                className="ds-btn ds-btn-ghost min-h-[44px]"
                onClick={onSwitchToManual}
              >
                Chuyển sang nhập tay
              </button>
            </>
          )}
          <p id="lesson-initial-honesty" className="w-full" style={{ color: "var(--ds-muted)" }}>
            Nội dung sinh ra bắt đầu <strong style={{ color: "var(--ds-warning)" }}>CHƯA KIỂM CHỨNG</strong>. Luôn xem
            trước và chạy kiểm chứng trước khi xuất bản.
          </p>
        </div>
      </form>

      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-3 border-t pt-4"
          style={{ borderColor: "var(--ds-border)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="ds-eyebrow">Đang sinh gói bài học</span>
            <span className="font-mono text-xs" style={{ color: "var(--ds-muted)" }}>
              Bước {Math.min(step + 1, GENERATION_STEPS.length)} / {GENERATION_STEPS.length}
            </span>
          </div>
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {GENERATION_STEPS.map((label, index) => {
              const done = index < step;
              const current = index === step;
              return (
                <li
                  key={label}
                  className="flex min-h-[44px] items-center gap-2 border px-3"
                  style={{
                    borderColor: current ? "var(--ds-accent)" : "var(--ds-border)",
                    background: current ? "var(--ds-accent-soft)" : "var(--ds-surface)",
                    color: done ? "var(--ds-success)" : current ? "var(--ds-text-strong)" : "var(--ds-muted)",
                    transition: "color var(--ds-duration) var(--ds-ease), background-color var(--ds-duration) var(--ds-ease)",
                  }}
                  aria-current={current ? "step" : undefined}
                >
                  <span className="font-mono text-xs">{done ? "✓" : String(index + 1).padStart(2, "0")}</span>
                  <span>{label}</span>
                </li>
              );
            })}
          </ol>
          <div className="ds-progress">
            <span
              className="ds-progress-bar"
              style={{
                width: `${Math.max(8, ((step + 1) / GENERATION_STEPS.length) * 100)}%`,
                transition: `width var(--ds-duration) var(--ds-ease)`,
              }}
            />
          </div>
          <div className="a2-skeleton-grid" aria-hidden="true">
            <div className="a2-skeleton-panel">
              <div className="a2-skeleton a2-skeleton-title" />
              <div className="a2-skeleton a2-skeleton-line" />
              <div className="a2-skeleton a2-skeleton-line" style={{ width: "78%" }} />
            </div>
            <div className="a2-skeleton-panel">
              <div className="a2-skeleton a2-skeleton-block" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
