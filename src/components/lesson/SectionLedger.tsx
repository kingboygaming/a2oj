"use client";

import { useState } from "react";
import { CodeEditor } from "@/components/CodeEditor";
import {
  pickString,
  SCOPE_OPTIONS,
  SECTION_LABELS,
  type LessonContent,
  type LessonLanguage,
  type LessonSampleTest,
  type RegenerateSection,
} from "./types";

const SECTION_ORDER: RegenerateSection[] = ["statement", "samples", "hidden", "solution", "explanation"];

type ScopeValue = (typeof SCOPE_OPTIONS)[number]["value"];

export function SectionLedger({
  content,
  sampleTests,
  hiddenTestCount,
  language,
  manualEdits,
  regeneratingSection,
  readOnly = false,
  onManualEdit,
  onEditStatement,
  onEditSamples,
  onEditSolution,
  onEditExplanation,
  onRegenerate,
}: {
  content: LessonContent | null | undefined;
  sampleTests: LessonSampleTest[];
  hiddenTestCount: number;
  language: LessonLanguage;
  manualEdits: Partial<Record<RegenerateSection, boolean>>;
  regeneratingSection: RegenerateSection | null;
  readOnly?: boolean;
  onManualEdit: (section: RegenerateSection) => void;
  onEditStatement: (value: string) => void;
  onEditSamples: (tests: LessonSampleTest[]) => void;
  onEditSolution: (source: string) => void;
  onEditExplanation: (value: string) => void;
  onRegenerate: (section: RegenerateSection, keepManualEdits: boolean) => void;
}) {
  const [barOpen, setBarOpen] = useState<RegenerateSection | null>(null);
  const [editing, setEditing] = useState<RegenerateSection | null>(null);
  const [scopes, setScopes] = useState<Partial<Record<RegenerateSection, ScopeValue>>>({});
  const [keepManual, setKeepManual] = useState(true);

  const statement = pickString(content, "problemStatement", "problem_statement");
  const explanation = pickString(content, "solutionExplanation", "solution_explanation");
  const solution = content?.referenceSolution ?? content?.reference_solution;
  const solutionSource = solution?.source ?? "";

  function defaultScope(section: RegenerateSection): ScopeValue {
    if (section === "statement") return "outline";
    if (section === "solution") return "solution";
    if (section === "samples" || section === "hidden") return "examples";
    return "content";
  }

  function resizeSamples(count: number) {
    const next = [...sampleTests];
    while (next.length < count) next.push({ input: "", output: "" });
    onEditSamples(next.slice(0, count));
    onManualEdit("samples");
  }

  function updateSample(index: number, field: "input" | "output", value: string) {
    const next = sampleTests.map((test, idx) => (idx === index ? { ...test, [field]: value } : test));
    onEditSamples(next);
    onManualEdit("samples");
  }

  return (
    <section aria-label="Cấu trúc phần bài học" className="ds-panel">
      <div className="ds-panel-header">
        <div>
          <span className="ds-eyebrow">BIÊN TẬP THEO PHẦN</span>
          <h2 className="mt-1" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h3)" }}>
            Sổ phần bài học
          </h2>
        </div>
        <span className="ds-badge">5 PHẦN · TÁI SINH ĐỘC LẬP</span>
      </div>
      <div className="divide-y" style={{ borderColor: "var(--ds-border)" }}>
        {SECTION_ORDER.map((section, idx) => {
          const isRegenerating = regeneratingSection === section;
          const isBarOpen = barOpen === section;
          const selectedScope = scopes[section] ?? defaultScope(section);
          const isEditing = editing === section;
          return (
            <div key={section} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs" style={{ color: "var(--ds-accent)" }}>
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span style={{ color: "var(--ds-text-strong)" }}>{SECTION_LABELS[section]}</span>
                  {section === "samples" && <span className="ds-badge">{sampleTests.length} mẫu</span>}
                  {section === "hidden" && <span className="ds-badge">{hiddenTestCount} ẩn</span>}
                  {manualEdits[section] && (
                    <span className="ds-stamp ds-stamp-warning" title="Đã chỉnh sửa tay — cần chạy lại kiểm chứng">
                      Đã chỉnh tay
                    </span>
                  )}
                  {isRegenerating && <span className="ds-stamp">Đang tạo lại…</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {!readOnly && section !== "hidden" && (
                    <button
                      type="button"
                      className="ds-btn ds-btn-sm min-h-[44px]"
                      aria-expanded={isEditing}
                      onClick={() => setEditing(isEditing ? null : section)}
                    >
                      {isEditing ? "Đóng sửa tay" : "Chỉnh tay"}
                    </button>
                  )}
                  {!readOnly && (
                    <button
                      type="button"
                      className="ds-btn ds-btn-sm min-h-[44px]"
                      aria-expanded={isBarOpen}
                      disabled={regeneratingSection !== null}
                      onClick={() => setBarOpen(isBarOpen ? null : section)}
                    >
                      Tạo lại
                    </button>
                  )}
                </div>
              </div>

              {isBarOpen && (
                <div
                  className="mt-3 space-y-3 border p-3"
                  style={{ borderColor: "var(--ds-border-strong)", background: "var(--ds-surface)" }}
                >
                  <span className="ds-label">Phạm vi tạo lại (không ghi đè các phần khác)</span>
                  <div
                    role="radiogroup"
                    aria-label={`Phạm vi tạo lại cho ${SECTION_LABELS[section]}`}
                    className="flex flex-wrap gap-2"
                  >
                    {SCOPE_OPTIONS.map((option) => {
                      const selected = selectedScope === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setScopes((prev) => ({ ...prev, [section]: option.value }))}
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
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[var(--ds-accent)]"
                      checked={keepManual}
                      onChange={(event) => setKeepManual(event.target.checked)}
                    />
                    Giữ phần đã sửa tay
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="ds-btn ds-btn-primary ds-btn-sm min-h-[44px]"
                      disabled={regeneratingSection !== null}
                      onClick={() => {
                        const scope = SCOPE_OPTIONS.find((option) => option.value === selectedScope);
                        const target = scope?.section ?? section;
                        setBarOpen(null);
                        onRegenerate(target, keepManual);
                      }}
                    >
                      Xác nhận tạo lại
                    </button>
                    <button
                      type="button"
                      className="ds-btn ds-btn-ghost ds-btn-sm min-h-[44px]"
                      onClick={() => setBarOpen(null)}
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              )}

              {isRegenerating && (
                <div className="mt-3 a2-skeleton-panel" aria-hidden="true">
                  <div className="a2-skeleton a2-skeleton-line" />
                  <div className="a2-skeleton a2-skeleton-line" style={{ width: "72%" }} />
                </div>
              )}

              {isEditing && section === "statement" && (
                <div className="mt-3 space-y-2">
                  <label className="block space-y-2">
                    <span className="ds-label">Đề bài (Markdown)</span>
                    <textarea
                      className="ds-input min-h-[150px] py-3"
                      value={statement}
                      onChange={(event) => {
                        onEditStatement(event.target.value);
                        onManualEdit("statement");
                      }}
                    />
                  </label>
                </div>
              )}

              {isEditing && section === "samples" && (
                <div className="mt-3 space-y-3">
                  {sampleTests.map((test, idx) => (
                    <div key={idx} className="grid grid-cols-1 gap-2 md:grid-cols-2">
                      <label className="block space-y-1">
                        <span className="ds-label">Đầu vào mẫu #{idx + 1}</span>
                        <textarea
                          className="ds-input min-h-[80px] py-2 font-mono"
                          value={test.input}
                          onChange={(event) => updateSample(idx, "input", event.target.value)}
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="ds-label">Đầu ra mẫu #{idx + 1}</span>
                        <textarea
                          className="ds-input min-h-[80px] py-2 font-mono"
                          value={test.output}
                          onChange={(event) => updateSample(idx, "output", event.target.value)}
                        />
                      </label>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="ds-btn ds-btn-sm min-h-[44px]"
                      onClick={() => resizeSamples(sampleTests.length + 1)}
                    >
                      Thêm test mẫu
                    </button>
                    {sampleTests.length > 0 && (
                      <button
                        type="button"
                        className="ds-btn ds-btn-danger ds-btn-sm min-h-[44px]"
                        onClick={() => resizeSamples(sampleTests.length - 1)}
                      >
                        Xóa test mẫu cuối
                      </button>
                    )}
                  </div>
                </div>
              )}

              {isEditing && section === "solution" && (
                <div className="mt-3 space-y-2">
                  <span className="ds-label">Lời giải tham khảo · {language}</span>
                  <CodeEditor
                    language={language}
                    value={solutionSource}
                    onChange={(value) => {
                      onEditSolution(value);
                      onManualEdit("solution");
                    }}
                  />
                </div>
              )}

              {isEditing && section === "explanation" && (
                <div className="mt-3 space-y-2">
                  <label className="block space-y-2">
                    <span className="ds-label">Giải thích thuật toán (Markdown)</span>
                    <textarea
                      className="ds-input min-h-[150px] py-3"
                      value={explanation}
                      onChange={(event) => {
                        onEditExplanation(event.target.value);
                        onManualEdit("explanation");
                      }}
                    />
                  </label>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="ds-panel-footer" style={{ color: "var(--ds-muted)" }}>
        Mọi lần chỉnh tay hoặc tạo lại đều đặt trạng thái về{" "}
        <strong style={{ color: "var(--ds-warning)" }}>CHƯA KIỂM CHỨNG</strong>; chạy lại «Chạy kiểm chứng» trước khi
        xuất bản.
      </div>
    </section>
  );
}
