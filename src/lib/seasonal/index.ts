export type {
  DateRule,
  DateWindow,
  MotionProfile,
  ResolvedSeason,
  SeasonalEventConfig,
  SeasonalEventSource,
  SeasonalPreference,
  SeasonalPreferenceMode,
  SeasonalState,
  ThemeId,
} from "./types";

export {
  isThemeId,
  THEME_IDS,
} from "./theme-catalog";

export {
  getNextBoundary,
  getUpcomingStart,
  hasCachedBoundaryPassed,
  isActive,
  isValidMonthDay,
  isValidTimezone,
  MAX_BOUNDARY_SCHEDULE_MS,
  resolveDateRule,
  TET_LUNAR_DATES,
  TET_TIMEZONE,
} from "./calendar";

export {
  BUILTIN_EVENTS,
  getBuiltinEvents,
  mergeAdminEvents,
  MOTION_BY_THEME,
  motionProfileForTheme,
  rowToSeasonalEventConfig,
} from "./registry";
export type { SeasonalEventRow } from "./registry";

export {
  computeSeasonalState,
  selectActiveEvent,
} from "./resolver";

export {
  getSeasonalPreferenceSnapshot,
  getServerSeasonalPreferenceSnapshot,
  loadSeasonalPreference,
  parseSeasonalPreference,
  saveSeasonalPreference,
  SEASONAL_CHANGE_EVENT,
  SEASONAL_STORAGE_KEY,
  setSeasonalMode,
  setSeasonalPreview,
  subscribeToSeasonalPreference,
} from "./preferences";
