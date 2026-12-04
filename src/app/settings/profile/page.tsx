import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UserRound } from "lucide-react";
import { ProfileSettings } from "@/components/ProfileSettings";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Cài đặt hồ sơ · A2OJ",
  description: "Cập nhật tên hiển thị, tiểu sử, trường học và ảnh đại diện.",
};

export default async function PersonalSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { bio: true, school: true, avatarMimeType: true },
  });

  return (
    <div className="ds-page max-w-3xl">
      <header className="ds-page-header">
        <div>
          <p className="ds-eyebrow">Cài đặt</p>
          <h2 className="flex items-center gap-2">
            <UserRound className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
            Hồ sơ cá nhân
          </h2>
          <p className="ds-page-subtitle">
            Thông tin hiển thị trên bài nộp và hồ sơ công khai của bạn.
          </p>
        </div>
      </header>

      <ProfileSettings
        username={user.username}
        displayName={user.displayName}
        bio={profile.bio}
        school={profile.school}
        avatarUrl={`/api/users/${encodeURIComponent(user.username)}/avatar`}
        hasAvatar={Boolean(profile.avatarMimeType)}
      />
    </div>
  );
}
