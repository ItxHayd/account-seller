"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../../lib/animations";

interface AnimatedCounterProps {
  /** The final number to count to */
  value: number;
  /** Number of decimal places */
  decimals?: number;
  /** Prefix (e.g., "$") */
  prefix?: string;
  /** Suffix (e.g., "+", "K", "M") */
  suffix?: string;
  /** Duration in seconds */
  duration?: number;
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
  /** Whether to animate on scroll into view */
  triggerOnce?: boolean;
  /** Custom formatter function */
  formatter?: (value: number) => string;
}

/**
 * Animated number counter that counts up when scrolled into view.
 * Uses GSAP for smooth animation and respects reduced motion.
 */
export function AnimatedCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.5,
  className = "",
  style,
  triggerOnce = true,
  formatter,
}: AnimatedCounterProps) {
  const elementRef = useRef<HTMLSpanElement>(null);
  const [displayValue, setDisplayValue] = useState(0);
  const animatedRef = useRef(false); // ref to track animation state across renders (no re-render)
  const ctxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplayValue(value);
      return;
    }

    const element = elementRef.current;
    if (!element) return;

    // Create GSAP context for auto-cleanup
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: element,
        start: "top 90%",
        onEnter: () => {
          // Only animate once, skip if already animated (track via ref, not state)
          if (animatedRef.current) return;
          
          const obj = { val: 0 };
          gsap.to(obj, {
            val: value,
            duration,
            ease: "power2.out",
            onUpdate: () => {
              const formatted = formatter ? formatter(obj.val) : obj.val.toFixed(decimals);
              element.textContent = `${prefix}${formatted}${suffix}`;
            },
            onComplete: () => {
              setDisplayValue(Number(formatter ? formatter(value) : value.toFixed(decimals)));
              animatedRef.current = true; // set via ref, not state
            },
          });
        },
        once: triggerOnce,
      });
    });

    ctxRef.current = ctx;

    return () => {
      ctx.revert();
    };
  }, [value, decimals, prefix, suffix, duration, triggerOnce, formatter]); // removed hasAnimated from deps

  // Sync display value to the target value. The GSAP animation below directly
  // mutates element.textContent via onUpdate during the scroll-triggered count-up,
  // but we must keep React state in sync so the correct number shows if the
  // animation never fires (e.g. element already in viewport on mount).
  useEffect(() => {
    const formatted = formatter ? formatter(value) : value.toFixed(decimals);
    setDisplayValue(Number(formatted));
  }, [value, decimals, formatter]);

  return (
    <span
      ref={elementRef}
      className={`counter-value font-display font-bold tabular-nums ${className}`}
      style={style}
      aria-live="polite"
    >
      {prefix}{displayValue.toFixed(decimals)}{suffix}
    </span>
  );
}

/**
 * Animated stat tile with label and value
 */
export interface AnimatedStatTileProps {
  value: number;
  label: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  icon?: React.ReactNode;
  trend?: { value: number; label: string; positive?: boolean };
  className?: string;
}

export function AnimatedStatTile({
  value,
  label,
  decimals = 0,
  prefix = "",
  suffix = "",
  icon,
  trend,
  className = "",
}: AnimatedStatTileProps) {
  return (
    <div className={`group relative p-6 bg-white rounded-xl border border-neutral-200 transition-all duration-300 hover:border-primary-300 hover:shadow-lg ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-neutral-600">{label}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <AnimatedCounter
              value={value}
              decimals={decimals}
              prefix={prefix}
              suffix={suffix}
              className="text-3xl font-display font-bold text-ink"
            />
            {trend && (
              <span
                className={`inline-flex items-center gap-1 text-sm font-medium ${
                  trend.positive !== false ? "text-success" : "text-danger"
                }`}
              >
                {trend.positive !== false ? "▲" : "▼"} {trend.value}{trend.label}
              </span>
            )}
          </div>
        </div>
        {icon && (
          <div className="flex-shrink-0 p-3 bg-primary-50 rounded-xl text-primary-700 group-hover:bg-primary-100 group-hover:text-primary-800 transition-colors">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Hero stat display with large animated number
 */
export interface HeroStatProps {
  value: number;
  label: string;
  description?: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function HeroStat({ value, label, description, decimals = 0, prefix = "", suffix = "", className = "" }: HeroStatProps) {
  return (
    <div className={className}>
      <div className="flex items-baseline gap-3 flex-wrap">
        <AnimatedCounter
          value={value}
          decimals={decimals}
          prefix={prefix}
          suffix={suffix}
          className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-ink tracking-tight"
          duration={2}
        />
      </div>
      <p className="mt-2 text-lg font-medium text-ink">{label}</p>
      {description && <p className="mt-1 text-muted">{description}</p>}
    </div>
  );
}