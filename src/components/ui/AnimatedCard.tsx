"use client";

import * as React from "react";
import { useEffect, useRef, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion, safeAnimate } from "../../lib/animations";
import { AnimatedCounter } from "./AnimatedCounter";
import { EscrowBadge } from "./Badge";

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  /** Animation variant */
  variant?: "fade-up" | "fade-left" | "fade-right" | "scale" | "none";
  /** Delay in seconds */
  delay?: number;
  /** Whether to animate on scroll (true) or on mount (false) */
  scrollTrigger?: boolean;
  /** Custom hover effect */
  hover?: "lift" | "glow" | "scale" | "none";
  /** Click handler */
  onClick?: () => void;
  /** Interactive cursor */
  interactive?: boolean;
}

/**
 * Animated card with entrance animation and hover effects.
 * Uses GSAP for smooth animations and respects reduced motion.
 */
export function AnimatedCard({
  children,
  className = "",
  variant = "fade-up",
  delay = 0,
  scrollTrigger = true,
  hover = "lift",
  onClick,
  interactive = false,
}: AnimatedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || animatedRef.current) return;

    const animate = () => {
      animatedRef.current = true;

      const variants = {
        "fade-up": { y: 40, opacity: 0 },
        "fade-left": { x: -60, opacity: 0 },
        "fade-right": { x: 60, opacity: 0 },
        "scale": { scale: 0.9, opacity: 0 },
        "none": {},
      };

      const initialState = variants[variant];

      return gsap.fromTo(
        card,
        initialState,
        {
          y: 0,
          x: 0,
          scale: 1,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          delay,
          clearProps: "transform,opacity",
        }
      );
    };

    if (scrollTrigger) {
      safeAnimate(() => {
        ScrollTrigger.create({
          trigger: card,
          start: "top 85%",
          onEnter: animate,
          once: true,
        });
        return gsap.timeline(); // Return empty timeline for type safety
      });
    } else {
      safeAnimate(() => animate());
    }
  }, [variant, delay, scrollTrigger]);

  // Hover effects
  useEffect(() => {
    const card = cardRef.current;
    if (!card || hover === "none" || prefersReducedMotion()) return;

    let hoverTl: gsap.core.Timeline | null = null;

    const handleMouseEnter = () => {
      hoverTl = gsap.timeline();
      switch (hover) {
        case "lift":
          hoverTl.to(card, {
            y: -8,
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.15)",
            duration: 0.3,
            ease: "power2.out",
          });
          break;
        case "glow":
          hoverTl.to(card, {
            boxShadow: "0 0 0 1px rgba(30,64,175,0.2), 0 20px 40px -10px rgba(30,64,175,0.15)",
            duration: 0.3,
            ease: "power2.out",
          });
          break;
        case "scale":
          hoverTl.to(card, {
            scale: 1.02,
            duration: 0.2,
            ease: "power2.out",
          });
          break;
      }
    };

    const handleMouseLeave = () => {
      hoverTl = gsap.timeline();
      hoverTl.to(card, {
        y: 0,
        scale: 1,
        boxShadow: "0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.06)",
        duration: 0.4,
        ease: "power2.out",
      });
    };

    card.addEventListener("mouseenter", handleMouseEnter);
    card.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      card.removeEventListener("mouseenter", handleMouseEnter);
      card.removeEventListener("mouseleave", handleMouseLeave);
      hoverTl?.kill();
    };
  }, [hover]);

  return (
    <div
      ref={cardRef}
      role={interactive || onClick ? "button" : undefined}
      tabIndex={interactive || onClick ? 0 : undefined}
      className={`relative bg-white rounded-xl border border-neutral-200 shadow-sm transition-shadow duration-300 ${interactive ? "cursor-pointer" : ""} ${onClick ? "cursor-pointer" : ""} ${className}`}
      onClick={onClick}
      onKeyDown={
        interactive || onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      style={{ willChange: scrollTrigger ? "transform, opacity" : "auto" }}
    >
      {children}
    </div>
  );
}

/**
 * Animated listing card with image, content, and price
 */
export interface AnimatedListingCardProps {
  image?: { url: string; alt: string };
  category?: string;
  title: string;
  description: string;
  price: number;
  currency?: string;
  revenue?: number;
  age?: number;
  location?: string;
  verified?: boolean;
  negotiable?: boolean;
  className?: string;
  onClick?: () => void;
  /** Route to open when the card is clicked (e.g. `/asset/:slug`). */
  to?: string;
  delay?: number;
}

export function AnimatedListingCard({
  image,
  category,
  title,
  description,
  price,
  currency: _currency = "USD",
  revenue,
  age,
  location,
  verified,
  negotiable,
  className = "",
  onClick,
  to,
  delay = 0,
}: AnimatedListingCardProps) {
  const navigate = useNavigate();
  const handleCardClick = onClick ?? (to ? () => navigate(to) : undefined);

  return (
    <AnimatedCard
      variant="fade-up"
      delay={delay}
      hover="lift"
      interactive={!!handleCardClick}
      onClick={handleCardClick}
      className={`group overflow-hidden flex flex-col h-full ${className}`}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        {image ? (
          <img
            src={image.url}
            alt={image.alt}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="h-full w-full bg-primary-100 flex items-center justify-center">
            <span className="text-4xl font-display font-bold text-primary-800">
              {category?.slice(0, 2).toUpperCase() ?? "DA"}
            </span>
          </div>
        )}
       
        {/* Verified badge on image */}
        {verified && (
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white/90 backdrop-blur rounded-full font-mono text-xs font-semibold uppercase tracking-[-0.02em] text-success shadow-sm ring-1 ring-white">
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Verified
            </span>
          </div>
        )}

        {/* Negotiable badge */}
        {negotiable && (
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 rounded-full font-mono text-xs font-semibold uppercase tracking-[-0.02em] text-amber-900 shadow-sm ring-1 ring-amber-200/80">
              Offers welcome
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col p-5">
        {category && (
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {category}
          </p>
        )}

        <h3 className="mt-1.5 text-lg font-semibold text-ink group-hover:text-primary-700 transition-colors line-clamp-2">
          {title}
        </h3>

        <p className="mt-2 text-sm text-neutral-600 line-clamp-2 text-wrap-pretty">
          {description}
        </p>

        {/* Metrics */}
        <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-600">
          {revenue && revenue > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-success text-white">
                <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </span>
              <span className="font-mono font-medium text-success">${revenue.toLocaleString()}/mo</span>
            </div>
          )}
          {age && (
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-primary-50 text-primary-600">
                <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              <span>{age} yr{age === 1 ? "" : "s"}</span>
            </div>
          )}
          {location && (
            <div className="flex items-center gap-1.5">
              <svg className="h-3.5 w-3.5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{location}</span>
            </div>
          )}
        </dl>

        {/* Transfer detail — every card surfaces a concrete escrow/transfer signal */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <EscrowBadge />
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-4">
          <p className="font-mono text-base font-semibold text-ink tabular-nums">
            ${price.toLocaleString()}
          </p>
          {verified && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-50 px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-[-0.02em] text-success-700 ring-1 ring-success-200">
              <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Verified seller
            </span>
          )}
        </div>
      </div>
    </AnimatedCard>
  );
}

/**
 * Feature card for trust pillars, process steps, etc.
 */
export interface AnimatedFeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  number?: number;
  className?: string;
  delay?: number;
}

export function AnimatedFeatureCard({
  icon,
  title,
  description,
  number,
  className = "",
  delay = 0,
}: AnimatedFeatureCardProps) {
  return (
    <AnimatedCard variant="fade-up" delay={delay} hover="glow" className={`p-6 h-full ${className}`}>
      {number !== undefined && (
        <span aria-hidden="true" className="mb-4 inline-block text-5xl font-display font-bold text-neutral-200">
          0{number}
        </span>
      )}
      <div className="mb-4 p-3 bg-primary-50 rounded-xl w-fit">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-ink mb-2">{title}</h3>
      <p className="text-neutral-600 leading-relaxed">{description}</p>
    </AnimatedCard>
  );
}

/**
 * Staggered container for multiple animated cards
 */
export interface StaggeredCardsProps {
  children: ReactNode;
  /** Stagger delay between cards (seconds) */
  stagger?: number;
  /** Container className */
  className?: string;
  /** Grid columns */
  columns?: 2 | 3 | 4 | 5;
}

export function StaggeredCards({
  children,
  stagger = 0.1,
  className = "",
  columns = 3,
}: StaggeredCardsProps) {
  const gridClasses = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  };

  return (
    <div
      className={`grid gap-6 ${gridClasses[columns]} ${className}`}
      style={{ "--stagger-delay": `${stagger}s` } as React.CSSProperties}
    >{React.Children.map(children, (child, index) => {
      if (!React.isValidElement(child)) return child;
      const childProps = child.props as AnimatedCardProps;
      return React.cloneElement(child as React.ReactElement<AnimatedCardProps>, {
        delay: (childProps.delay ?? 0) + index * stagger,
      });
    })}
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

/**
 * Animated stat tile with label and value
 */
export interface AnimatedStatTileProps {
  value: number;
  label: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  icon?: ReactNode;
  trend?: { value: number; label: string; positive?: boolean };
  description?: string;
  delay?: number;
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
  description,
  delay = 0,
  className = "",
}: AnimatedStatTileProps) {
  return (
    <div style={{ animationDelay: `${delay * 1000}ms` }} className={`group relative p-6 bg-white rounded-xl border border-neutral-200 transition-all duration-300 hover:border-primary-300 hover:shadow-lg ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-neutral-900">{label}</p>
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <AnimatedCounter
              value={value}
              decimals={decimals}
              prefix={prefix}
              suffix={suffix}
              className="text-2xl sm:text-3xl font-mono font-bold text-neutral-900"
            />
            {trend && (
              <span className={`inline-flex items-center gap-1 text-xs sm:text-sm font-medium ${trend.positive !== false ? "text-success" : "text-danger"}`}>
                {trend.positive !== false ? "▲" : "▼"} {trend.value}{trend.label}
              </span>
            )}
          </div>
          {description && (
            <p className="mt-1.5 text-xs text-neutral-800 leading-tight">{description}</p>
          )}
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