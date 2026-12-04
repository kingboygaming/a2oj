import type { Metadata } from "next";
import { LedToggle } from "@/components/LedToggle";

export const metadata: Metadata = {
  title: "LED RGB · Cài đặt giao diện · A2OJ",
  description: "Bật/tắt hiệu ứng LED RGB.",
};

export default function RGBSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--navy)]">Hiệu ứng LED RGB</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Bật hoặc tắt hiệu ứng LED RGB cho giao diện.
        </p>
      </div>
      <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-6">
        <LedToggle />
      </div>
    </div>
  );
}