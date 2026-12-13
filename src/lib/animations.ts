"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Animation configuration constants
 */
export const ANIMATION_CONFIG = {
  // Entrance animations
  entrance: {
    duration: 0.8,
    ease: "power3.out",
    stagger: 0.1,
  },
  // Section reveal animations
  sectionReveal: {
    duration: 1,
    ease: "power3.out",
  },
  // Card hover/entrance
  card: {
    duration: 0.5,
    ease: "power2.out",
  },
  // Button/LinkButton micro-interactions
  button: {
    duration: 0.2,
    ease: "power1.out",
  },
  // Number counter
  counter: {
    duration: 1.5,
    ease: "power2.out",
  },
  // Page transition
  pageTransition: {
    duration: 0.6,
    ease: "power3.inOut",
  },
} as const;

/**
 * Fade in up animation - for section content
 */
export function fadeInUp(
  elements: gsap.TweenTarget,
  options?: gsap.TweenVars
) {
  return gsap.fromTo(
    elements,
    {
      opacity: 0,
      y: 40,
    },
    {
      opacity: 1,
      y: 0,
      duration: ANIMATION_CONFIG.entrance.duration,
      ease: ANIMATION_CONFIG.entrance.ease,
      stagger: ANIMATION_CONFIG.entrance.stagger,
      ...options,
    }
  );
}

/**
 * Fade in left/right - for alternating layouts
 */
export function fadeInSide(
  elements: gsap.TweenTarget,
  direction: "left" | "right" = "left",
  options?: gsap.TweenVars
) {
  return gsap.fromTo(
    elements,
    {
      opacity: 0,
      x: direction === "left" ? -60 : 60,
    },
    {
      opacity: 1,
      x: 0,
      duration: ANIMATION_CONFIG.entrance.duration,
      ease: ANIMATION_CONFIG.entrance.ease,
      stagger: ANIMATION_CONFIG.entrance.stagger,
      ...options,
    }
  );
}

/**
 * Scale in - for cards, images, badges
 */
export function scaleIn(
  elements: gsap.TweenTarget,
  options?: gsap.TweenVars
) {
  return gsap.fromTo(
    elements,
    {
      opacity: 0,
      scale: 0.9,
    },
    {
      opacity: 1,
      scale: 1,
      duration: ANIMATION_CONFIG.card.duration,
      ease: ANIMATION_CONFIG.card.ease,
      stagger: ANIMATION_CONFIG.entrance.stagger,
      ...options,
    }
  );
}

/**
 * Staggered text reveal - for headlines
 */
export function textReveal(
  elements: gsap.TweenTarget,
  options?: gsap.TweenVars
) {
  return gsap.fromTo(
    elements,
    {
      opacity: 0,
      y: "100%",
    },
    {
      opacity: 1,
      y: "0%",
      duration: 0.8,
      ease: "power3.out",
      stagger: 0.05,
      ...options,
    }
  );
}

/**
 * Number counter animation
 */
export function animateCounter(
  element: HTMLElement,
  endValue: number,
  options?: {
    duration?: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    onUpdate?: (value: number) => void;
  }
) {
  const obj = { value: 0 };
  const duration = options?.duration ?? ANIMATION_CONFIG.counter.duration;
  const decimals = options?.decimals ?? 0;
  const prefix = options?.prefix ?? "";
  const suffix = options?.suffix ?? "";

  return gsap.to(obj, {
    value: endValue,
    duration,
    ease: ANIMATION_CONFIG.counter.ease,
    onUpdate: () => {
      const formatted = obj.value.toFixed(decimals);
      element.textContent = `${prefix}${formatted}${suffix}`;
      options?.onUpdate?.(obj.value);
    },
  });
}

/**
 * Scroll-triggered reveal animation
 */
export function scrollReveal(
  elements: gsap.TweenTarget,
  options?: gsap.TweenVars & {
    trigger?: gsap.TweenTarget;
    start?: string;
    end?: string;
    scrub?: boolean | number;
  }
) {
  const {
    trigger,
    start = "top 80%",
    end = "bottom 20%",
    scrub,
    ...tweenOptions
  } = options ?? {};

  return gsap.fromTo(
    elements,
    {
      opacity: 0,
      y: 40,
    },
    {
      opacity: 1,
      y: 0,
      duration: ANIMATION_CONFIG.sectionReveal.duration,
      ease: ANIMATION_CONFIG.sectionReveal.ease,
      stagger: ANIMATION_CONFIG.entrance.stagger,
      scrollTrigger: {
        trigger: trigger ?? elements,
        start,
        end,
        scrub,
        toggleActions: scrub ? undefined : "play none none reverse",
        ...tweenOptions,
      } as gsap.plugins.ScrollTriggerInstanceVars,
      ...tweenOptions,
    }
  );
}

/**
 * Parallax effect for background elements
 */
export function parallax(
  element: HTMLElement,
  speed: number = 0.5,
  options?: gsap.TweenVars
) {
  return gsap.to(element, {
    yPercent: -100 * speed,
    ease: "none",
    scrollTrigger: {
      trigger: element,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      ...options,
    } as gsap.plugins.ScrollTriggerInstanceVars,
  });
}

/**
 * Button hover/tap micro-interactions
 */
export function buttonHover(element: HTMLElement) {
  const tl = gsap.timeline({ paused: true });
  tl.to(element, {
    scale: 1.02,
    duration: ANIMATION_CONFIG.button.duration,
    ease: ANIMATION_CONFIG.button.ease,
  });

  element.addEventListener("mouseenter", () => tl.play());
  element.addEventListener("mouseleave", () => tl.reverse());
  element.addEventListener("mousedown", () => gsap.to(element, { scale: 0.98, duration: 0.1 }));
  element.addEventListener("mouseup", () => gsap.to(element, { scale: 1.02, duration: 0.1 }));

  return () => {
    element.removeEventListener("mouseenter", () => tl.play());
    element.removeEventListener("mouseleave", () => tl.reverse());
    element.removeEventListener("mousedown", () => gsap.to(element, { scale: 0.98, duration: 0.1 }));
    element.removeEventListener("mouseup", () => gsap.to(element, { scale: 1.02, duration: 0.1 }));
    tl.kill();
  };
}

/**
 * Magnetic button effect - follows cursor
 */
export function magneticButton(element: HTMLElement, strength: number = 0.3) {
  const handleMouseMove = (e: MouseEvent) => {
    const rect = element.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    gsap.to(element, {
      x: x * strength,
      y: y * strength,
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const handleMouseLeave = () => {
    gsap.to(element, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: "elastic.out(1, 0.5)",
    });
  };

  element.addEventListener("mousemove", handleMouseMove);
  element.addEventListener("mouseleave", handleMouseLeave);

  return () => {
    element.removeEventListener("mousemove", handleMouseMove);
    element.removeEventListener("mouseleave", handleMouseLeave);
  };
}

/**
 * Card hover elevation with GSAP
 */
export function cardHover(element: HTMLElement) {
  let tl: gsap.core.Timeline | null = null;

  const handleMouseEnter = () => {
    tl = gsap.timeline();
    tl.to(element, {
      y: -8,
      boxShadow: "0 20px 40px -10px rgba(0,0,0,0.15)",
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const handleMouseLeave = () => {
    tl = gsap.timeline();
    tl.to(element, {
      y: 0,
      boxShadow: "0 1px 2px 0 rgba(0,0,0,0.05)",
      duration: 0.4,
      ease: "power2.out",
    });
  };

  element.addEventListener("mouseenter", handleMouseEnter);
  element.addEventListener("mouseleave", handleMouseLeave);

  return () => {
    element.removeEventListener("mouseenter", handleMouseEnter);
    element.removeEventListener("mouseleave", handleMouseLeave);
    tl?.kill();
  };
}

/**
 * Loading shimmer animation
 */
export function shimmer(element: HTMLElement) {
  return gsap.fromTo(
    element,
    {
      backgroundPosition: "-200% 0",
    },
    {
      backgroundPosition: "200% 0",
      duration: 1.5,
      ease: "none",
      repeat: -1,
    }
  );
}

/**
 * Page transition overlay
 */
export function pageTransition(direction: "enter" | "exit" = "enter") {
  const overlay = document.createElement("div");
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: var(--color-primary);
    z-index: 9999;
    transform: ${direction === "enter" ? "translateY(-100%)" : "translateY(0)"};
    pointer-events: none;
  `;
  document.body.appendChild(overlay);

  const tl = gsap.timeline({
    onComplete: () => {
      if (direction === "exit") overlay.remove();
    },
  });

  if (direction === "enter") {
    tl.to(overlay, {
      yPercent: 100,
      duration: ANIMATION_CONFIG.pageTransition.duration,
      ease: ANIMATION_CONFIG.pageTransition.ease,
    }).then(() => overlay.remove());
  } else {
    tl.fromTo(
      overlay,
      { yPercent: -100 },
      {
        yPercent: 0,
        duration: ANIMATION_CONFIG.pageTransition.duration,
        ease: ANIMATION_CONFIG.pageTransition.ease,
      }
    );
  }

  return tl;
}

/**
 * Reduced motion check
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Safe animation wrapper - respects reduced motion
 */
export function safeAnimate(
  animationFn: () => gsap.core.Timeline | gsap.core.Tween,
  fallback?: () => void
) {
  if (prefersReducedMotion()) {
    fallback?.();
    return gsap.timeline(); // Return empty timeline
  }
  return animationFn();
}

/**
 * Initialize all scroll-triggered animations for a page
 * Call this in a useEffect after content is rendered
 */
export function initPageAnimations() {
  // Refresh ScrollTrigger after content loads
  ScrollTrigger.refresh();

  // Return cleanup function
  return () => {
    ScrollTrigger.getAll().forEach((st) => st.kill());
  };
}

/**
 * Hook for component-level GSAP animations
 * Use with @gsap/react's useGSAP for proper cleanup
 */
export function useAnimation(
  animationFn: (ctx: gsap.Context) => void,
  dependencies: unknown[] = []
) {
  useGSAP(animationFn, { scope: undefined, revertOnUpdate: true, dependencies });
}

export { gsap, ScrollTrigger };