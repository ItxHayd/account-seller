"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { Loader2, SearchX, TriangleAlert, RotateCcw } from "lucide-react";
import { LinkButton } from "./Button";
import { useAuth } from "../../context/auth-context";
import { gsap } from "gsap";
import { prefersReducedMotion } from "../../lib/animations";

/** Full-section spinner for route and query loading. */
export function Spinner({ label = "Loading…", size = "md" }: { label?: string; size?: "sm" | "md" | "lg" }) {
  const spinnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !spinnerRef.current) return;

    gsap.to(spinnerRef.current, {
      rotation: 360,
      duration: 1,
      ease: "none",
      repeat: -1,
    });
  }, []);

  const sizes = {
    sm: "h-5 w-5",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12" role="status" aria-live="polite">
      <div ref={spinnerRef} className={`${sizes[size]} text-primary-500`}>
        <Loader2 className="w-full h-full" aria-hidden />
      </div>
      <p className="text-sm text-neutral-500">{label}</p>
    </div>
  );
}

/** Inline spinner for buttons and small spaces */
export function InlineSpinner({ size = "sm" }: { size?: "sm" | "md" }) {
  const spinnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !spinnerRef.current) return;

    gsap.to(spinnerRef.current, {
      rotation: 360,
      duration: 1,
      ease: "none",
      repeat: -1,
    });
  }, []);

  const sizes = { sm: "h-4 w-4", md: "h-5 w-5" };

  return (
    <div ref={spinnerRef} className={`${sizes[size]} text-current`} aria-hidden>
      <Loader2 className="w-full h-full" />
    </div>
  );
}

/** Shimmer effect for skeleton loading */
function Shimmer({ children, className = "" }: { children?: ReactNode; className?: string }) {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !elRef.current) return;

    gsap.fromTo(
      elRef.current,
      { backgroundPosition: "-200% 0" },
      {
        backgroundPosition: "200% 0",
        duration: 1.5,
        ease: "none",
        repeat: -1,
      }
    );
  }, []);

  return (
    <div
      ref={elRef}
      className={`
        relative overflow-hidden bg-neutral-200
        before:absolute before:inset-0 before:-translate-x-full
        before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent
        ${className}
      `}
      style={{ background: "linear-gradient(90deg, var(--color-neutral-200) 25%, var(--color-neutral-100) 50%, var(--color-neutral-200) 75%)", backgroundSize: "200% 100%" }}
    >
      {children}
    </div>
  );
}

/** Route-level suspense fallback: a skeleton that matches the listing grid. */
export function SkeletonGrid({ count = 6, variant = "card" }: { count?: number; variant?: "card" | "list" | "dashboard" }) {
  if (variant === "list") {
    return (
      <div className="space-y-4" role="status" aria-label="Loading listings">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="flex gap-4 p-4 bg-white rounded-xl border border-neutral-200">
            <Shimmer className="h-24 w-24 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <Shimmer className="h-3 w-1/4 rounded" />
              <Shimmer className="h-4 w-1/2 rounded" />
              <Shimmer className="h-3 w-3/4 rounded" />
              <div className="flex gap-4">
                <Shimmer className="h-3 w-20 rounded" />
                <Shimmer className="h-3 w-24 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "dashboard") {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" role="status" aria-label="Loading stats">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="bg-white rounded-xl border border-neutral-200 p-6">
            <Shimmer className="h-4 w-1/3 rounded mb-4" />
            <Shimmer className="h-8 w-1/2 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
      role="status"
      aria-label="Loading listings"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-neutral-200 bg-white animate-in fade-in-50 zoom-in-95 duration-300" style={{ animationDelay: `${i * 50}ms` }}>
          <Shimmer className="h-48 w-full" />
          <div className="space-y-3 p-5">
            <Shimmer className="h-3 w-1/3 rounded" />
            <Shimmer className="h-5 w-3/4 rounded" />
            <Shimmer className="h-3 w-full rounded" />
            <Shimmer className="h-3 w-2/3 rounded" />
            <div className="flex items-end justify-between pt-2">
              <Shimmer className="h-7 w-20 rounded" />
              <Shimmer className="h-7 w-28 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Full page skeleton for route transitions */
export function PageSkeleton({ sections = 3 }: { sections?: number }) {
  return (
    <div className="space-y-12" role="status" aria-label="Loading page">
      {/* Hero skeleton */}
      <div className="container section-sm grid-hero">
        <div className="space-y-6">
          <Shimmer className="h-6 w-40 rounded-full" />
          <div className="space-y-3">
            <Shimmer className="h-10 w-3/4 rounded" />
            <Shimmer className="h-10 w-full rounded" />
            <Shimmer className="h-10 w-4/5 rounded" />
          </div>
          <Shimmer className="h-6 w-2/3 rounded" />
          <div className="flex gap-4">
            <Shimmer className="h-11 w-40 rounded-xl" />
            <Shimmer className="h-11 w-36 rounded-xl" />
          </div>
        </div>
        <div className="hidden lg:block">
          <Shimmer className="aspect-square max-w-md mx-auto rounded-2xl" />
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="bg-neutral-50 border-y border-neutral-200 section">
        <div className="container">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="bg-white rounded-xl border border-neutral-200 p-6">
                <Shimmer className="h-4 w-1/3 rounded mb-2" />
                <Shimmer className="h-10 w-1/2 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content sections */}
      {Array.from({ length: sections }, (_, i) => (
        <div key={i} className="container section">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <Shimmer className="h-5 w-32 rounded" />
              <Shimmer className="h-10 w-5/6 rounded mt-3" />
            </div>
            <Shimmer className="h-10 w-36 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, j) => (
              <div key={j} className="bg-white rounded-xl border border-neutral-200 p-6">
                <Shimmer className="h-10 w-10 rounded-xl mb-4" />
                <Shimmer className="h-5 w-2/3 rounded" />
                <Shimmer className="h-4 w-full rounded mt-2" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Error state for failed queries. `retry` is optional because mutation errors
 * often recover by changing input rather than repeating the request.
 */
export function ErrorState({
  title = "We could not load this section",
  message,
  onRetry,
  variant = "default",
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  variant?: "default" | "inline" | "page";
}) {
  if (variant === "inline") {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-100">
        <TriangleAlert className="h-5 w-5 text-danger flex-shrink-0" aria-hidden />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-red-800">{title}</p>
          {message && <p className="text-sm text-red-700">{message}</p>}
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-danger hover:bg-red-100 rounded-lg transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Retry
          </button>
        )}
      </div>
    );
  }

  if (variant === "page") {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 px-4 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-red-100 text-danger">
          <TriangleAlert className="h-8 w-8" aria-hidden />
        </div>
        <div className="max-w-md">
          <h3 className="text-lg font-semibold text-ink">{title}</h3>
          {message && <p className="mt-2 text-neutral-600">{message}</p>}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-100 text-danger">
        <TriangleAlert className="h-6 w-6" aria-hidden />
      </div>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      {message && <p className="mx-auto mt-2 max-w-md text-sm text-red-700">{message}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Try again
        </button>
      )}
    </div>
  );
}

/** Empty state with an optional call to action. */
export function EmptyState({
  title,
  message,
  action,
  icon,
  children,
  variant = "default",
}: {
  title: string;
  message?: string;
  action?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  variant?: "default" | "inline" | "page";
}) {
  if (variant === "inline") {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-neutral-50 border border-dashed border-neutral-200">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-neutral-100 text-neutral-400 flex-shrink-0">
          {icon ?? <SearchX className="h-5 w-5" aria-hidden />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-ink">{title}</p>
          {message && <p className="text-sm text-neutral-500">{message}</p>}
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    );
  }

  if (variant === "page") {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 px-4 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-neutral-100 text-neutral-400">
          {icon ?? <SearchX className="h-8 w-8" aria-hidden />}
        </div>
        <div className="max-w-md">
          <h3 className="text-lg font-semibold text-ink">{title}</h3>
          {message && <p className="mt-2 text-neutral-600">{message}</p>}
          {action && <div className="mt-6 flex justify-center">{action}</div>}
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-neutral-200 bg-white p-10 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-neutral-100 text-neutral-400">
        {icon ?? <SearchX className="h-6 w-6" aria-hidden />}
      </div>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      {message && <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">{message}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
      {children}
    </div>
  );
}

/** Standard "no results" block for the marketplace grid. */
export function NoListings({ onReset }: { onReset?: () => void }) {
  const { user } = useAuth();
  const listAssetTarget = user
    ? user.role === "buyer"
      ? "/seller/verification"
      : "/seller/listings"
    : "/auth/register?role=seller";

  return (
    <EmptyState
      title="No listings match these filters"
      message="Every listing is reviewed before it is published, so inventory changes often. Try widening your search."
      action={
        <div className="flex flex-wrap justify-center gap-3">
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              Clear filters
            </button>
          )}
          <LinkButton to={listAssetTarget} variant="primary" size="md">
            List your asset
          </LinkButton>
        </div>
      }
    />
  );
}

/** Success state for completed actions */
export function SuccessState({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12 px-4 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-full bg-success-100 text-success">
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <div className="max-w-md">
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
        {message && <p className="mt-2 text-neutral-600">{message}</p>}
        {action && <div className="mt-6">{action}</div>}
      </div>
    </div>
  );
}

/** Loading overlay for partial updates */
export function LoadingOverlay({ label }: { label?: string }) {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50" role="status" aria-live="polite">
      <Spinner label={label} size="lg" />
    </div>
  );
}