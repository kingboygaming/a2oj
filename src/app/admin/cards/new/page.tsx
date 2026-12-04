import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CardStudio } from "@/components/CardStudio";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tạo thẻ bài | A2OJ",
  description: "Thiết kế thẻ sưu tầm hoặc thẻ PvP trong A2OJ Card Studio.",
};

export default async function NewAdminCardPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">A2OJ Card Studio</p>
          <h1>Tạo thẻ bài</h1>
          <p className="ds-page-subtitle max-w-2xl">
            Thiết kế thẻ sưu tầm hoặc thẻ PvP, tạo chỉ số nhanh và xem trước nội tại trước khi lưu.
          </p>
        </div>
        <Link href="/admin/cards" className="ds-btn ds-btn-ghost">
          <ArrowLeft aria-hidden="true" />
          Quay lại quản lý thẻ
        </Link>
      </header>
      <CardStudio />
    </div>
  );
}
