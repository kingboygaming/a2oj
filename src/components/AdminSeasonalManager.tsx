"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BUILTIN_EVENTS } from "@/lib/seasonal/registry";
import { THEME_IDS, isThemeId } from "@/lib/seasonal/theme-catalog";
import type { ThemeId } from "@/lib/seasonal/types";
import { setSeasonalPreview, setSeasonalMode } from "@/lib/seasonal/preferences";

const THEME_LABELS: Record<ThemeId, string> = {
  noel: "Giáng sinh",
  "new-year": "Tết Dương lịch",
  valentine: "Valentine",
  "intl-womens-day": "Quốc tế Phụ nữ",
  "april-fools": "Ngày Cá tháng Tư",
  "labor-day": "Quốc tế Lao động",
  "vn-national-day": "Quốc khánh Việt Nam",
  halloween: "Halloween",
  "tet-nguyen-dan": "Tết Nguyên Đán",
};

export interface AdminSeasonalRow {
  id: string;
  eventId: string;
  name: string;
  timezone: string;
  ruleType: string;
  startAt: string | null;
  endAt: string | null;
  themeId: string;
  priority: number;
  enabled: boolean;
}

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function AdminSeasonalManager({ initialEvents }: { initialEvents: AdminSeasonalRow[] }) {
  const router = useRouter();
  const [eventId, setEventId] = useState("");
  const [name, setName] = useState("");
  const [themeId, setThemeId] = useState<ThemeId>("noel");
  const [timezone, setTimezone] = useState("Asia/Ho_Chi_Minh");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [priority, setPriority] = useState(50);
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);
    if (!startAt || !endAt || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      setError("Vui lòng chọn thời điểm bắt đầu và kết thúc hợp lệ.");
      return;
    }
    if (endDate <= startDate) {
      setError("Thời điểm kết thúc phải sau thời điểm bắt đầu.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/seasonal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          eventId: eventId.trim(),
          name: name.trim(),
          themeId,
          timezone: timezone.trim(),
          ruleType: "DATE_RANGE",
          startAt: startDate.toISOString(),
          endAt: endDate.toISOString(),
          priority,
          enabled,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Không lưu được sự kiện mùa lễ.");
        return;
      }
      setSuccess(`Đã lưu sự kiện "${name.trim()}".`);
      setEventId("");
      setName("");
      setStartAt("");
      setEndAt("");
      router.refresh();
    } catch {
      setError("Không kết nối được máy chủ. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(row: AdminSeasonalRow) {
    setError(null);
    setSuccess(null);
    const response = await fetch(`/api/admin/seasonal/${encodeURIComponent(row.id)}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ enabled: !row.enabled }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(data.error ?? "Không cập nhật được trạng thái sự kiện.");
      return;
    }
    setSuccess(`${row.enabled ? "Đã tắt" : "Đã bật"} sự kiện ${row.name}.`);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="ds-panel" aria-labelledby="seasonal-builtin-heading">
        <div className="ds-panel-header">
          <h2 id="seasonal-builtin-heading">Sự kiện tích hợp sẵn</h2>
          <span className="ds-badge">{BUILTIN_EVENTS.length} lịch</span>
        </div>
        <div className="ds-list">
          {BUILTIN_EVENTS.map((event) => (
            <article key={event.eventId} className="ds-row flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong>{event.name}</strong>
                <p className="ds-muted text-xs">
                  {event.rule.kind === "LUNAR_TET"
                    ? "Lịch âm · đối chiếu bảng ngày Tết công bố (Asia/Ho_Chi_Minh)"
                    : `Dương lịch · ${event.timezone}`} · ưu tiên {event.priority}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="ds-btn ds-btn-ghost min-h-11"
                  onClick={() => {
                    if (isThemeId(event.themeId)) setSeasonalPreview(event.themeId);
                  }}
                >
                  Xem trước
                </button>
              </div>
            </article>
          ))}
        </div>
        <div className="ds-panel-footer flex flex-wrap items-center gap-3">
          <button type="button" className="ds-btn ds-btn-ghost min-h-11" onClick={() => setSeasonalMode("auto")}>
            Về tự động
          </button>
          <button type="button" className="ds-btn ds-btn-ghost min-h-11" onClick={() => setSeasonalMode("off")}>
            Tắt hiệu ứng mùa lễ
          </button>
          <span className="ds-muted text-xs">Chỉ áp dụng trên thiết bị này.</span>
        </div>
      </section>

      <section className="ds-panel" aria-labelledby="seasonal-create-heading">
        <div className="ds-panel-header">
          <h2 id="seasonal-create-heading">Thêm sự kiện theo khoảng thời gian</h2>
        </div>
        <form onSubmit={submit} className="grid gap-4 p-5 md:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span>Mã sự kiện (slug)</span>
            <input
              className="ds-input"
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              placeholder="mua-thi-dong-2027"
              pattern="[a-z0-9-]+"
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span>Tên hiển thị</span>
            <input
              className="ds-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mùa thi Đông"
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span>Ngôn ngữ thiết kế</span>
            <select
              className="ds-input"
              value={themeId}
              onChange={(e) => {
                const value = e.target.value;
                if (isThemeId(value)) setThemeId(value);
              }}
            >
              {THEME_IDS.map((id) => (
                <option key={id} value={id}>{THEME_LABELS[id]}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span>Múi giờ (IANA)</span>
            <input className="ds-input" value={timezone} onChange={(e) => setTimezone(e.target.value)} required />
          </label>
          <label className="flex flex-col gap-1">
            <span>Bắt đầu</span>
            <input
              type="datetime-local"
              className="ds-input"
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span>Kết thúc</span>
            <input
              type="datetime-local"
              className="ds-input"
              value={endAt}
              onChange={(e) => setEndAt(e.target.value)}
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span>Độ ưu tiên (0–1000)</span>
            <input
              type="number"
              min={0}
              max={1000}
              className="ds-input"
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
            />
          </label>
          <label className="flex items-center gap-2 self-end min-h-11">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
            <span>Bật ngay</span>
          </label>
          {error ? <p role="alert" className="text-[var(--ds-danger)] md:col-span-2 text-sm">{error}</p> : null}
          {success ? <p role="status" className="text-[var(--ds-success)] md:col-span-2 text-sm">{success}</p> : null}
          <div className="md:col-span-2">
            <button type="submit" className="ds-btn ds-btn-primary min-h-11" disabled={saving}>
              {saving ? "Đang lưu…" : "Lưu sự kiện"}
            </button>
          </div>
        </form>
      </section>

      <section className="ds-panel" aria-labelledby="seasonal-custom-heading">
        <div className="ds-panel-header">
          <h2 id="seasonal-custom-heading">Sự kiện do quản trị tạo</h2>
          <span className="ds-badge">{initialEvents.length} sự kiện</span>
        </div>
        {initialEvents.length === 0 ? (
          <div className="ds-empty">
            <h3>Chưa có sự kiện tùy chỉnh</h3>
            <p>Các sự kiện bạn tạo sẽ xuất hiện tại đây; tắt event thay vì xóa để dễ khôi phục.</p>
          </div>
        ) : (
          <div className="ds-list">
            {initialEvents.map((row) => (
              <article key={row.id} className="ds-row flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong>{row.name}</strong> <span className="ds-stamp">{row.enabled ? "BẬT" : "TẮT"}</span>
                  <p className="ds-muted text-xs">
                    {row.eventId} · {isThemeId(row.themeId) ? THEME_LABELS[row.themeId] : row.themeId} ·
                    {" "}{row.startAt ? toLocalInput(row.startAt) : "—"} → {row.endAt ? toLocalInput(row.endAt) : "—"} ·
                    {" "}ưu tiên {row.priority}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {isThemeId(row.themeId) ? (
                    <button
                      type="button"
                      className="ds-btn ds-btn-ghost min-h-11"
                      onClick={() => setSeasonalPreview(row.themeId as ThemeId)}
                    >
                      Xem trước
                    </button>
                  ) : null}
                  <button type="button" className="ds-btn ds-btn-ghost min-h-11" onClick={() => toggle(row)}>
                    {row.enabled ? "Tắt" : "Bật"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
