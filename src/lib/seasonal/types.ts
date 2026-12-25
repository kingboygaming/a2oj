/**
 * Kiểu dữ liệu dùng chung cho Seasonal Engine (Module A).
 * Mọi sự kiện (tích hợp sẵn lẫn do admin tạo) đều đi qua cùng một schema.
 */

export type ThemeId =
  | "noel"
  | "new-year"
  | "valentine"
  | "intl-womens-day"
  | "april-fools"
  | "labor-day"
  | "vn-national-day"
  | "halloween"
  | "tet-nguyen-dan";

export type MotionProfile = "snow" | "hearts" | "lantern" | "sparkle" | "confetti" | "none";

export type SeasonalEventSource = "BUILTIN" | "ADMIN";

export type DateRule =
  | {
      kind: "FIXED_SOLAR";
      startMonth: number;
      startDay: number;
      endMonth: number;
      endDay: number;
    }
  | {
      kind: "LUNAR_TET";
      eveOffsetDays: number;
      durationDays: number;
    }
  | {
      kind: "DATE_RANGE";
      startAt: string;
      endAt: string;
    };

export interface SeasonalEventConfig {
  eventId: string;
  name: string;
  rule: DateRule;
  timezone: string;
  themeId: ThemeId;
  priority: number;
  enabled: boolean;
  source: SeasonalEventSource;
  motionProfile: MotionProfile;
}

export interface ResolvedSeason {
  eventId: string;
  name: string;
  themeId: ThemeId;
  priority: number;
  motionProfile: MotionProfile;
  startsAt: string | null;
  endsAt: string | null;
}

export type SeasonalPreferenceMode = "auto" | "off" | "preview";

export interface SeasonalPreference {
  mode: SeasonalPreferenceMode;
  previewThemeId?: string;
}

export interface SeasonalState {
  themeId: ThemeId | null;
  event: ResolvedSeason | null;
}

export interface DateWindow {
  startsAt: Date;
  endsAt: Date;
}
