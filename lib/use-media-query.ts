import { useSyncExternalStore } from "react";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Live media query state. Server render and hydration see `false`, so markup matches. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** From 1024px the order column sits beside the dish list; below it the tray is the bottom sheet */
export const LARGE_SCREEN_QUERY = "(min-width: 1024px)";
