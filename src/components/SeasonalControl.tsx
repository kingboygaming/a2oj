"use client";

import { useRef } from "react";
import {
  getSeasonalPreferenceSnapshot,
  setSeasonalMode,
  setSeasonalPreview,
} from "@/lib/seasonal/preferences";
import { THEME_IDS, isThemeId } from "@/lib/seasonal/theme-catalog";
import type { SeasonalPreferenceMode, ThemeId } from "@/lib/seasonal/types";
import {
  SEASONAL_THEME_LABELS,
  retrySeasonalFetch,
  useSeasonalView,
} from "./SeasonalExperience";

const MODES: readonly { mode: SeasonalPreferenceMode; label: string }[] = [
  { mode: "auto", label: "Tự động" },
  { mode: "off", label: "Tắt hiệu ứng mùa lễ" },
  { mode: "preview", label: "Xem trước" },
];

const ROW_STYLE: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
  minHeight: 44,
  padding: "6px 10px",
  border: "1px solid var(--ds-border)",
  borderRadius: "var(--ds-radius, 0px)",
  background: "var(--ds-surface)",
  color: "var(--ds-text)",
  fontFamily: "var(--ds-mono)",
  fontSize: "12px",
  textAlign: "left",
  cursor: "pointer",
};

export function SeasonalControl() {
  const view = useSeasonalView();
  const groupRef = useRef<HTMLDivElement>(null);
  const { preference, autoEvent, apiStatus } = view;
  const previewTheme: ThemeId | null =
    preference.mode === "preview" && isThemeId(preference.previewThemeId)
      ? preference.previewThemeId
      : null;

  const applyMode = (mode: SeasonalPreferenceMode) => {
    if (mode === "preview") {
      const current = getSeasonalPreferenceSnapshot();
      setSeasonalPreview(
        isThemeId(current.previewThemeId)
          ? current.previewThemeId
          : previewTheme ?? autoEvent?.themeId ?? THEME_IDS[0],
      );
      return;
    }
    setSeasonalMode(mode);
  };

  const onRadioKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = MODES.findIndex((item) => item.mode === preference.mode);
    let nextIndex = -1;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        nextIndex = (Math.max(currentIndex, 0) + 1) % MODES.length;
        break;
      case "ArrowUp":
      case "ArrowLeft":
        nextIndex = (Math.max(currentIndex, 0) - 1 + MODES.length) % MODES.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = MODES.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    const nextMode = MODES[nextIndex].mode;
    applyMode(nextMode);
    requestAnimationFrame(() => {
      groupRef.current
        ?.querySelector<HTMLButtonElement>(`[data-seasonal-mode="${nextMode}"]`)
        ?.focus();
    });
  };

  return (
    <section
      id="seasonal-controls"
      aria-labelledby="seasonal-controls-title"
      style={{
        borderTop: "1px solid var(--ds-border)",
        paddingTop: 12,
        marginTop: 12,
        color: "var(--ds-text)",
      }}
    >
      <div id="seasonal-controls-title" className="ds-mobile-group-label" style={{ marginBottom: 8 }}>
        Trải nghiệm mùa lễ
      </div>

      <div
        ref={groupRef}
        role="radiogroup"
        aria-labelledby="seasonal-controls-title"
        onKeyDown={onRadioKeyDown}
        style={{ display: "grid", gap: 6 }}
      >
        {MODES.map(({ mode, label }) => {
          const selected = preference.mode === mode;
          return (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              data-seasonal-mode={mode}
              onClick={() => applyMode(mode)}
              style={{
                ...ROW_STYLE,
                background: selected ? "var(--ds-accent-soft)" : "var(--ds-surface)",
                borderColor: selected ? "var(--ds-accent)" : "var(--ds-border)",
                color: "var(--ds-text-strong)",
              }}
            >
              <span>{label}</span>
              <span
                aria-hidden="true"
                style={{
                  width: 10,
                  height: 10,
                  flexShrink: 0,
                  border: `1px solid ${selected ? "var(--ds-accent)" : "var(--ds-border-strong)"}`,
                  background: selected ? "var(--ds-accent)" : "transparent",
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Trạng thái lịch: loading chỉ nằm trong panel, không chặn trang. */}
      {apiStatus === "loading" && (
        <div role="status" aria-label="Đang tải lịch mùa lễ" style={{ marginTop: 10 }}>
          <span className="a2-skeleton a2-skeleton-line" style={{ display: "block", width: "75%" }} />
          <span className="a2-skeleton a2-skeleton-line" style={{ display: "block", width: "50%" }} />
        </div>
      )}

      {apiStatus === "error" && (
        <div
          className="ds-notice"
          role="status"
          style={{
            marginTop: 10,
            padding: 10,
            border: "1px solid var(--ds-border)",
            borderRadius: "var(--ds-radius, 0px)",
            background: "var(--ds-surface)",
            color: "var(--ds-text)",
            fontSize: "11.5px",
            lineHeight: 1.5,
          }}
        >
          <p style={{ margin: "0 0 8px" }}>
            Không tải được lịch mùa lễ. Đang dùng giao diện mặc định.
          </p>
          <button
            type="button"
            onClick={retrySeasonalFetch}
            style={{
              ...ROW_STYLE,
              minHeight: 44,
              justifyContent: "center",
              color: "var(--ds-accent)",
            }}
          >
            Thử lại
          </button>
        </div>
      )}

      {apiStatus === "ready" && !autoEvent && (
        <div
          className="ds-empty"
          style={{
            marginTop: 10,
            padding: "14px 10px",
            border: "1px solid var(--ds-border)",
            fontSize: "11.5px",
            lineHeight: 1.5,
          }}
        >
          Không có sự kiện mùa lễ nào đang diễn ra
        </div>
      )}

      {apiStatus === "ready" && autoEvent && (
        <p style={{ margin: "10px 0 0", color: "var(--ds-muted)", fontSize: "11.5px" }}>
          Đang diễn ra: <span style={{ color: "var(--ds-text)" }}>{autoEvent.name}</span>
        </p>
      )}

      {/* Thanh xem trước cố định trong panel. */}
      {previewTheme && (
        <div
          style={{
            marginTop: 10,
            padding: 10,
            border: "1px solid var(--ds-accent)",
            borderRadius: "var(--ds-radius, 0px)",
            background: "var(--ds-accent-soft)",
            color: "var(--ds-text-strong)",
            fontSize: "11.5px",
            lineHeight: 1.5,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <span>Đang xem trước: {SEASONAL_THEME_LABELS[previewTheme]}</span>
            <button
              type="button"
              onClick={() => setSeasonalMode("auto")}
              style={{
                minHeight: 44,
                padding: "0 10px",
                border: "1px solid var(--ds-border-strong)",
                borderRadius: "var(--ds-radius, 0px)",
                background: "var(--ds-surface)",
                color: "var(--ds-text-strong)",
                fontFamily: "var(--ds-mono)",
                fontSize: "11.5px",
                cursor: "pointer",
              }}
            >
              Về tự động
            </button>
          </div>
          <div style={{ color: "var(--ds-muted)", marginTop: 4 }}>Chỉ áp dụng trên thiết bị này</div>
        </div>
      )}

      {/* Sổ themes: xem trước bất kỳ lễ nào trong catalog, kể cả ngoài lịch. */}
      <ul
        aria-label="Danh mục giao diện mùa lễ"
        style={{ listStyle: "none", margin: "10px 0 0", padding: 0, display: "grid", gap: 6 }}
      >
        {THEME_IDS.map((themeId) => (
          <li key={themeId} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 6 }}>
            <div
              style={{
                ...ROW_STYLE,
                cursor: "default",
                borderColor: "var(--ds-border)",
                color: "var(--ds-text)",
              }}
            >
              {SEASONAL_THEME_LABELS[themeId]}
            </div>
            <button
              type="button"
              aria-label={`Xem trước giao diện ${SEASONAL_THEME_LABELS[themeId]}`}
              onClick={() => setSeasonalPreview(themeId)}
              style={{
                ...ROW_STYLE,
                minWidth: 88,
                justifyContent: "center",
                color: previewTheme === themeId ? "var(--ds-text-strong)" : "var(--ds-accent)",
                borderColor: previewTheme === themeId ? "var(--ds-accent)" : "var(--ds-border)",
                background: previewTheme === themeId ? "var(--ds-accent-soft)" : "var(--ds-surface)",
              }}
            >
              Xem trước
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
