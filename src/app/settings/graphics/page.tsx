"use client";

import { Check, Gauge, Monitor, Sparkles, Star, Zap, type LucideIcon } from "lucide-react";
import { useGraphicsStore } from "@/components/world3d/engine/useGraphicsStore";
import type { GraphicsQuality } from "@/components/world3d/engine/GraphicsSettings";

const QUALITY_INFO: Record<GraphicsQuality, { label: string; desc: string; icon: LucideIcon }> = {
  LOW: {
    label: "Thấp",
    desc: "Giảm shadow, vegetation, NPC. Phù hợp thiết bị yếu.",
    icon: Zap,
  },
  MEDIUM: {
    label: "Trung bình",
    desc: "Shadow cơ bản, terrain đầy đủ, vegetation trung bình.",
    icon: Sparkles,
  },
  HIGH: {
    label: "Cao",
    desc: "Shadow chất lượng cao, vegetation dày, hiệu ứng đầy đủ.",
    icon: Star,
  },
};

export default function GraphicsSettingsPage() {
  const { quality, settings, setQuality } = useGraphicsStore();

  return (
    <div className="ds-page max-w-2xl">
      <title>Cài đặt đồ họa 3D · A2OJ</title>
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Cài đặt</p>
          <h2 className="flex items-center gap-2">
            <Monitor className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Cài đặt đồ họa 3D
          </h2>
          <p className="ds-page-subtitle">
            Chọn cấu hình phù hợp với thiết bị của bạn. Thay đổi áp dụng ngay lập tức.
          </p>
        </div>
      </header>

      <section className="ds-panel">
        <div className="ds-panel-header">
          <h2 className="flex items-center gap-2">
            <Gauge className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Chất lượng đồ họa
          </h2>
          <span className="ds-badge ds-badge-accent">Áp dụng ngay</span>
        </div>
        <div className="ds-panel-body ds-stack">
          {(["LOW", "MEDIUM", "HIGH"] as const).map((level) => {
            const info = QUALITY_INFO[level];
            const active = quality === level;
            const Icon = info.icon;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setQuality(level)}
                aria-pressed={active}
                className={`flex w-full items-start gap-3 rounded-[var(--ds-radius-sm)] border p-3 text-left transition-colors ${
                  active
                    ? "border-[color:var(--ds-accent)] bg-[var(--ds-accent-soft)]"
                    : "border-[color:var(--ds-border)] bg-[var(--ds-surface-2)] hover:border-[color:var(--ds-border-strong)]"
                }`}
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-[var(--ds-accent)]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-[var(--ds-text-strong)]">
                    {info.label}
                    {active && (
                      <span className="ds-badge ds-badge-accent">
                        <Check className="size-3.5" aria-hidden="true" />
                        Đang dùng
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[var(--ds-small)] text-[var(--ds-muted)]">{info.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="ds-panel">
        <div className="ds-panel-header">
          <h2>Chi tiết cấu hình hiện tại</h2>
        </div>
        <div className="ds-panel-body">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[var(--ds-small)]">
            <dt className="text-[var(--ds-muted)]">Shadow</dt>
            <dd className="ds-mono text-right text-[var(--ds-text-strong)]">
              {settings.shadowEnabled ? `Bật (${settings.shadowMapSize}px)` : "Tắt"}
            </dd>
            <dt className="text-[var(--ds-muted)]">Vegetation</dt>
            <dd className="ds-mono text-right text-[var(--ds-text-strong)]">{Math.round(settings.vegetationDensity * 100)}%</dd>
            <dt className="text-[var(--ds-muted)]">NPC tối đa</dt>
            <dd className="ds-mono text-right text-[var(--ds-text-strong)]">{settings.maxNPCs}</dd>
            <dt className="text-[var(--ds-muted)]">Khoảng nhìn</dt>
            <dd className="ds-mono text-right text-[var(--ds-text-strong)]">{settings.drawDistance}m</dd>
            <dt className="text-[var(--ds-muted)]">Terrain segments</dt>
            <dd className="ds-mono text-right text-[var(--ds-text-strong)]">{settings.terrainSegments}x{settings.terrainSegments}</dd>
            <dt className="text-[var(--ds-muted)]">Anti-alias</dt>
            <dd className="ds-mono text-right text-[var(--ds-text-strong)]">{settings.antialias ? "Bật" : "Tắt"}</dd>
            <dt className="text-[var(--ds-muted)]">Post-processing</dt>
            <dd className="ds-mono text-right text-[var(--ds-text-strong)]">{settings.postProcessing ? "Bật" : "Tắt"}</dd>
          </dl>
        </div>
      </section>
    </div>
  );
}
