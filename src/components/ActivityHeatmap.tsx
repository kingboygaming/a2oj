"use client";

import { useMemo, useState } from "react";
import { CalendarRange, Flame, Trophy } from "lucide-react";

export type DailyActivityMap = Record<string, { count: number; acCount: number }>;

interface ActivityHeatmapProps {
  data: DailyActivityMap;
  totalSubmissionsInYear: number;
  currentStreak: number;
  longestStreak: number;
  className?: string;
}

export function ActivityHeatmap({
  data,
  totalSubmissionsInYear,
  currentStreak,
  longestStreak,
  className = "",
}: ActivityHeatmapProps) {
  const [hovered, setHovered] = useState<{
    formattedDate: string;
    count: number;
    acCount: number;
    x: number;
    y: number;
  } | null>(null);

  const { weeks, monthLabels, activeDaysCount } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endDayOfWeek = today.getDay();
    const daysToSunday = endDayOfWeek === 0 ? 0 : 7 - endDayOfWeek;
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + daysToSunday);

    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - 52 * 7 + 1);

    const generatedWeeks: Array<
      Array<{
        date: Date;
        dateStr: string;
        count: number;
        acCount: number;
        isFuture: boolean;
        isToday: boolean;
      }>
    > = [];

    const months: Array<{ label: string; weekIndex: number }> = [];
    let lastMonth = -1;
    let activeDays = 0;

    const curr = new Date(startDate);
    for (let w = 0; w < 52; w++) {
      const week: (typeof generatedWeeks)[0] = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = curr.toISOString().split("T")[0];
        const isFuture = curr > today;
        const isToday =
          curr.getDate() === today.getDate() &&
          curr.getMonth() === today.getMonth() &&
          curr.getFullYear() === today.getFullYear();

        const entry = data[dateStr] || { count: 0, acCount: 0 };
        if (!isFuture && entry.count > 0) activeDays++;

        if (d === 0) {
          const currentMonth = curr.getMonth();
          if (currentMonth !== lastMonth) {
            months.push({ label: `Th${currentMonth + 1}`, weekIndex: w });
            lastMonth = currentMonth;
          }
        }

        week.push({
          date: new Date(curr),
          dateStr,
          count: isFuture ? 0 : entry.count,
          acCount: isFuture ? 0 : entry.acCount,
          isFuture,
          isToday,
        });

        curr.setDate(curr.getDate() + 1);
      }
      generatedWeeks.push(week);
    }

    return { weeks: generatedWeeks, monthLabels: months, activeDaysCount: activeDays };
  }, [data]);

  function showTooltip(target: HTMLElement, day: (typeof weeks)[number][number]) {
    const rect = target.getBoundingClientRect();
    setHovered({
      formattedDate: day.date.toLocaleDateString("vi-VN", {
        weekday: "short",
        day: "numeric",
        month: "numeric",
        year: "numeric",
      }),
      count: day.count,
      acCount: day.acCount,
      x: rect.left + rect.width / 2,
      y: rect.top,
    });
  }

  function getLevel(count: number, acCount: number, isFuture: boolean) {
    if (isFuture) {
      return "cursor-default border border-dashed border-[var(--ds-border)] opacity-40";
    }
    if (count === 0) {
      return "bg-[color-mix(in_srgb,var(--ds-muted)_16%,transparent)] hover:bg-[color-mix(in_srgb,var(--ds-muted)_30%,transparent)]";
    }
    if (acCount > 0 && count >= 8) {
      return "bg-[var(--ds-success)] ring-1 ring-[var(--ds-success)] ring-offset-1 ring-offset-[var(--ds-surface)]";
    }
    if (count >= 6) return "bg-[color-mix(in_srgb,var(--ds-success)_72%,transparent)]";
    if (count >= 3) return "bg-[color-mix(in_srgb,var(--ds-success)_48%,transparent)]";
    return "bg-[color-mix(in_srgb,var(--ds-success)_28%,transparent)]";
  }

  return (
    <section
      className={`ds-section-block ds-heatmap ${className}`}
      aria-labelledby="activity-heading"
    >
      <div className="ds-section-head">
        <div>
          <p className="ds-eyebrow">52 tuần gần nhất</p>
          <h2 id="activity-heading" className="flex items-center gap-2">
            <CalendarRange className="text-[var(--ds-accent)]" aria-hidden="true" />
            Biểu đồ đóng góp &amp; nộp bài
          </h2>
        </div>

        <div className="ds-heatmap-streaks">
          <span className="ds-stamp ds-stamp-warning">
            <Flame className="size-3" aria-hidden="true" />
            Chuỗi {currentStreak} ngày
          </span>
          <span className="ds-stamp ds-stamp-accent">
            <Trophy className="size-3" aria-hidden="true" />
            Kỷ lục {longestStreak} ngày
          </span>
        </div>
      </div>

      <div className="ds-heatmap-body">
        <div
          className="ds-heatmap-scroll"
          role="region"
          tabIndex={0}
          aria-label="Biểu đồ hoạt động theo ngày, cuộn ngang"
        >
          <div className="inline-block min-w-[1260px] select-none">
            <div className="relative mb-2 h-4 text-[10px] font-medium text-[var(--ds-muted)]">
              {monthLabels.map(({ label, weekIndex }) => (
                <span key={`${label}-${weekIndex}`} className="absolute" style={{ left: `${weekIndex * 24 + 26}px` }}>
                  {label}
                </span>
              ))}
            </div>

            <div className="flex gap-0">
              <div className="flex flex-col justify-between pr-2 py-0.5 text-[10px] font-medium leading-4 text-[var(--ds-muted)]">
                <span>T2</span>
                <span>T4</span>
                <span>T6</span>
                <span>CN</span>
              </div>

              <div className="flex gap-0">
                {weeks.map((week, wIndex) => (
                  <div key={wIndex} className="flex flex-col gap-0">
                    {week.map((day) => (
                      <button
                        key={day.dateStr}
                        type="button"
                        disabled={day.isFuture}
                        onMouseEnter={(e) => {
                          if (!day.isFuture) showTooltip(e.currentTarget, day);
                        }}
                        onMouseLeave={() => setHovered(null)}
                        onFocus={(e) => {
                          if (!day.isFuture) showTooltip(e.currentTarget, day);
                        }}
                        onBlur={() => setHovered(null)}
                        className="ds-heatmap-day"
                        aria-label={`${day.dateStr}: ${day.count} bài`}
                      >
                        <span
                          className={`ds-heatmap-cell ${getLevel(day.count, day.acCount, day.isFuture)} ${
                            day.isToday ? "ring-2 ring-[var(--ds-accent)] ring-offset-1 ring-offset-[var(--ds-surface)]" : ""
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {hovered && (
          <div
            className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full rounded-[var(--ds-radius-sm)] border border-[var(--ds-border)] bg-[var(--ds-surface-2)] px-3 py-1.5 text-xs text-[var(--ds-text)] shadow-lg"
            style={{ left: `${hovered.x}px`, top: `${hovered.y - 8}px` }}
          >
            <div className="font-semibold text-[var(--ds-text-strong)]">{hovered.formattedDate}</div>
            <div className="mt-0.5 text-[11px] text-[var(--ds-muted)]">
              {hovered.count === 0 ? "Không có bài nộp" : (
                <>
                  <span className="font-semibold text-[var(--ds-accent)]">{hovered.count}</span> bài nộp
                  {hovered.acCount > 0 && <span className="font-medium text-[var(--ds-success)]"> ({hovered.acCount} AC)</span>}
                </>
              )}
            </div>
          </div>
        )}

        <div className="ds-heatmap-foot">
          <div className="ds-heatmap-totals">
            <span>Tổng: <strong>{totalSubmissionsInYear.toLocaleString("vi-VN")}</strong> lượt</span>
            <span>Hoạt động: <strong>{activeDaysCount}</strong>/365 ngày</span>
          </div>
          <div className="ds-heatmap-legend">
            <span>Ít</span>
            <span className="ds-heatmap-swatch" data-level="0" />
            <span className="ds-heatmap-swatch" data-level="1" />
            <span className="ds-heatmap-swatch" data-level="2" />
            <span className="ds-heatmap-swatch" data-level="3" />
            <span className="ds-heatmap-swatch" data-level="4" />
            <span>Nhiều</span>
          </div>
        </div>
      </div>
    </section>
  );
}