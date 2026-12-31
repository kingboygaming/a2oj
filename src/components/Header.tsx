import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UserMenu } from "./UserMenu";
import { ThemeToggle } from "./ThemeToggle";
import { SeasonalBadge } from "./SeasonalBadge";

import { getUserRankSummary, recordNewAchievementUnlocks } from "@/lib/ranks";
import { AchievementUnlockToast } from "./AchievementUnlockToast";
import { LoginDialog } from "./LoginDialog";
import { Button } from "./Button";
import { MobileNav, MobileTabBar } from "./MobileNav";
import { PrimaryNav } from "./PrimaryNav";

export async function Header() {
  const now = new Date();
  const [user, liveContest] = await Promise.all([
    getCurrentUser(),
    prisma.contest.findFirst({
      where: { startAt: { lte: now }, endAt: { gte: now } },
      orderBy: { startAt: "desc" },
      select: { slug: true, title: true },
    }),
  ]);
  const rankSummary = user ? await getUserRankSummary(user.id) : undefined;
  const newAchievements = user && rankSummary
    ? await recordNewAchievementUnlocks(user.id, rankSummary.badges)
    : [];
  const rank = rankSummary?.rank;

  const tools = (
    <>
      <SeasonalBadge />
      <ThemeToggle />
    </>
  );

  const auth = user ? (
    <UserMenu
      user={user}
      rank={rank ? { name: rank.name, badge: rank.badge } : undefined}
      nameColorClass={rankSummary?.nameColor}
    />
  ) : (
    <>
      <LoginDialog />
      <Button href="/register" variant="primary" size="sm" className="ds-btn ds-btn-primary">
        Đăng ký
      </Button>
    </>
  );

  return (
    <>
      <header className="site-header text-[var(--cream)]">
        <a href="#main-content" className="ds-skip-link">
          Chuyển đến nội dung chính
        </a>
        <div className="mx-auto">
          <div className="masthead-main">
            <Link href="/" prefetch={true} className="ds-brand">
              <span className="ds-brand-mark" aria-hidden="true">
                <span className="a2-brand-initials">A2</span>
                <Image
                  className="a2-brand-mascot"
                  src="/seasonal/golden-goat.svg"
                  alt=""
                  width={40}
                  height={40}
                />
              </span>
              <span className="flex flex-col">
                <span className="ds-brand-name">A2OJ</span>
                <span className="ds-brand-sub">Online Judge · Chuyên Tin</span>
              </span>
            </Link>

            {liveContest ? (
              <Link
                href={`/contests/${liveContest.slug}`}
                className="a2-header-live"
                title={`Đang diễn ra: ${liveContest.title}`}
              >
                <span className="a2-live-dot" aria-hidden="true" />
                <span>{liveContest.title}</span>
              </Link>
            ) : null}

            <PrimaryNav isAdmin={user?.role === "ADMIN"} />

            <div className="ds-header-actions">
              <div className="ds-header-tools">{tools}</div>
              <div className="ds-header-auth">{auth}</div>
              <MobileNav tools={tools} auth={auth} isAdmin={user?.role === "ADMIN"} />
            </div>
          </div>
        </div>
      </header>
      <MobileTabBar />
      <AchievementUnlockToast achievements={newAchievements} />
    </>
  );
}
