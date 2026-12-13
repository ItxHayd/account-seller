"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "../../lib/animations";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-foreground hover:bg-primary-700 active:bg-primary-800 focus-visible:outline-primary focus-visible:outline-2 focus-visible:outline-offset-2",
  secondary:
    "bg-primary-50 text-primary-700 hover:bg-primary-100 active:bg-primary-200 focus-visible:outline-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2",
  outline:
    "border border-neutral-300 bg-white text-ink hover:bg-neutral-50 active:bg-neutral-100 focus-visible:outline-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2",
  ghost: "text-ink hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2",
  danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus-visible:outline-red-500 focus-visible:outline-2 focus-visible:outline-offset-2",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-7 text-base gap-2",
};

const BASE =
  "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 cursor-pointer " +
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:transform-none " +
  "focus-visible:outline-none";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children?: ReactNode;
  ariaLabel?: string;
};

/**
 * Primary action component. Renders an `<a>`-free button; use `LinkButton`
 * when navigation is needed so the router keeps handling history.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, disabled, className = "", children, ariaLabel, ...props },
  ref,
) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const combinedRef = (node: HTMLButtonElement | null) => {
    buttonRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  // Micro-interactions with GSAP
  useEffect(() => {
    const button = buttonRef.current;
    if (!button || prefersReducedMotion()) return;

    const handleMouseEnter = () => {
      gsap.to(button, {
        scale: 1.02,
        boxShadow: variant === "primary" 
          ? "0 8px 25px -5px rgba(30, 64, 175, 0.4), 0 4px 10px -2px rgba(30, 64, 175, 0.2)"
          : variant === "secondary"
          ? "0 4px 14px -2px rgba(30, 64, 175, 0.3)"
          : variant === "outline"
          ? "0 4px 14px -2px rgba(21, 28, 39, 0.08)"
          : "0 4px 14px -2px rgba(21, 28, 39, 0.1)",
        duration: 0.2,
        ease: "power2.out",
      });
    };

    const handleMouseLeave = () => {
      gsap.to(button, {
        scale: 1,
        boxShadow: "none",
        duration: 0.3,
        ease: "power2.out",
      });
    };

    const handleMouseDown = () => {
      gsap.to(button, {
        scale: 0.98,
        duration: 0.1,
        ease: "power1.out",
      });
    };

    const handleMouseUp = () => {
      gsap.to(button, {
        scale: 1.02,
        duration: 0.1,
        ease: "power1.out",
      });
    };

    button.addEventListener("mouseenter", handleMouseEnter);
    button.addEventListener("mouseleave", handleMouseLeave);
    button.addEventListener("mousedown", handleMouseDown);
    button.addEventListener("mouseup", handleMouseUp);

    return () => {
      button.removeEventListener("mouseenter", handleMouseEnter);
      button.removeEventListener("mouseleave", handleMouseLeave);
      button.removeEventListener("mousedown", handleMouseDown);
      button.removeEventListener("mouseup", handleMouseUp);
    };
  }, [variant]);

  return (
    <button
      ref={combinedRef}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-label={!children ? (ariaLabel || (typeof props["aria-label"] === "string" ? props["aria-label"] : undefined)) : undefined}
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading && (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      )}
      {!loading && children}
    </button>
  );
});

Button.displayName = "Button";

export default Button;

export type LinkButtonProps = {
  to: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

/** Router-aware button styled identically to `Button`. */
export function LinkButton({ to, variant = "primary", size = "md", className = "", children }: LinkButtonProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const link = linkRef.current;
    if (!link || prefersReducedMotion()) return;

    const handleMouseEnter = () => {
      gsap.to(link, {
        scale: 1.02,
        boxShadow: variant === "primary" 
          ? "0 8px 25px -5px rgba(30, 64, 175, 0.4), 0 4px 10px -2px rgba(30, 64, 175, 0.2)"
          : variant === "secondary"
          ? "0 4px 14px -2px rgba(30, 64, 175, 0.3)"
          : variant === "outline"
          ? "0 4px 14px -2px rgba(21, 28, 39, 0.08)"
          : "0 4px 14px -2px rgba(21, 28, 39, 0.1)",
        duration: 0.2,
        ease: "power2.out",
      });
    };

    const handleMouseLeave = () => {
      gsap.to(link, {
        scale: 1,
        boxShadow: "none",
        duration: 0.3,
        ease: "power2.out",
      });
    };

    const handleMouseDown = () => {
      gsap.to(link, {
        scale: 0.98,
        duration: 0.1,
        ease: "power1.out",
      });
    };

    const handleMouseUp = () => {
      gsap.to(link, {
        scale: 1.02,
        duration: 0.1,
        ease: "power1.out",
      });
    };

    link.addEventListener("mouseenter", handleMouseEnter);
    link.addEventListener("mouseleave", handleMouseLeave);
    link.addEventListener("mousedown", handleMouseDown);
    link.addEventListener("mouseup", handleMouseUp);

    return () => {
      link.removeEventListener("mouseenter", handleMouseEnter);
      link.removeEventListener("mouseleave", handleMouseLeave);
      link.removeEventListener("mousedown", handleMouseDown);
      link.removeEventListener("mouseup", handleMouseUp);
    };
  }, [variant]);

  return (
    <Link
      ref={linkRef}
      to={to}
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    >
      {children}
    </Link>
  );
}