"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "./lenis";

/**
 * ScrollTrigger provider that syncs with Lenis.
 * Must be used within LenisProvider.
 */
export function ScrollProvider({ children }: { children: React.ReactNode }) {
  const { lenis } = useLenis();
  const ctxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    if (!lenis) return;

    // Create a GSAP context for auto-cleanup
    const ctx = gsap.context(() => {
      // Sync ScrollTrigger with Lenis
      ScrollTrigger.defaults({
        scroller: document.documentElement, // Use document for Lenis
      });

      // Refresh ScrollTrigger when Lenis scrolls
      lenis.on("scroll", ScrollTrigger.update);

      // Initial refresh
      ScrollTrigger.refresh();
    });

    ctxRef.current = ctx;

    return () => {
      lenis.off("scroll", ScrollTrigger.update);
      ctx.revert();
      ScrollTrigger.getAll().forEach((st) => st.kill());
    };
  }, [lenis]);

  return <>{children}</>;
}

/**
 * Hook to create ScrollTrigger animations with auto-cleanup
 */
export function useScrollTrigger(
  animationFn: (ctx: gsap.Context) => void,
  dependencies: unknown[] = []
) {
  const ctxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    const ctx = gsap.context(animationFn);
    ctxRef.current = ctx;
    return () => ctx.revert();
  }, dependencies); // eslint-disable-line react-hooks/exhaustive-deps

  return ctxRef.current;
}