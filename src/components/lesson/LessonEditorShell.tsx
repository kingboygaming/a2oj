"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LessonWorkspace, draftFromApi } from "./LessonWorkspace";
import {
  LoadingBlocks,
  NoticeBanner,
  readApiJson,
  StatusStamp,
  toApiFailure,
  type ApiFailure,
  type CurrentUser,
  type LessonConfig,
  type LessonDraftDetail,
} from "./types";

export function LessonEditorShell({
  id,
  user,
}: {
  id: string;
  user: CurrentUser | null;
}) {
  const [draft, setDraft] = useState<LessonDraftDetail | null>(null);
  const [config, setConfig] = useState<LessonConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiFailure | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const [draftRes, configRes] = await Promise.all([
        fetch(`/api/lessons/${encodeURIComponent(id)}`, { signal, cache: "no-store" }),
        fetch("/api/lessons/config", { signal, cache: "no-store" }),
      ]);
      const draftBody = await readApiJson(draftRes);
      if (!draftRes.ok) {
        setError(toApiFailure(draftRes, draftBody));
        setDraft(null);
        return;
      }
      setDraft(draftFromApi({ ...draftBody, id: draftBody.id ?? id }));
      if (configRes.ok) {
        const configBody = await readApiJson(configRes);
        setConfig({
          aiConfigured: Boolean(configBody.aiConfigured),
          aiProvider: typeof configBody.aiProvider === "string" ? configBody.aiProvider : null,
          sandboxConfigured: Boolean(configBody.sandboxConfigured),
          sandboxMode: configBody.sandboxMode === "docker" || configBody.sandboxMode === "cloud" ? configBody.sandboxMode : null,
          fallbackAvailable: Boolean(configBody.fallbackAvailable),
          message: typeof configBody.message === "string" ? configBody.message : "",
        });
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setError({
        code: "NETWORK_ERROR",
        message: "Không kết nối được tới máy chủ để tải bản nháp.",
        status: 0,
      });
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    const id = setTimeout(() => { void load(controller.signal); }, 0);
    return () => { clearTimeout(id); controller.abort(); };
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="ds-panel-header flex-wrap gap-3">
        <div>
          <span className="ds-eyebrow">CH.05 / LỘ TRÌNH / TẠO BÀI HỌC</span>
          <h1 className="mt-2" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h2)" }}>
            Biên tập · kiểm chứng · xuất bản
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusStamp status={draft?.validationStatus ?? "UNVERIFIED"} short />
          <Link href="/lessons" className="ds-btn ds-btn-sm min-h-[44px]">
            Lịch sử bản nháp
          </Link>
          <Link href="/lessons/generate" className="ds-btn ds-btn-primary ds-btn-sm min-h-[44px]">
            Tạo bài mới
          </Link>
        </div>
      </div>

      {error && (
        <NoticeBanner
          tone={error.code === "UNAUTHORIZED" || error.code === "FORBIDDEN" ? "warning" : "danger"}
          title={`Không mở được bản nháp · ${error.code}`}
          action={
            <div className="flex flex-wrap gap-2">
              <button type="button" className="ds-btn ds-btn-sm min-h-[44px]" onClick={() => void load()}>
                Thử lại
              </button>
              {error.code === "UNAUTHORIZED" ? (
                <Link href="/login" className="ds-btn ds-btn-primary ds-btn-sm min-h-[44px]">
                  Đăng nhập
                </Link>
              ) : (
                <Link href="/lessons" className="ds-btn ds-btn-sm min-h-[44px]">
                  Về danh sách bản nháp
                </Link>
              )}
            </div>
          }
        >
          {error.message}
        </NoticeBanner>
      )}

      {loading && <LoadingBlocks label="Đang tải bản nháp bài học" />}

      {!loading && !error && draft && (
        <LessonWorkspace draft={draft} user={user} config={config} />
      )}
    </div>
  );
}
