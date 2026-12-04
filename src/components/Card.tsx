import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  variant?: "default" | "glass" | "gradient";
}

export function Card({ children, className = "", hover = false, glow = false, variant = "default" }: CardProps) {
  const variantStyles = {
    default: "ds-panel",
    glass: "ds-panel",
    gradient: "ds-panel"
  };

  const extra = [hover ? "ds-card-hover" : "", glow ? "ds-card-glow" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`${variantStyles[variant]} ${extra}`.trim()}>
      {children}
    </div>
  );
}

interface CardHeaderProps {
  children: ReactNode;
  className?: string;
  icon?: string;
  badge?: ReactNode;
}

export function CardHeader({ children, className = "", icon, badge }: CardHeaderProps) {
  return (
    <div className={`ds-panel-header ${className}`.trim()}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {icon && (
          <span className="flex-shrink-0 font-mono text-sm text-[var(--ds-accent)]" aria-hidden="true">
            {icon}
          </span>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {badge && <div className="flex-shrink-0">{badge}</div>}
    </div>
  );
}

interface CardContentProps {
  children: ReactNode;
  className?: string;
}

export function CardContent({ children, className = "" }: CardContentProps) {
  return <div className={`ds-panel-body ${className}`.trim()}>{children}</div>;
}

interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export function CardFooter({ children, className = "" }: CardFooterProps) {
  return (
    <div className={`ds-panel-footer flex items-center justify-between ${className}`.trim()}>
      {children}
    </div>
  );
}
