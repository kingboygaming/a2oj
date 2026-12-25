"use client";

import Link from "next/link";
import { useState } from "react";
import { NoticeBanner, normalizeStatus, type ApiFailure, type CurrentUser, type ValidationStatus } from "./types";

export interface PublishPayload {
  confirmUnverified?: boolean;
  overrideReason?: string;
}

export function PublishBar({
  draftId,
  user,
  status,
  sampleCount,
  hiddenCount,
  manualEdited,
  responsible,
  onResponsibleChange,
  saving,
  publishing,
  publishError,
  blockedReason,
  onSave,
  onPublish,
}: {
  draftId?: string | null;
  user: CurrentUser | null;
  status: ValidationStatus | string | undefined;
  sampleCount: number;
  hiddenCount: number;
  manualEdited: boolean;
  responsible: boolean;
  onResponsibleChange: (checked: boolean) => void;
  saving: boolean;
  publishing: boolean;
  publishError: ApiFailure | null;
  blockedReason?: string;
  onSave: () => void;
  onPublish: (payload: PublishPayload) => void;
}) {
  const [confirmUnverified, setConfirmUnverified] = useState(false);
  const [overrideReason, setOverrideReason] = useState("");
  const [attempted, setAttempted] = useState(false);

  const normalized = normalizeStatus(status);
  const isAdmin = user?.role === "ADMIN";
  const canPublishRole = user?.role === "TEACHER" || isAdmin;
  const isVerified = normalized === "VERIFIED";
  const canOverrideUnverified = isAdmin && !isVerified;

  const conditions: string[] = [];
  if (!user) conditions.push("Cần đăng nhập để xuất bản.");
  if (!canPublishRole) conditions.push("Cần vai trò GIÁO VIÊN (TEACHER) hoặc QUẢN TRỊ (ADMIN).");
  if (sampleCount < 1) conditions.push("Cần ít nhất 1 test mẫu.");
  if (hiddenCount < 1) conditions.push("Cần ít nhất 1 test ẩn.");
  if (normalized === "FAILED") conditions.push("Trạng thái kiểm chứng là FAILED — không được xuất bản.");
  if (!isVerified && !(canOverrideUnverified && confirmUnverified && overrideReason.trim().length > 0)) {
    conditions.push("Mặc định cần trạng thái VERIFIED để xuất bản.");
  }
  if (!responsible) conditions.push("Cần xác nhận trách nhiệm nội dung bài học.");
  if (blockedReason) conditions.push(blockedReason);
  if (manualEdited && !isVerified) {
    conditions.push("Đã chỉnh tay — cần chạy lại kiểm chứng trước khi xuất bản.");
  }

  function handlePublishClick() {
    setAttempted(true);
    if (conditions.length > 0) return;
    const payload: PublishPayload = {};
    if (canOverrideUnverified) {
      payload.confirmUnverified = true;
      payload.overrideReason = overrideReason.trim();
    }
    onPublish(payload);
  }

  return (
    <section aria-label="Lưu nháp và xuất bản" className="ds-panel">
      <div className="ds-panel-header">
        <div>
          <span className="ds-eyebrow">XUẤT BẢN</span>
          <h2 className="mt-1" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h3)" }}>
            Lưu bản nháp & đưa vào kho đề
          </h2>
        </div>
        <span className="ds-badge">
          {user ? `TÀI KHOẢN: ${user.displayName || user.username || user.role || "?"}` : "CHƯA ĐĂNG NHẬP"}
        </span>
      </div>

      <div className="ds-panel-body space-y-4">
        {publishError && (
          <NoticeBanner tone="danger" title={`Xuất bản thất bại · ${publishError.code}`}>
            {publishError.message}
          </NoticeBanner>
        )}

        <div
          id="publish-conditions"
          tabIndex={-1}
          className="border p-3"
          style={{
            borderColor: conditions.length > 0 ? "var(--ds-warning)" : "var(--ds-success)",
            background: "var(--ds-surface)",
          }}
        >
          <span className="ds-label">
            {conditions.length > 0
              ? `Điều kiện chưa đạt (${conditions.length})`
              : "Đã đáp ứng điều kiện xuất bản"}
          </span>
          {conditions.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5" style={{ color: "var(--ds-warning)" }}>
              {conditions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2" style={{ color: "var(--ds-success)" }}>
              Sẵn sàng gửi yêu cầu xuất bản. Máy chủ vẫn kiểm tra quyền và tính toàn vẹn dữ liệu.
            </p>
          )}
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-3 h-4 w-4 shrink-0 accent-[var(--ds-accent)]"
            checked={responsible}
            onChange={(event) => onResponsibleChange(event.target.checked)}
          />
          <span className="pt-2">Tôi đã đọc và chịu trách nhiệm nội dung bài học</span>
        </label>

        {canOverrideUnverified && (
          <div
            className="space-y-3 border p-3"
            style={{ borderColor: "var(--ds-border-strong)", background: "var(--ds-surface)" }}
          >
            <span className="ds-label">Ghi đè của QUẢN TRỊ (chỉ dành cho ADMIN)</span>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--ds-accent)]"
                checked={confirmUnverified}
                onChange={(event) => setConfirmUnverified(event.target.checked)}
              />
              Xác nhận xuất bản nội dung chưa kiểm chứng (confirmUnverified)
            </label>
            <label className="block space-y-1">
              <span className="ds-label">Lý do ghi đè (sẽ được lưu vào báo cáo kiểm chứng)</span>
              <input
                type="text"
                className="ds-input min-h-[44px]"
                value={overrideReason}
                onChange={(event) => setOverrideReason(event.target.value)}
                placeholder="Ví dụ: Đã duyệt thủ công nội dung mẫu cho đợt thử nghiệm"
                maxLength={500}
              />
            </label>
            <p style={{ color: "var(--ds-warning)" }}>
              Bài xuất bản theo đường này sẽ mang nhãn «Đã xuất bản · CHƯA KIỂM CHỨNG».
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t pt-4" style={{ borderColor: "var(--ds-border)" }}>
          <button
            type="button"
            className="ds-btn min-h-[44px]"
            onClick={onSave}
            disabled={saving || !draftId}
            title={draftId ? "Lưu bản nháp (Ctrl/Cmd+S)" : "Cần tạo hoặc nạp bản nháp trước khi lưu"}
          >
            {saving ? "Đang lưu…" : "Lưu bản nháp"}
          </button>
          <button
            type="button"
            className="ds-btn ds-btn-primary ds-btn-lg min-h-[44px]"
            aria-disabled={conditions.length > 0}
            aria-describedby={user ? "publish-conditions" : "publish-conditions publish-login-hint"}
            onClick={handlePublishClick}
            disabled={publishing}
          >
            {publishing ? "Đang xuất bản…" : "Xuất bản bài học"}
          </button>
          {!user && (
            <span id="publish-login-hint" style={{ color: "var(--ds-muted)" }}>
              <Link href="/login" className="underline" style={{ color: "var(--ds-accent)" }}>
                Đăng nhập
              </Link>{" "}
              để xuất bản.
            </span>
          )}
          {attempted && conditions.length > 0 && (
            <p className="w-full" role="alert" style={{ color: "var(--ds-warning)" }}>
              Chưa thể xuất bản: {conditions.join(" ")}
            </p>
          )}
          <p className="w-full" style={{ color: "var(--ds-muted)" }}>
            Phím tắt <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>S</kbd> lưu bản nháp; bản chỉnh dang dở được dự phòng tại
            trình duyệt với khóa <code>a2oj:lesson-draft:&lt;id&gt;</code>.
          </p>
        </div>
      </div>
    </section>
  );
}
