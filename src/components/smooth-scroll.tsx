"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// Eased wheel scrolling so the story scrubs smoothly. Touch stays native.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.09 });
    return () => lenis.destroy();
  }, []);
  return null;
}
