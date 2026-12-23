"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { OrderTray } from "@/components/OrderTray";
import { Footer } from "@/components/Footer";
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
  const { isLoading, isAuthenticated, hasProfile } = useUserProfile();
  const { items } = useCart();
  const { data } = db.useQuery({ systemSettings: {} });
  const [isMounted, setIsMounted] = useState(false);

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

    if (!hasProfile) {
      router.push("/profile");
      return;
    }
  }, [isMounted, isLoading, isAuthenticated, hasProfile, router, pathname]);

  // Missing settings count as the defaults: ordering open, snow shown
  const settings = data?.systemSettings?.[0] as SystemSettings | undefined;
  const allowOrdering = settings?.allowOrdering ?? true;
  // Admin switch for Ravioli Snow (default on)
  const showRavioliSnow = settings?.showRavioliSnow ?? true;
  // The closed tray covers the bottom of the menu: the footer clears it while it shows
  const trayShown = pathname === "/" && allowOrdering && items.length > 0;

  // Show loading state
  if (!isMounted || isLoading) {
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
  if (pathname !== "/statistics" && (!isAuthenticated || !hasProfile)) {
    return null;
  }

  return (
    <RavioliSnowProvider allowed={showRavioliSnow}>
      <div className="flex min-h-screen flex-col">
        {/* Header */}
        <Header />

        {/* Main Content: the menu runs edge to edge and brings its own container */}
        <main
          className={
            pathname === "/"
              ? "flex-grow"
              : "container mx-auto flex-grow px-4 py-8"
          }
        >
          {children}
        </main>

        {/* Footer, with room for the closed tray below it */}
        <div
          className={`mt-auto ${trayShown ? "pb-[calc(150px+env(safe-area-inset-bottom))]" : ""}`}
        >
          <Footer />
        </div>

        {/* Order tray: mounted for the whole visit, shown on the menu only, so a confirmation and the typed name survive */}
        <OrderTray canOrder={allowOrdering} active={pathname === "/"} />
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
