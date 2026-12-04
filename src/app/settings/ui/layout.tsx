import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function UISettingsLayout({
  children,
}: LayoutProps<"/settings/ui">) {
  const user = await getCurrentUser();
  
  if (!user) {
    // Redirect to login if user is not authenticated
    // This is a simple redirect, in a real app you might want to handle this differently
    return null;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-[var(--teal)]">
            Giao diện
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[var(--navy)]">
            Cài đặt giao diện
          </h1>
        </div>
        <Link href="/settings" className="text-sm font-medium text-[var(--teal)] hover:underline">
          ← Quay lại cài đặt
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="h-fit rounded-xl border border-[var(--line)] bg-[var(--paper)] p-2">
          <nav
            aria-label="Cài đặt giao diện"
            className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible"
          >
            <Link
              href="/settings/ui/background"
              prefetch={true}
              aria-current="page"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium bg-[var(--teal)]/10 text-[var(--teal)]"
            >
              <span className="size-4 shrink-0">🎨</span>
              Hình nền
            </Link>
            <Link
              href="/settings/ui/sound"
              prefetch={true}
              aria-current="page"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--navy)]/5 hover:text-[var(--navy)]"
            >
              <span className="size-4 shrink-0">🔊</span>
              Âm thanh
            </Link>
            <Link
              href="/settings/ui/rgb"
              prefetch={true}
              aria-current="page"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--navy)]/5 hover:text-[var(--navy)]"
            >
              <span className="size-4 shrink-0">💡</span>
              LED RGB
            </Link>
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}