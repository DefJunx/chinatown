"use client";

import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MenuGrid } from "@/components/MenuGrid";
import { MenuSkeleton } from "@/components/MenuSkeleton";
import { RavioliSnow } from "@/components/RavioliSnow";
import { RetryNotice } from "@/components/RetryNotice";
import { useCart } from "@/contexts/CartContext";
import { useRavioliSnow } from "@/contexts/RavioliSnowContext";
import { db, type SystemSettings } from "@/lib/instant";
import { getAllItems } from "@/lib/menu-data";
import { usualOrder } from "@/lib/reorder";
import { toast } from "sonner";
import type { Order } from "@/types";

export default function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = db.useAuth();
  const {
    data,
    isLoading,
    error: settingsError,
  } = db.useQuery({ systemSettings: {} });
  // Same query as the order history: only the signed-in colleague's Orders
  const {
    data: ordersData,
    isLoading: ordersLoading,
    error: ordersError,
  } = db.useQuery(
    user ? { orders: { $: { where: { userId: user.id } } } } : null
  );
  const { isHydrated, totalItems } = useCart();
  const { available, enabled } = useRavioliSnow();

  // The menu is plain lacquer black: no grain and no pools of light. Other pages keep them.
  useEffect(() => {
    document.body.dataset.surface = "menu";
    return () => {
      delete document.body.dataset.surface;
    };
  }, []);

  // Check for unauthorized access redirect
  useEffect(() => {
    const unauthorized = searchParams.get("unauthorized");
    if (unauthorized === "true") {
      toast.error(
        "Accesso negato. Non hai i permessi per accedere all'area amministrativa."
      );
      // Clean up the URL by removing the query parameter
      router.replace("/", { scroll: false });
    }
  }, [searchParams, router]);

  // The menu waits for its settings, the usual Order and the saved cart, so nothing shifts after it shows
  if (isLoading || ordersLoading || !isHydrated) {
    return <MenuSkeleton />;
  }

  // A failed settings query leaves the menu out: it is not known whether ordering is open
  if (settingsError) {
    return <RetryNotice message="Non riusciamo a caricare il menu. Riprova." />;
  }

  // Get allowOrdering setting, default to true if no settings exist
  const settings = data?.systemSettings?.[0] as SystemSettings | undefined;
  const allowOrdering = settings?.allowOrdering ?? true;

  // A failed order query only leaves out "Il solito?"
  const orders = (ordersError ? [] : (ordersData?.orders ?? [])) as Order[];
  const usual = usualOrder(orders, getAllItems());

  if (!allowOrdering) {
    return (
      <div className="container mx-auto px-4 py-8">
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
            <h2 className="neon-text neon-red-text mb-4 font-display text-4xl uppercase tracking-wide text-neon-red sm:text-6xl">
              Ordinazioni chiuse!
            </h2>
            <p className="text-lg text-ink-muted sm:text-xl">
              Ci scusiamo per il disagio. Torneremo presto con nuovi sapori!
            </p>
            {totalItems > 0 && (
              <p className="mt-4 text-base text-ink">
                I piatti scelti restano nel vassoio e ci saranno quando le
                ordinazioni riapriranno.
              </p>
            )}
          </div>
          {available && enabled && <RavioliSnow />}
        </div>
      </div>
    );
  }

  return (
    <>
      <MenuGrid usual={usual} />
      {available && enabled && <RavioliSnow />}
    </>
  );
}
