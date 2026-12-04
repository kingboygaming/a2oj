import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Bài nộp của tôi · A2OJ",
  description: "Chuyển đến lịch sử bài nộp của bạn.",
};

export default function SubmissionsPage() {
  redirect("/status?myself=1");
}
