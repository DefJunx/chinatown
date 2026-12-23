"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { OrderTray } from "@/components/OrderTray";
import { Footer } from "@/components/Footer";
import { MenuSkeleton, OrderColumnSkeleton } from "@/components/MenuSkeleton";
import { RetryNotice } from "@/components/RetryNotice";
import { db, type SystemSettings } from "@/lib/instant";
import {
  UserProfileProvider,
  useUserProfile,
} from "@/contexts/UserProfileContext";
import { RavioliSnowProvider } from "@/contexts/RavioliSnowContext";
import { useCart } from "@/contexts/CartContext";

function CustomerLayoutContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoading, isAuthenticated, hasProfile, profileFailed } =
    useUserProfile();
  const { items } = useCart();
  const {
    data,
    isLoading: settingsLoading,
    error: settingsError,
  } = db.useQuery({ systemSettings: {} });
  const [isMounted, setIsMounted] = useState(false);

  const menu = pathname === "/";

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Redirect unauthenticated users to login
  useEffect(() => {
    if (!isMounted || isLoading) return;

    // Skip redirect for statistics page (public)
    if (pathname === "/statistics") return;

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    // A failed profile query is not a missing profile: the retry notice shows instead
    if (!hasProfile && !profileFailed) {
      router.push("/profile");
      return;
    }
  }, [
    isMounted,
    isLoading,
    isAuthenticated,
    hasProfile,
    profileFailed,
    router,
    pathname,
  ]);

  // Missing settings count as the defaults: ordering open, snow shown.
  // A failed or still loading settings query never counts as open.
  const settings = data?.systemSettings?.[0] as SystemSettings | undefined;
  const settingsKnown = !settingsLoading && !settingsError;
  const canOrder =
    settingsKnown && !profileFailed && (settings?.allowOrdering ?? true);
  // Admin switch for Ravioli Snow (default on)
  const showRavioliSnow = settings?.showRavioliSnow ?? true;
  // The closed tray covers the bottom of the menu on phones: the footer clears it while it shows
  const trayShown = menu && canOrder && items.length > 0;

  const loading = !isMounted || isLoading;
  // The menu's column placeholder holds its place while auth or the settings load, so the column does not arrive late
  const columnPending = menu && (loading || settingsLoading);

  // Show loading state: a spinner, or on the menu the placeholders in the shape of the menu
  if (loading && !menu) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-neon-red/30 border-t-neon-red" />
          <div className="uppercase tracking-widest text-ink-muted">
            Caricamento...
          </div>
        </div>
      </div>
    );
  }

  // Don't render content until auth is confirmed (except for statistics)
  if (
    !loading &&
    pathname !== "/statistics" &&
    !profileFailed &&
    (!isAuthenticated || !hasProfile)
  ) {
    return null;
  }

  let content: React.ReactNode = children;
  if (loading) {
    content = <MenuSkeleton />;
  } else if (pathname !== "/statistics" && profileFailed) {
    content = (
      <RetryNotice message="Non riusciamo a caricare il tuo profilo. Riprova." />
    );
  }

  return (
    <RavioliSnowProvider allowed={showRavioliSnow}>
      <div className="flex min-h-screen flex-col">
        {/* Header */}
        <Header />

        {/* Main Content: the menu runs edge to edge and brings its own container. From 1024px the menu is a row:
            the dish list, then the order column, which is only rendered there. */}
        <div
          className={
            menu
              ? "flex flex-grow flex-col lg:container lg:mx-auto lg:flex-row lg:items-start lg:gap-8 lg:px-4"
              : "flex-grow"
          }
        >
          <main
            className={
              menu
                ? "flex-grow lg:min-w-0 lg:flex-1"
                : "container mx-auto flex-grow px-4 py-8"
            }
          >
            {content}
          </main>
          {columnPending && <OrderColumnSkeleton />}
          {/* Order tray: mounted for the whole visit, shown on the menu only, so a confirmation and the typed name survive.
              Below 1024px it is the bottom tray; from 1024px it is the order column beside the list. */}
          {/* After mount only: the tray portals to the body, which the server does not have */}
          {isMounted && <OrderTray canOrder={canOrder} active={menu} />}
        </div>

        {/* Footer, with room for the closed tray below it */}
        <div
          className={`mt-auto ${trayShown ? "pb-[var(--tray-height,calc(150px+env(safe-area-inset-bottom)))] lg:pb-0" : ""}`}
        >
          <Footer />
        </div>
      </div>
    </RavioliSnowProvider>
  );
}

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserProfileProvider>
      <CustomerLayoutContent>{children}</CustomerLayoutContent>
    </UserProfileProvider>
  );
}
