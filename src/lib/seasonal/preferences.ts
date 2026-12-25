import { isThemeId } from "./theme-catalog";
import type { SeasonalPreference, SeasonalPreferenceMode } from "./types";

/** Client-only preference store — tách biệt hoàn toàn khỏi `a2oj:bg` / `data-theme` / `data-led`. */
export const SEASONAL_STORAGE_KEY = "a2oj:seasonal";
export const SEASONAL_CHANGE_EVENT = "a2oj-seasonal-change";

const DEFAULT_PREFERENCE: SeasonalPreference = { mode: "auto" };
const MODES: ReadonlySet<string> = new Set<SeasonalPreferenceMode>(["auto", "off", "preview"]);
let cachedPreference: SeasonalPreference = DEFAULT_PREFERENCE;

function normalizePreference(value: unknown): SeasonalPreference {
  if (typeof value !== "object" || value === null) return DEFAULT_PREFERENCE;
  const candidate = value as Record<string, unknown>;
  const mode = candidate.mode;
  if (typeof mode !== "string" || !MODES.has(mode)) return DEFAULT_PREFERENCE;
  if (mode === "preview") {
    return isThemeId(candidate.previewThemeId)
      ? { mode: "preview", previewThemeId: candidate.previewThemeId }
      : DEFAULT_PREFERENCE;
  }
  return { mode: mode as SeasonalPreferenceMode };
}

export function parseSeasonalPreference(raw: string | null): SeasonalPreference {
  if (!raw) return DEFAULT_PREFERENCE;
  try {
    return normalizePreference(JSON.parse(raw));
  } catch {
    return DEFAULT_PREFERENCE;
  }
}

export function loadSeasonalPreference(): SeasonalPreference {
  if (typeof window === "undefined") return DEFAULT_PREFERENCE;
  try {
    cachedPreference = parseSeasonalPreference(window.localStorage.getItem(SEASONAL_STORAGE_KEY));
  } catch {
    cachedPreference = DEFAULT_PREFERENCE;
  }
  return cachedPreference;
}

export function saveSeasonalPreference(pref: SeasonalPreference): void {
  if (typeof window === "undefined") return;
  const normalized = normalizePreference(pref);
  try {
    window.localStorage.setItem(SEASONAL_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Bộ nhớ trình duyệt bị chặn: vẫn giữ trạng thái trong phiên hiện tại.
  }
  cachedPreference = normalized;
  window.dispatchEvent(new Event(SEASONAL_CHANGE_EVENT));
}

/** Đăng ký lắng nghe thay đổi cùng tab và đa tab (dùng với useSyncExternalStore). */
export function subscribeToSeasonalPreference(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  function onStorageChange(event: StorageEvent) {
    if (event.key !== SEASONAL_STORAGE_KEY && event.key !== null) return;
    loadSeasonalPreference();
    window.dispatchEvent(new Event(SEASONAL_CHANGE_EVENT));
  }
  window.addEventListener(SEASONAL_CHANGE_EVENT, callback);
  window.addEventListener("storage", onStorageChange);
  return () => {
    window.removeEventListener(SEASONAL_CHANGE_EVENT, callback);
    window.removeEventListener("storage", onStorageChange);
  };
}

export function getSeasonalPreferenceSnapshot(): SeasonalPreference {
  return cachedPreference;
}

/** Server snapshot cố định để tránh hydration mismatch. */
export function getServerSeasonalPreferenceSnapshot(): SeasonalPreference {
  return { mode: "auto" };
}

export function setSeasonalMode(mode: SeasonalPreferenceMode): void {
  if (!MODES.has(mode)) {
    saveSeasonalPreference(DEFAULT_PREFERENCE);
    return;
  }
  const current = getSeasonalPreferenceSnapshot();
  saveSeasonalPreference(
    mode === "preview"
      ? { mode, previewThemeId: isThemeId(current.previewThemeId) ? current.previewThemeId : undefined }
      : { mode },
  );
}

export function setSeasonalPreview(themeId: string): void {
  if (!isThemeId(themeId)) {
    saveSeasonalPreference(DEFAULT_PREFERENCE);
    return;
  }
  saveSeasonalPreference({ mode: "preview", previewThemeId: themeId });
}
