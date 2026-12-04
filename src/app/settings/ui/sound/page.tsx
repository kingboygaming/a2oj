import type { Metadata } from "next";
import { SoundToggle } from "@/components/SoundToggle";

export const metadata: Metadata = {
  title: "Âm thanh · Cài đặt giao diện · A2OJ",
  description: "Tùy chỉnh âm thanh và hiệu ứng âm thanh.",
};

export default function SoundSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--navy)]">Âm thanh & Hiệu ứng</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Tùy chỉnh âm lượng và tải file âm thanh tùy chỉnh.
        </p>
      </div>
      <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-6">
        <SoundToggle />
      </div>
    </div>
  );
}