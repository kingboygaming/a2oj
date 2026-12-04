import type { Metadata } from "next";
import { BackgroundPicker } from "@/components/BackgroundPicker";

export const metadata: Metadata = {
  title: "Hình nền · Cài đặt giao diện · A2OJ",
  description: "Tùy chỉnh hình nền và hiệu ứng giao diện.",
};

export default function BackgroundSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--navy)]">Hình nền & Hiệu ứng</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Tùy chỉnh hình nền, màu sắc và hiệu ứng LED RGB cho giao diện.
        </p>
      </div>
      <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-6">
        <BackgroundPicker />
      </div>
    </div>
  );
}