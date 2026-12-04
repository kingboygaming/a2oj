import Link from "next/link";
import { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  icon?: string;
  iconPosition?: "left" | "right";
  type?: "button" | "submit" | "reset";
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  onClick,
  disabled = false,
  className = "",
  icon,
  iconPosition = "left",
  type = "button"
}: ButtonProps) {
  const variants = {
    primary: "ds-btn-primary",
    secondary: "ds-btn-secondary",
    ghost: "ds-btn-ghost",
    danger: "ds-btn-danger",
    success: "ds-btn-success"
  };

  const sizes = {
    sm: "ds-btn-sm",
    md: "",
    lg: "ds-btn-lg"
  };

  const classes = `ds-btn ${variants[variant]} ${sizes[size]} ${className}`.trim();

  const content = (
    <>
      {icon && iconPosition === "left" && <span aria-hidden="true">{icon}</span>}
      {children}
      {icon && iconPosition === "right" && <span aria-hidden="true">{icon}</span>}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {content}
    </button>
  );
}
