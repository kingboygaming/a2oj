"use client";

import { useRef, useState } from "react";
import { CodeEditor } from "@/components/CodeEditor";
import { Markdown } from "@/components/Markdown";
import { ValidationReport } from "./ValidationReport";
import {
  getReferenceSolution,
  NoticeBanner,
  pickArray,
  pickString,
  readApiJson,
  toApiFailure,
  type ApiFailure,
  type LessonContent,
  type LessonLanguage,
  type LessonSampleTest,
  type ValidationReport as ReportData,
  type ValidationStatus,
} from "./types";

type PreviewTab = "theory" | "statement" | "tests" | "solution" | "validation";

const PREVIEW_TABS: Array<{ id: PreviewTab; label: string }> = [
  { id: "theory", label: "Lý thuyết" },
  { id: "statement", label: "Đề bài" },
  { id: "tests", label: "Test" },
  { id: "solution", label: "Lời giải" },
  { id: "validation", label: "Kiểm chứng" },
];

const CODE_STYLE = { background: "var(--ds-surface)", color: "var(--ds-text)" };

export function LessonPreview({
  draftId,
  content,
  sampleTests,
  hiddenTestCount,
  validationStatus,
  validationReport,
  validating,
  canValidate,
  canViewHidden,
  editable = false,
  onValidate,
  onEditSolution,
  onEditSection,
}: {
  draftId?: string | null;
  content: LessonContent | null | undefined;
  sampleTests: LessonSampleTest[];
  hiddenTestCount: number;
  validationStatus: ValidationStatus | string | undefined;
  validationReport: ReportData | null | undefined;
  validating: boolean;
  canValidate?: boolean;
  canViewHidden: boolean;
  editable?: boolean;
  onValidate: () => void;
  onEditSolution?: (source: string) => void;
  onEditSection?: (section: "statement" | "explanation", value: string) => void;
}) {
  const [active, setActive] = useState<PreviewTab>("theory");
  const [hiddenOpen, setHiddenOpen] = useState(false);
  const [hiddenLoading, setHiddenLoading] = useState(false);
  const [hiddenError, setHiddenError] = useState<ApiFailure | null>(null);
  const [hiddenTests, setHiddenTests] = useState<Array<{ input: string; output: string; kind?: string }> | null>(null);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const lessonText = pickString(content, "lessonContent", "lesson_content");
  const problemStatement = pickString(content, "problemStatement", "problem_statement");
  const inputFormat = pickString(content, "inputFormat", "input_format");
  const outputFormat = pickString(content, "outputFormat", "output_format");
  const constraints = pickString(content, "constraints");
  const explanation = pickString(content, "solutionExplanation", "solution_explanation");
  const title = pickString(content, "title") || "Bài học chưa đặt tên";
  const description = pickString(content, "description");
  const objectives = pickArray(content, "learningObjectives", "learning_objectives");
  const topics = pickArray(content, "topics");
  const prerequisites = pickArray(content, "prerequisites");
  const examples = Array.isArray(content?.examples) ? content.examples : [];
  const solution = getReferenceSolution(content);
  const language: LessonLanguage = solution.language === "PYTHON" ? "PYTHON" : "CPP";
  const solutionSource = solution.source ?? "";

  function handleTabKey(event: React.KeyboardEvent<HTMLButtonElement>, current: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % PREVIEW_TABS.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = (current - 1 + PREVIEW_TABS.length) % PREVIEW_TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = PREVIEW_TABS.length - 1;
    if (next === null) return;
    event.preventDefault();
    setActive(PREVIEW_TABS[next].id);
    refs.current[next]?.focus();
  }

  async function loadHiddenTests() {
    if (!draftId || !canViewHidden) return;
    setHiddenOpen(true);
    setHiddenLoading(true);
    setHiddenError(null);
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(draftId)}/hidden`, { cache: "no-store" });
      const body = await readApiJson(res);
      if (!res.ok) {
        setHiddenError(toApiFailure(res, body));
        setHiddenTests(null);
        return;
      }
      const list = Array.isArray(body.hiddenTests)
        ? body.hiddenTests
        : Array.isArray(body.tests)
          ? body.tests
          : Array.isArray(body)
            ? body
            : [];
      setHiddenTests(list as Array<{ input: string; output: string; kind?: string }>);
    } catch {
      setHiddenError({
        code: "NETWORK_ERROR",
        message: "Không tải được đề ngầm. Vui lòng thử lại.",
        status: 0,
      });
    } finally {
      setHiddenLoading(false);
    }
  }

  return (
    <section aria-label="Xem trước bài học" className="ds-panel">
      <div className="ds-panel-header flex-wrap gap-3">
        <div className="min-w-0">
          <span className="ds-eyebrow">XEM TRƯỚC BÀI HỌC</span>
          <h2 className="mt-1" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h3)" }}>
            {title}
          </h2>
          {description && (
            <p className="mt-1" style={{ color: "var(--ds-muted)" }}>
              {description}
            </p>
          )}
        </div>
        <span className="ds-badge">{language}</span>
      </div>

      <div
        role="tablist"
        aria-label="Phần xem trước bài học"
        className="flex flex-wrap gap-1 border-b px-3 pt-2"
        style={{ borderColor: "var(--ds-border-strong)" }}
      >
        {PREVIEW_TABS.map((tab, idx) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`lesson-preview-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => handleTabKey(event, idx)}
              className="ds-btn ds-btn-ghost min-h-[44px] rounded-none border-b-2 px-3"
              style={{
                borderBottomColor: selected ? "var(--ds-accent)" : "transparent",
                color: selected ? "var(--ds-accent)" : "var(--ds-muted)",
                background: selected ? "var(--ds-accent-soft)" : "transparent",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="ds-panel-body" role="tabpanel" id={`lesson-preview-panel-${active}`}>
        {active === "theory" && (
          <div className="space-y-5">
            {(objectives.length > 0 || topics.length > 0 || prerequisites.length > 0) && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { label: "Mục tiêu học tập", items: objectives },
                  { label: "Chủ đề", items: topics },
                  { label: "Kiến thức nền", items: prerequisites },
                ]
                  .filter((group) => group.items.length > 0)
                  .map((group) => (
                    <div key={group.label} className="border p-3" style={{ borderColor: "var(--ds-border)" }}>
                      <span className="ds-label">{group.label}</span>
                      <ul className="mt-2 list-disc space-y-1 pl-4" style={{ color: "var(--ds-text)" }}>
                        {group.items.map((item, idx) => (
                          <li key={`${item}-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
              </div>
            )}
            {lessonText ? (
              editable && onEditSection ? (
                <label className="block space-y-2">
                  <span className="ds-label">Chỉnh sửa nội dung lý thuyết</span>
                  <textarea
                    className="ds-input min-h-[220px] py-3"
                    value={lessonText}
                    onChange={(event) => onEditSection("explanation", event.target.value)}
                  />
                </label>
              ) : (
                <Markdown source={lessonText} />
              )
            ) : (
              <p style={{ color: "var(--ds-muted)" }}>Chưa có phần lý thuyết.</p>
            )}
            {examples.length > 0 && (
              <div className="space-y-3">
                <span className="ds-label">Ví dụ minh họa</span>
                {examples.map((example, idx) => (
                  <div key={`${example.title ?? "example"}-${idx}`} className="border p-3" style={{ borderColor: "var(--ds-border)" }}>
                    {example.title && (
                      <div style={{ color: "var(--ds-text-strong)" }}>{example.title}</div>
                    )}
                    {example.code && (
                      <pre className="mt-2 overflow-x-auto p-3 font-mono text-xs" style={CODE_STYLE}>
                        {example.code}
                      </pre>
                    )}
                    {example.explanation && <Markdown source={example.explanation} />}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {active === "statement" && (
          <div className="space-y-5">
            {problemStatement ? (
              editable && onEditSection ? (
                <label className="block space-y-2">
                  <span className="ds-label">Chỉnh sửa đề bài (Markdown)</span>
                  <textarea
                    className="ds-input min-h-[240px] py-3"
                    value={problemStatement}
                    onChange={(event) => onEditSection("statement", event.target.value)}
                  />
                </label>
              ) : (
                <Markdown source={problemStatement} />
              )
            ) : (
              <p style={{ color: "var(--ds-muted)" }}>Chưa có đề bài.</p>
            )}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {[
                { label: "Định dạng đầu vào", text: inputFormat },
                { label: "Định dạng đầu ra", text: outputFormat },
                { label: "Ràng buộc", text: constraints },
              ].map((part) => (
                <div key={part.label} className="border p-3" style={{ borderColor: "var(--ds-border)" }}>
                  <span className="ds-label">{part.label}</span>
                  <div className="problem-md mt-2">{part.text || "—"}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === "tests" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="ds-label">Test mẫu ({sampleTests.length})</span>
              <span className="ds-stamp ds-stamp-warning">CHƯA KIỂM CHỨNG TRỪ KHI CÓ BÁO CÁO VERIFIED</span>
            </div>
            {sampleTests.length === 0 ? (
              <p style={{ color: "var(--ds-muted)" }}>Chưa có test mẫu.</p>
            ) : (
              <div className="space-y-4">
                {sampleTests.map((test, idx) => (
                  <div key={`${test.input}-${idx}`} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <span className="ds-label">Đầu vào #{idx + 1}</span>
                      <pre className="mt-1 overflow-x-auto p-3 font-mono text-xs" style={CODE_STYLE}>
                        {test.input}
                      </pre>
                    </div>
                    <div>
                      <span className="ds-label">Đầu ra #{idx + 1}</span>
                      <pre className="mt-1 overflow-x-auto p-3 font-mono text-xs" style={CODE_STYLE}>
                        {test.output}
                      </pre>
                    </div>
                    {test.explanation && (
                      <p className="md:col-span-2" style={{ color: "var(--ds-muted)" }}>
                        {test.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="border-t pt-4" style={{ borderColor: "var(--ds-border-strong)" }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="ds-label">Bộ test ẩn</span>
                  <p className="mt-1" style={{ color: "var(--ds-text)" }}>
                    Số lượng test ẩn: <strong style={{ color: "var(--ds-text-strong)" }}>{hiddenTestCount}</strong>. Đầu
                    vào/đầu ra đề ngầm không hiển thị trong bản xem trước thông thường.
                  </p>
                </div>
                {canViewHidden && draftId && (
                  <button
                    type="button"
                    className="ds-btn ds-btn-sm min-h-[44px]"
                    aria-expanded={hiddenOpen}
                    onClick={() => (hiddenOpen ? setHiddenOpen(false) : void loadHiddenTests())}
                  >
                    {hiddenOpen ? "Ẩn đề ngầm" : "Xem đề ngầm"}
                  </button>
                )}
              </div>

              {canViewHidden && hiddenOpen && (
                <div className="mt-4 space-y-3">
                  {hiddenError && (
                    <NoticeBanner
                      tone="danger"
                      title={`Không mở được đề ngầm · ${hiddenError.code}`}
                      action={
                        <button
                          type="button"
                          className="ds-btn ds-btn-sm min-h-[44px]"
                          onClick={() => void loadHiddenTests()}
                        >
                          Thử lại
                        </button>
                      }
                    >
                      {hiddenError.message}
                    </NoticeBanner>
                  )}
                  {hiddenLoading && (
                    <div aria-busy="true" aria-live="polite" role="status" className="a2-skeleton-block a2-skeleton" />
                  )}
                  {!hiddenLoading && !hiddenError && hiddenTests && (
                    <div className="space-y-3">
                      {hiddenTests.length === 0 && (
                        <p style={{ color: "var(--ds-muted)" }}>Chưa có test ẩn nào được lưu.</p>
                      )}
                      {hiddenTests.map((test, idx) => (
                        <div key={`${String(test.input ?? "")}-${idx}`} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div>
                            <span className="ds-label">
                              Đầu vào ẩn #{idx + 1}{test.kind ? ` · ${test.kind}` : ""}
                            </span>
                            <pre className="mt-1 overflow-x-auto p-3 font-mono text-xs" style={CODE_STYLE}>
                              {test.input}
                            </pre>
                          </div>
                          <div>
                            <span className="ds-label">Đầu ra ẩn #{idx + 1}</span>
                            <pre className="mt-1 overflow-x-auto p-3 font-mono text-xs" style={CODE_STYLE}>
                              {test.output}
                            </pre>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {active === "solution" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="ds-label">Lời giải tham khảo · {language}</span>
              <span className="ds-badge">CHỈ OWNER / STAFF</span>
            </div>
            {solutionSource ? (
              editable && onEditSolution ? (
                <div className="space-y-1">
                  <CodeEditor language={language} value={solutionSource} onChange={onEditSolution} />
                  <p style={{ color: "var(--ds-muted)" }}>
                    Chỉnh sửa lời giải đánh dấu «Đã chỉnh tay» và cần chạy lại kiểm chứng.
                  </p>
                </div>
              ) : (
                <pre className="overflow-x-auto p-3 font-mono text-xs" style={CODE_STYLE}>
                  {solutionSource}
                </pre>
              )
            ) : (
              <p style={{ color: "var(--ds-muted)" }}>Chưa có lời giải tham khảo.</p>
            )}
            {explanation && (
              <div>
                <span className="ds-label">Giải thích thuật toán</span>
                <Markdown source={explanation} />
              </div>
            )}
          </div>
        )}

        {active === "validation" && (
          <ValidationReport
            status={validationStatus}
            report={validationReport}
            validating={validating}
            onValidate={onValidate}
            canValidate={canValidate}
          />
        )}
      </div>
    </section>
  );
}
