"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "gsap";
import { useLenis } from "../lib/lenis";
import { ANIMATION_CONFIG, prefersReducedMotion } from "../lib/animations";

/**
 * Page transition overlay component.
 * Handles enter/exit animations between route changes.
 */
export function PageTransition() {
  const location = useLocation();
  const { lenis } = useLenis();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState<"enter" | "exit">("enter");
  const overlayRef = useRef<HTMLDivElement>(null);
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    // On route change, trigger exit animation
    if (location.pathname !== prevPathRef.current) {
      setTransitionDirection("exit");
      setIsTransitioning(true);

      // Scroll to top during transition
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      }

      // After exit animation, switch to enter
      const tl = gsap.timeline({
        onComplete: () => {
          setTransitionDirection("enter");
          prevPathRef.current = location.pathname;
        },
      });

      tl.to(overlayRef.current, {
        yPercent: 0,
        duration: ANIMATION_CONFIG.pageTransition.duration,
        ease: ANIMATION_CONFIG.pageTransition.ease,
      }).then(() => {
        // Route has changed, now animate entry
        const enterTl = gsap.timeline({
          onComplete: () => {
            setIsTransitioning(false);
          },
        });

        enterTl.fromTo(
          overlayRef.current,
          { yPercent: -100 },
          {
            yPercent: 100,
            duration: ANIMATION_CONFIG.pageTransition.duration,
            ease: ANIMATION_CONFIG.pageTransition.ease,
          }
        );
      });
    }
  }, [location.pathname, lenis]);

  // Handle initial page load
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const tl = gsap.timeline({
      onComplete: () => {
        setIsTransitioning(false);
      },
    });

    tl.fromTo(
      overlayRef.current,
      { yPercent: -100 },
      {
        yPercent: 100,
        duration: ANIMATION_CONFIG.pageTransition.duration,
        ease: ANIMATION_CONFIG.pageTransition.ease,
      }
    );
  }, []);

  if (!isTransitioning && transitionDirection === "enter") {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 bg-primary z-[9999] pointer-events-none"
      style={{
        transform: transitionDirection === "enter" ? "translateY(-100%)" : "translateY(0)",
      }}
      hidden={!isTransitioning}
    />
  );
}

/**
 * Hook for components to trigger page transitions programmatically
 */
export function usePageTransition() {
  useLenis();

  const transitionTo = useCallback(
    (path: string, navigate: (path: string) => void) => {
      if (prefersReducedMotion()) {
        navigate(path);
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          navigate(path);
        },
      });

      // Create overlay if it doesn't exist
      let overlay = document.querySelector("[data-page-transition-overlay]") as HTMLElement;
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.dataset.pageTransitionOverlay = "true";
        overlay.style.cssText = `
          position: fixed;
          inset: 0;
          background: var(--color-primary);
          z-index: 9999;
          pointer-events: none;
          transform: translateY(-100%);
        `;
        document.body.appendChild(overlay);
      }

      tl.to(overlay, {
        yPercent: 0,
        duration: ANIMATION_CONFIG.pageTransition.duration,
        ease: ANIMATION_CONFIG.pageTransition.ease,
      }).then(() => {
        // The navigation will happen, then the entering page will animate in
      });
    },
    []
  );

  return { transitionTo };
}