"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  getDraftList,
  NoticeBanner,
  readApiJson,
  StatusStamp,
  toApiFailure,
  type ApiFailure,
  type DraftSummary,
} from "./types";

const PAGE_SIZE = 20;

function formatDate(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
}

export function HistoryPanel({
  onCreateQuick,
  onCreateGuided,
  refreshKey = 0,
}: {
  onCreateQuick?: () => void;
  onCreateGuided?: () => void;
  refreshKey?: number;
}) {
  const [drafts, setDrafts] = useState<DraftSummary[]>([]);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiFailure | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/lessons", { signal, cache: "no-store" });
      const body = await readApiJson(res);
      if (!res.ok) {
        setError(toApiFailure(res, body));
        setDrafts([]);
        return;
      }
      setDrafts(getDraftList(body));
      setVisible(PAGE_SIZE);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setError({
        code: "NETWORK_ERROR",
        message: "Không kết nối được tới máy chủ để tải danh sách bản nháp.",
        status: 0,
      });
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const id = setTimeout(() => { void load(controller.signal); }, 0);
    return () => { clearTimeout(id); controller.abort(); };
  }, [load, refreshKey]);

  const shown = drafts.slice(0, visible);
  const hasMore = visible < drafts.length;

  return (
    <section aria-label="Lịch sử bản nháp bài học" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="ds-eyebrow">LỊCH SỬ SINH BÀI HỌC</span>
          <h2 className="mt-1" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h3)" }}>
            Bản nháp của bạn
          </h2>
        </div>
        <button
          type="button"
          className="ds-btn ds-btn-sm min-h-[44px]"
          onClick={() => void load()}
          disabled={loading}
        >
          Làm mới
        </button>
      </div>

      {error && (
        <NoticeBanner
          tone={error.code === "UNAUTHORIZED" ? "warning" : "danger"}
          title={`Không tải được lịch sử · ${error.code}`}
          action={
            <button type="button" className="ds-btn ds-btn-sm min-h-[44px]" onClick={() => void load()}>
              Thử lại
            </button>
          }
        >
          {error.message}
          {error.code === "UNAUTHORIZED" && (
            <>
              {" "}
              <Link href="/login" className="underline" style={{ color: "var(--ds-accent)" }}>
                Đăng nhập
              </Link>
            </>
          )}
        </NoticeBanner>
      )}

      {loading && !error && (
        <div aria-busy="true" aria-live="polite" role="status" className="a2-skeleton-grid">
          <span className="sr-only">Đang tải danh sách bản nháp</span>
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="a2-skeleton-panel">
              <div className="a2-skeleton a2-skeleton-title" />
              <div className="a2-skeleton a2-skeleton-line" style={{ width: "80%" }} />
              <div className="a2-skeleton a2-skeleton-line" style={{ width: "55%" }} />
            </div>
          ))}
        </div>
      )}

      {!loading && !error && drafts.length === 0 && (
        <div className="ds-panel ds-empty text-center">
          <div className="ds-empty-mark mx-auto" aria-hidden="true">
            05
          </div>
          <h2>Chưa có bản nháp bài học</h2>
          <p>
            Bắt đầu từ một chủ đề ngắn, xem trước nội dung, chỉnh sửa rồi chạy kiểm chứng. Nội dung sinh ra bắt đầu{" "}
            <strong style={{ color: "var(--ds-warning)" }}>CHƯA KIỂM CHỨNG</strong>.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {onCreateQuick ? (
              <button type="button" className="ds-btn ds-btn-primary min-h-[44px]" onClick={onCreateQuick}>
                Tạo nhanh
              </button>
            ) : (
              <Link href="/lessons/generate" className="ds-btn ds-btn-primary min-h-[44px]">
                Tạo nhanh
              </Link>
            )}
            {onCreateGuided ? (
              <button type="button" className="ds-btn min-h-[44px]" onClick={onCreateGuided}>
                Hướng dẫn
              </button>
            ) : (
              <Link href="/lessons/generate?mode=guided" className="ds-btn min-h-[44px]">
                Hướng dẫn
              </Link>
            )}
          </div>
        </div>
      )}

      {!loading && !error && drafts.length > 0 && (
        <div className="ds-panel">
          <div className="ds-ledger-wrap">
            <table className="ds-ledger" style={{ width: "100%", minWidth: 760 }}>
              <thead>
                <tr>
                  <th scope="col">Bài học / Chủ đề</th>
                  <th scope="col">Ngôn ngữ</th>
                  <th scope="col">Nguồn</th>
                  <th scope="col">Test</th>
                  <th scope="col">Kiểm chứng</th>
                  <th scope="col">Cập nhật</th>
                  <th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((draft) => (
                  <tr key={draft.id}>
                    <td>
                      <div className="font-medium" style={{ color: "var(--ds-text-strong)" }}>
                        <Link
                          href={`/lessons/${encodeURIComponent(draft.id)}`}
                          className="hover:underline"
                          style={{ color: "var(--ds-text-strong)" }}
                        >
                          {draft.title || draft.topic || "Bài học chưa đặt tên"}
                        </Link>
                      </div>
                      <div className="mt-1" style={{ color: "var(--ds-muted)", fontSize: "var(--ds-small)" }}>
                        {draft.topic}
                        {draft.problemId ? ` · Đã xuất bản #${draft.problemId}` : ""}
                      </div>
                    </td>
                    <td className="font-mono">{draft.language ?? "—"}</td>
                    <td className="font-mono">{draft.generationMethod ?? "—"}</td>
                    <td className="font-mono num">
                      {draft.sampleTestCount ?? "—"} mẫu / {draft.hiddenTestCount ?? "—"} ẩn
                    </td>
                    <td>
                      <StatusStamp status={draft.validationStatus} short />
                    </td>
                    <td className="font-mono" style={{ color: "var(--ds-muted)" }}>
                      {formatDate(draft.updatedAt ?? draft.createdAt)}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/lessons/${encodeURIComponent(draft.id)}`}
                          className="ds-btn ds-btn-sm min-h-[44px]"
                        >
                          Xem
                        </Link>
                        <Link
                          href={`/lessons/generate?from=${encodeURIComponent(draft.id)}`}
                          className="ds-btn ds-btn-sm min-h-[44px]"
                          title="Nạp bản nháp làm nền để tạo bản mới, không ghi đè bản cũ"
                        >
                          Khôi phục
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ds-panel-footer flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs" style={{ color: "var(--ds-muted)" }}>
              Hiển thị {shown.length} / {drafts.length} bản nháp · 20 bản mỗi trang
            </span>
            {hasMore && (
              <button
                type="button"
                className="ds-btn ds-btn-sm min-h-[44px]"
                onClick={() => setVisible((count) => Math.min(drafts.length, count + PAGE_SIZE))}
              >
                Tải thêm
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
