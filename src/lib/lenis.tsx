"use client";

import * as React from "react";
import { useEffect, useRef, useCallback } from "react";
import Lenis from "lenis";

const LenisContext = React.createContext<{
  lenis: Lenis | null;
  scrollTo: (target: string | number | HTMLElement, options?: { offset?: number; immediate?: boolean; duration?: number; easing?: (t: number) => number }) => void;
} | null>(null);

/**
 * Lenis smooth scroll provider.
 * Initializes Lenis on mount and exposes the instance via context if needed.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  const [lenis, setLenis] = React.useState<Lenis | null>(null);

  useEffect(() => {
    // Skip smooth scroll if user prefers reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Initialize Lenis with sensible defaults
    const lenis = new Lenis({
      duration: 1.2,           // Smooth scroll duration
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Custom easing
      wheelMultiplier: 1,
      syncTouch: false,        // Disable on touch devices for native feel
      touchMultiplier: 2,
      infinite: false,
    });

    lenisRef.current = lenis;
    setLenis(lenis);

    // Animation frame loop
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    const rafId = requestAnimationFrame(raf);

    // Cleanup
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, []);

  // Expose scrollTo method for programmatic scrolling
  const scrollTo = useCallback((target: string | number | HTMLElement, options?: { offset?: number; immediate?: boolean; duration?: number; easing?: (t: number) => number }) => {
    lenisRef.current?.scrollTo(target, options);
  }, []);

  return (
    <LenisContext.Provider value={{ lenis, scrollTo }}>
      {children}
    </LenisContext.Provider>
  );
}

export function useLenis() {
  const context = React.useContext(LenisContext);
  if (!context) {
    throw new Error("useLenis must be used within a LenisProvider");
  }
  return context;
}