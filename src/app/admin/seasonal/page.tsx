import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminSeasonalManager } from "@/components/AdminSeasonalManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mùa lễ | A2OJ",
  description: "Cấu hình sự kiện mùa lễ và chủ đề tự động theo lịch.",
};

export default async function AdminSeasonalPage() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound();

  const events = await prisma.seasonalEvent.findMany({
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="ds-page">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Quản trị · Mùa lễ</p>
          <h1>Lịch sự kiện mùa lễ</h1>
          <p className="ds-page-subtitle">
            Sự kiện tích hợp sẵn (Noel, Valentine, Tết Nguyên Đán) chạy theo lịch cố định.
            Tại đây bạn có thể thêm sự kiện theo khoảng thời gian, bật/tắt hoặc xem trước giao diện.
          </p>
        </div>
        <Link href="/admin" className="ds-btn ds-btn-ghost">
          <ArrowLeft aria-hidden="true" />
          Quay lại quản trị
        </Link>
      </header>

      <AdminSeasonalManager
        initialEvents={events.map((event) => ({
          id: event.id,
          eventId: event.eventId,
          name: event.name,
          timezone: event.timezone,
          ruleType: event.ruleType,
          startAt: event.startAt?.toISOString() ?? null,
          endAt: event.endAt?.toISOString() ?? null,
          themeId: event.themeId,
          priority: event.priority,
          enabled: event.enabled,
        }))}
      />
    </div>
  );
}
