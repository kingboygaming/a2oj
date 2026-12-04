import Link from "next/link";
import {
  BookOpen,
  Box,
  Inbox,
  Lock,
  Search,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";

export type EmptyStateType =
  | "no-results"
  | "no-submissions"
  | "no-problems"
  | "no-contests"
  | "no-users"
  | "login-required"
  | "generic";

interface EmptyStateProps {
  type: EmptyStateType;
  title: string;
  description?: string;
  action?: { label: string; href?: string; onClick?: () => void };
  secondaryAction?: { label: string; href: string };
}

const typeIcons: Record<EmptyStateType, LucideIcon> = {
  "no-results": Search,
  "no-submissions": Inbox,
  "no-problems": BookOpen,
  "no-contests": Trophy,
  "no-users": Users,
  "login-required": Lock,
  generic: Box,
};

/* ── EmptyState Component ──────────────────────────────────────── */

export function EmptyState({
  type,
  title,
  description,
  action,
  secondaryAction,
}: EmptyStateProps) {
  const Icon = typeIcons[type] ?? Box;

  return (
    <div className="ds-empty">
      <span className="ds-empty-mark">
        <Icon aria-hidden="true" />
      </span>

      <h2>{title}</h2>

      {description && <p>{description}</p>}

      {action && (
        <div className="ds-toolbar mt-2 justify-center">
          {action.href ? (
            <Link href={action.href} className="ds-btn ds-btn-secondary">
              {action.label}
            </Link>
          ) : (
            <button onClick={action.onClick} className="ds-btn ds-btn-secondary">
              {action.label}
            </button>
          )}
        </div>
      )}

      {secondaryAction && (
        <Link
          href={secondaryAction.href}
          className="ds-btn ds-btn-ghost ds-btn-sm"
        >
          {secondaryAction.label}
        </Link>
      )}
    </div>
  );
}
