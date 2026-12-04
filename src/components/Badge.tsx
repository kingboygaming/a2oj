import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "success" | "warning" | "danger" | "info" | "default" | "teal" | "purple";
  size?: "sm" | "md" | "lg";
  icon?: string;
  pulse?: boolean;
  className?: string;
}

const variantClass: Record<NonNullable<BadgeProps["variant"]>, string> = {
  success: "ds-badge-success",
  warning: "ds-badge-warning",
  danger: "ds-badge-danger",
  info: "ds-badge-info",
  teal: "ds-badge-accent",
  purple: "ds-badge-accent",
  default: "",
};

export function Badge({
  children,
  variant = "default",
  size = "md",
  icon,
  pulse = false,
  className = ""
}: BadgeProps) {
  const sizeClass = size === "sm" ? "ds-badge-sm" : size === "lg" ? "ds-badge-lg" : "";

  return (
    <span
      className={`ds-badge ${variantClass[variant]} ${sizeClass} ${pulse ? "ds-badge-pulse" : ""} ${className}`.trim()}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

interface DifficultyBadgeProps {
  difficulty: "EASY" | "MEDIUM" | "HARD";
  showLabel?: boolean;
}

export function DifficultyBadge({ difficulty, showLabel = true }: DifficultyBadgeProps) {
  const config = {
    EASY: { label: "Dễ", variant: "success" as const, dots: 1 },
    MEDIUM: { label: "Trung bình", variant: "warning" as const, dots: 2 },
    HARD: { label: "Khó", variant: "danger" as const, dots: 3 },
  };

  const { label, variant, dots } = config[difficulty];

  return (
    <Badge variant={variant} className="ds-difficulty">
      <span className="ds-difficulty-dots" aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => (
          <span key={index} data-on={index < dots} />
        ))}
      </span>
      {showLabel && label}
    </Badge>
  );
}
