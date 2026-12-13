"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useEffect } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "../../lib/animations";

type CardVariant = "default" | "elevated" | "outlined" | "glass" | "gradient-border";
type CardPadding = "none" | "sm" | "md" | "lg";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Adds a subtle hover lift, for cards that are clickable. */
  interactive?: boolean;
  /** Visual variant */
  variant?: CardVariant;
  /** Internal padding */
  padding?: CardPadding;
  /** Disable hover effects */
  noHover?: boolean;
  /** Click handler */
  onClick?: () => void;
}

const VARIANTS: Record<CardVariant, string> = {
  default: "bg-white border border-neutral-200 shadow-sm",
  elevated: "bg-white border border-neutral-200 shadow-md",
  outlined: "bg-white border-2 border-neutral-200 shadow-none",
  glass: "bg-white/70 backdrop-blur-xl border border-white/30 shadow-lg",
  "gradient-border": "relative bg-white border border-transparent",
};

const PADDINGS: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
};

const BASE = "rounded-xl transition-all duration-300";

/**
 * Flexible card component with multiple variants and hover effects.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  function Card({ children, interactive = false, variant = "default", padding = "md", noHover = false, onClick, className = "", ...props }, ref) {
    const cardRef = ref as React.RefObject<HTMLDivElement>;
    const isInteractive = interactive || !!onClick;

    // Gradient border effect
    useEffect(() => {
      if (variant !== "gradient-border" || prefersReducedMotion()) return;

      const card = cardRef?.current;
      if (!card) return;

      // Create pseudo-element for gradient border
      const style = document.createElement("style");
      style.textContent = `
        [data-gradient-border]::before {
          content: "";
          position: absolute;
          inset: -1px;
          border-radius: inherit;
          background: linear-gradient(135deg, var(--color-primary-500), var(--color-accent-500));
          z-index: -1;
          opacity: 0;
          transition: opacity var(--transition-base);
        }
        [data-gradient-border]:hover::before {
          opacity: 1;
        }
      `;
      document.head.appendChild(style);
      card.setAttribute("data-gradient-border", "true");

      return () => {
        document.head.removeChild(style);
        card.removeAttribute("data-gradient-border");
      };
    }, [variant]);

    // Hover animation with GSAP
    useEffect(() => {
      const card = cardRef?.current;
      if (!card || !isInteractive || noHover || prefersReducedMotion()) return;

      let tl: gsap.core.Timeline | null = null;

      const handleMouseEnter = () => {
        tl = gsap.timeline();
        tl.to(card, {
          y: -4,
          boxShadow: variant === "elevated" 
            ? "0 20px 40px -10px rgba(0,0,0,0.15)"
            : "0 10px 25px -5px rgba(0,0,0,0.1), 0 4px 10px -4px rgba(0,0,0,0.1)",
          borderColor: "var(--color-primary-300)",
          duration: 0.3,
          ease: "power2.out",
        });
      };

      const handleMouseLeave = () => {
        tl = gsap.timeline();
        tl.to(card, {
          y: 0,
          boxShadow: variant === "elevated" 
            ? "0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.07)"
            : "0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.06)",
          borderColor: "var(--color-neutral-200)",
          duration: 0.4,
          ease: "power2.out",
        });
      };

      card.addEventListener("mouseenter", handleMouseEnter);
      card.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        card.removeEventListener("mouseenter", handleMouseEnter);
        card.removeEventListener("mouseleave", handleMouseLeave);
        tl?.kill();
      };
    }, [isInteractive, noHover, variant]);

    const variantClass = VARIANTS[variant];
    const paddingClass = PADDINGS[padding];
    const interactiveClass = isInteractive && !noHover ? "cursor-pointer" : "";

    return (
      <div
        ref={cardRef}
        className={`${BASE} ${variantClass} ${paddingClass} ${interactiveClass} ${className}`}
        onClick={onClick}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export interface CardHeaderProps {
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

export function CardHeader({ children, className = "", action }: CardHeaderProps) {
  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      {children}
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

export interface CardTitleProps {
  children: ReactNode;
  className?: string;
  as?: "h2" | "h3" | "h4" | "h5" | "div";
}

export function CardTitle({ children, className = "", as: Component = "h3" }: CardTitleProps) {
  return <Component className={`font-semibold text-ink ${className}`}>{children}</Component>;
}

export interface CardDescriptionProps {
  children: ReactNode;
  className?: string;
}

export function CardDescription({ children, className = "" }: CardDescriptionProps) {
  return <p className={`text-sm text-neutral-600 ${className}`}>{children}</p>;
}

export interface CardBodyProps {
  children: ReactNode;
  className?: string;
}

export function CardBody({ children, className = "" }: CardBodyProps) {
  return <div className={className}>{children}</div>;
}

export interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export function CardFooter({ children, className = "" }: CardFooterProps) {
  return <div className={`flex items-center gap-4 pt-4 border-t border-neutral-200 bg-neutral-50/50 rounded-b-xl -mx-5 -mb-5 px-5 ${className}`}>{children}</div>;
}

/** Card with image cover */
export interface CardImageProps {
  src: string;
  alt: string;
  className?: string;
  /** Position the image as cover */
  cover?: boolean;
}

export function CardImage({ src, alt, className = "", cover = true }: CardImageProps) {
  return (
    <div className={`relative overflow-hidden rounded-t-xl ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`w-full h-auto transition-transform duration-500 ${cover ? "h-48 object-cover" : ""}`}
      />
    </div>
  );
}

/** Badge that sits on top of a card image */
export interface CardBadgeProps {
  children: ReactNode;
  className?: string;
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}

export function CardBadge({ children, className = "", position = "top-left" }: CardBadgeProps) {
  const positions = {
    "top-left": "top-3 left-3",
    "top-right": "top-3 right-3",
    "bottom-left": "bottom-3 left-3",
    "bottom-right": "bottom-3 right-3",
  };

  return (
    <div className={`absolute ${positions[position]} z-10 ${className}`}>
      {children}
    </div>
  );
}

/** Stat display for dashboard cards */
export interface CardStatProps {
  value: string | number;
  label: string;
  trend?: { value: number; positive: boolean; label?: string };
  icon?: ReactNode;
  className?: string;
}

export function CardStat({ value, label, trend, icon, className = "" }: CardStatProps) {
  return (
    <div className={`flex items-start justify-between gap-4 ${className}`}>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-neutral-600">{label}</p>
        <p className="mt-1 text-2xl font-display font-bold text-ink tabular-nums">{value}</p>
        {trend && (
          <p className="mt-1 flex items-center gap-1 text-sm font-medium" style={{ color: trend.positive ? "var(--color-success)" : "var(--color-danger)" }}>
            {trend.positive ? "▲" : "▼"} {trend.value}%{trend.label ? ` ${trend.label}` : ""}
          </p>
        )}
      </div>
      {icon && <div className="flex-shrink-0 p-2 bg-neutral-100 rounded-xl text-neutral-600">{icon}</div>}
    </div>
  );
}