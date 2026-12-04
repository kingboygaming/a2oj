import Link from "next/link";

export function SubmissionScopeToggle({
  mine,
  loggedIn,
}: {
  mine: boolean;
  loggedIn: boolean;
}) {
  return (
    <nav
      aria-label="Phạm vi bài nộp"
      className="inline-flex gap-1 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-1"
    >
      <Link
        href="/status"
        aria-current={mine ? undefined : "page"}
        className={`inline-flex min-h-11 items-center justify-center rounded-[var(--ds-radius-sm)] px-3 py-1.5 text-sm transition-colors ${
          mine
            ? "text-[var(--ds-muted)] hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text)]"
            : "bg-[var(--ds-surface-hover)] font-semibold text-[var(--ds-text-strong)]"
        }`}
      >
        Toàn hệ thống
      </Link>
      <Link
        href={loggedIn ? "/status?myself=1" : "/login"}
        aria-current={mine ? "page" : undefined}
        className={`inline-flex min-h-11 items-center justify-center rounded-[var(--ds-radius-sm)] px-3 py-1.5 text-sm transition-colors ${
          mine
            ? "bg-[var(--ds-surface-hover)] font-semibold text-[var(--ds-text-strong)]"
            : "text-[var(--ds-muted)] hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text)]"
        }`}
      >
        Bài nộp của tôi
      </Link>
    </nav>
  );
}
