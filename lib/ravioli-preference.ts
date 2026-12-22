import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "chinatown.ravioliSnow";

function readRavioliPreference(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    // Storage blocked (private mode, disabled cookies): default on.
    return true;
  }
}

function writeRavioliPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Storage unavailable: the choice lasts for this page view only.
  }
}

/** Visitor choice for Ravioli Snow, default on. Read after mount so the server markup stays the same. */
export function useRavioliPreference(): [boolean, (next: boolean) => void] {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    setEnabled(readRavioliPreference());
  }, []);

  const update = useCallback((next: boolean) => {
    setEnabled(next);
    writeRavioliPreference(next);
  }, []);

  return [enabled, update];
}
