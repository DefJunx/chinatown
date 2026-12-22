"use client";

import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MenuGrid } from "@/components/MenuGrid";
import { db, type SystemSettings } from "@/lib/instant";
import { toast } from "sonner";
import { RavioliSnow } from "@/components/RavioliSnow";
import { RavioliToggle } from "@/components/RavioliToggle";
import { useRavioliPreference } from "@/lib/ravioli-preference";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "@/lib/use-media-query";

export default function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, isLoading } = db.useQuery({ systemSettings: {} });
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [ravioliOn, setRavioliOn] = useRavioliPreference();

  // Check for unauthorized access redirect
  useEffect(() => {
    const unauthorized = searchParams.get("unauthorized");
    if (unauthorized === "true") {
      toast.error("Accesso negato. Non hai i permessi per accedere all'area amministrativa.");
      // Clean up the URL by removing the query parameter
      router.replace("/", { scroll: false });
    }
  }, [searchParams, router]);

  // Wait for data to load before rendering to prevent flicker
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-neon-red/30 border-t-neon-red"></div>
          <p className="uppercase tracking-widest text-ink-muted">Caricamento...</p>
        </div>
      </div>
    );
  }

  // Get allowOrdering setting, default to true if no settings exist
  const allowOrdering = data?.systemSettings && data.systemSettings.length > 0
    ? (data.systemSettings[0] as any).allowOrdering ?? true
    : true;

  // Admin switch (default on) and reduced motion both turn Ravioli Snow and its button off.
  const showRavioliSetting =
    data?.systemSettings && data.systemSettings.length > 0
      ? (data.systemSettings[0] as SystemSettings).showRavioliSnow ?? true
      : true;
  const ravioliAvailable = showRavioliSetting && !prefersReducedMotion;
  const ravioliUi = ravioliAvailable ? (
    <>
      {ravioliOn && <RavioliSnow />}
      <RavioliToggle enabled={ravioliOn} onToggle={() => setRavioliOn(!ravioliOn)} />
    </>
  ) : null;

  if (!allowOrdering) {
    return (
      <div className="relative flex min-h-[60vh] flex-col items-center justify-center text-center">
        <span
          className="pointer-events-none absolute select-none font-brush text-[10rem] leading-none text-neon-red/10 sm:text-[14rem]"
          aria-hidden="true"
        >
          休
        </span>
        {/* Surface behind the message, so the falling ravioli never sit on bare text */}
        <div className="relative mx-4 rounded-xl border border-border bg-surface/90 px-6 py-10 motion-safe:animate-fade-in">
          <div className="mb-4 text-6xl">🍜</div>
          <h2 className="mb-4 font-display text-4xl uppercase tracking-wide text-neon-red neon-text neon-red-text sm:text-6xl">
            Ordinazioni chiuse!
          </h2>
          <p className="text-lg text-ink-muted sm:text-xl">
            Ci scusiamo per il disagio. Torneremo presto con nuovi sapori!
          </p>
        </div>
        {ravioliUi}
      </div>
    );
  }

  return (
    <div>
      <MenuGrid />
      {ravioliUi}
    </div>
  );
}
