import type { ThemeId } from "./types";

/** Danh mục themeId hợp lệ — allowlist duy nhất cho admin API và client. */
export const THEME_IDS = [
  "noel",
  "new-year",
  "valentine",
  "intl-womens-day",
  "april-fools",
  "labor-day",
  "vn-national-day",
  "halloween",
  "tet-nguyen-dan",
] as const satisfies readonly ThemeId[];

const THEME_ID_SET: ReadonlySet<string> = new Set<string>(THEME_IDS);

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === "string" && THEME_ID_SET.has(v);
}
