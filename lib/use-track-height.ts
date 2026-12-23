"use client";

import { useLayoutEffect } from "react";

/**
 * Mirrors an element's rendered height into a CSS custom property on the root,
 * kept current by a ResizeObserver. Sticky bars use it to stack under each
 * other without a hardcoded height, so a taller header (phone menu open) or a
 * wrapped bar still lands the next bar and the scroll padding in the right place.
 */
export function useTrackHeight(
  element: HTMLElement | null,
  cssVar: string
): void {
  useLayoutEffect(() => {
    if (!element) return;
    const root = document.documentElement;
    const write = () =>
      root.style.setProperty(
        cssVar,
        `${element.getBoundingClientRect().height}px`
      );
    write();
    const observer = new ResizeObserver(write);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty(cssVar);
    };
  }, [element, cssVar]);
}
