"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HistoryPanel } from "@/components/lesson/HistoryPanel";
import { NoticeBanner, readApiJson, type LessonConfig } from "@/components/lesson/types";

export default function LessonsPage() {
  const [config, setConfig] = useState<LessonConfig | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const res = await fetch("/api/lessons/config", { signal: controller.signal, cache: "no-store" });
        if (!res.ok) return;
        const body = await readApiJson(res);
        setConfig({
          aiConfigured: Boolean(body.aiConfigured),
          aiProvider: typeof body.aiProvider === "string" ? body.aiProvider : null,
          sandboxConfigured: Boolean(body.sandboxConfigured),
          sandboxMode: body.sandboxMode === "docker" || body.sandboxMode === "cloud" ? body.sandboxMode : null,
          fallbackAvailable: Boolean(body.fallbackAvailable),
          message: typeof body.message === "string" ? body.message : "",
        });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    })();
    return () => controller.abort();
  }, []);

  return (
    <div className="space-y-6">
      <div className="ds-panel-header flex-wrap gap-3">
        <div>
          <span className="ds-eyebrow">CH.05 / LỘ TRÌNH / TẠO BÀI HỌC</span>
          <h1 className="mt-2" style={{ fontFamily: "var(--ds-display)", fontSize: "var(--ds-h2)" }}>
            Bản nháp & lịch sử bài học
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/lessons/generate" className="ds-btn ds-btn-primary min-h-[44px]">
            Tạo nhanh
          </Link>
          <Link href="/lessons/generate?mode=guided" className="ds-btn min-h-[44px]">
            Hướng dẫn
          </Link>
        </div>
      </div>

      {config && (!config.aiConfigured || !config.sandboxConfigured) && (
        <NoticeBanner tone="info" title="Trạng thái cấu hình thực tế">
          {config.message ||
            "Chưa cấu hình AI/sandbox — có thể tạo bài theo chế độ mẫu (Template); trạng thái kiểm chứng là UNVERIFIED."}
        </NoticeBanner>
      )}

      <HistoryPanel />
    </div>
  );
}
