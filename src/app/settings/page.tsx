import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Cài đặt · A2OJ",
  description: "Chuyển đến cài đặt hồ sơ cá nhân.",
};

export default function SettingsPage() {
  redirect("/settings/profile");
}
