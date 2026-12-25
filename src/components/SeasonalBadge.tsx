"use client";

import { useEffect, useState } from "react";
import { SEASONAL_THEME_LABELS, useSeasonalView } from "./SeasonalExperience";
import type { ThemeId } from "@/lib/seasonal/types";

export const SEASONAL_PANEL_OPEN_EVENT = "a2oj:open-seasonal-panel";
export const SEASONAL_PANEL_CLOSE_EVENT = "a2oj:close-seasonal-panel";

export function SeasonalBadge() {
  const view = useSeasonalView();
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const close = () => setExpanded(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(".ds-header-tools, #settings-dropdown, #seasonal-controls")
      ) {
        return;
      }
      close();
    };
    window.addEventListener(SEASONAL_PANEL_CLOSE_EVENT, close);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onDocumentClick);
    return () => {
      window.removeEventListener(SEASONAL_PANEL_CLOSE_EVENT, close);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onDocumentClick);
    };
  }, []);

  const { preference, autoEvent, state } = view;
  const isOff = preference.mode === "off";
  const activeTheme: ThemeId | null =
    preference.mode === "auto"
      ? autoEvent?.themeId ?? null
      : preference.mode === "preview"
        ? state.themeId
        : null;
  const isPreview = preference.mode === "preview";

  // Auto không có lễ → ẩn hoàn toàn; chỉ hiện stamp khi off hoặc có mùa lễ áp dụng.
  if (!isOff && !activeTheme) return null;

  const seasonName =
    preference.mode === "auto"
      ? autoEvent?.name ?? ""
      : activeTheme
        ? SEASONAL_THEME_LABELS[activeTheme]
        : "";
  const label = isOff
    ? "MẶC ĐỊNH"
    : isPreview
      ? `MÙA LỄ · ${seasonName}`
      : `MÙA LỄ · ${seasonName}`;
  const ariaLabel = isOff
    ? "Hiệu ứng mùa lễ đang tắt. Mở bảng điều khiển trải nghiệm mùa lễ"
    : `${isPreview ? "Đang xem trước" : "Mùa lễ đang diễn ra"}: ${seasonName}. Mở bảng điều khiển trải nghiệm mùa lễ`;

  return (
    <button
      type="button"
      className={`ds-stamp a2-seasonal-badge${isOff ? " a2-seasonal-badge-off" : ""}`}
      aria-label={ariaLabel}
      aria-haspopup="true"
      aria-expanded={expanded}
      aria-controls="seasonal-controls"
      title={ariaLabel}
      onClick={() => {
        setExpanded(true);
        window.dispatchEvent(new CustomEvent(SEASONAL_PANEL_OPEN_EVENT));
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        height: 44,
        minWidth: 44,
        paddingInline: 10,
        border: `1px solid ${isOff ? "var(--ds-border)" : "var(--season-accent, var(--ds-border-strong))"}`,
        borderRadius: "var(--ds-radius-badge, 0px)",
        background: "var(--ds-surface)",
        color: isOff ? "var(--ds-muted)" : "var(--ds-text)",
        whiteSpace: "nowrap",
        maxWidth: 168,
        overflow: "hidden",
        textOverflow: "ellipsis",
        cursor: "pointer",
      }}
    >
      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
    </button>
  );
}
