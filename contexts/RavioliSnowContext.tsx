"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useRavioliPreference } from "@/lib/ravioli-preference";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "@/lib/use-media-query";

interface RavioliSnowState {
  /** The admin allows it and the visitor does not prefer reduced motion */
  available: boolean;
  /** The visitor's switch */
  enabled: boolean;
  setEnabled: (next: boolean) => void;
}

const RavioliSnowContext = createContext<RavioliSnowState | undefined>(
  undefined
);

/** Shares the snow switch between the header and the menu page. */
export function RavioliSnowProvider({
  allowed,
  children,
}: {
  /** The admin's global setting */
  allowed: boolean;
  children: ReactNode;
}) {
  const [enabled, setEnabled] = useRavioliPreference();
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const available = allowed && !prefersReducedMotion;

  const value = useMemo(
    () => ({ available, enabled, setEnabled }),
    [available, enabled, setEnabled]
  );

  return (
    <RavioliSnowContext.Provider value={value}>
      {children}
    </RavioliSnowContext.Provider>
  );
}

const unavailable: RavioliSnowState = {
  available: false,
  enabled: false,
  setEnabled: () => {},
};

/** Outside the customer layout (the admin header) the snow is never available. */
export function useRavioliSnow(): RavioliSnowState {
  return useContext(RavioliSnowContext) ?? unavailable;
}
