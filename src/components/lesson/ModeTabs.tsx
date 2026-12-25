"use client";

import { useRef } from "react";

export type LessonModeTab = "quick" | "guided" | "edit" | "history";

const TABS: Array<{ id: LessonModeTab; label: string; index: string }> = [
  { id: "quick", label: "Tạo nhanh", index: "01" },
  { id: "guided", label: "Hướng dẫn", index: "02" },
  { id: "edit", label: "Biên tập", index: "03" },
  { id: "history", label: "Lịch sử", index: "04" },
];

export function ModeTabs({
  active,
  onChange,
  idPrefix = "lesson-mode",
}: {
  active: LessonModeTab;
  onChange: (tab: LessonModeTab) => void;
  idPrefix?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, current: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % TABS.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (current - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    if (next === null) return;
    event.preventDefault();
    onChange(TABS[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Chế độ tạo và quản lý bài học"
      className="flex flex-wrap gap-1 border-b"
      style={{ borderColor: "var(--ds-border-strong)" }}
    >
      {TABS.map((tab, idx) => {
        const selected = active === tab.id;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            id={`${idPrefix}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, idx)}
            className="ds-btn ds-btn-ghost min-h-[44px] rounded-none border-b-2 px-4 focus-visible:outline-2 focus-visible:outline-[var(--ds-accent)]"
            style={{
              borderBottomColor: selected ? "var(--ds-accent)" : "transparent",
              color: selected ? "var(--ds-accent)" : "var(--ds-muted)",
              background: selected ? "var(--ds-accent-soft)" : "transparent",
            }}
          >
            <span aria-hidden="true" className="opacity-70">
              {tab.index}
            </span>
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
