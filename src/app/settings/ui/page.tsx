import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Cài đặt giao diện · A2OJ",
  description: "Tùy chỉnh hình nền, âm thanh và hiệu ứng LED RGB.",
};

export default function UISettingsPage() {
  redirect("/settings/ui/background");
}