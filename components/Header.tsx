"use client";

import React, { useState, useEffect, useId } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  BarChart3,
  User,
  Package,
  LogOut,
  Menu as MenuIcon,
  Settings,
  X,
} from "lucide-react";
import { db } from "@/lib/instant";
import { useTrackHeight } from "@/lib/use-track-height";
import { useRavioliSnow } from "@/contexts/RavioliSnowContext";
import { RavioliToggle } from "@/components/RavioliToggle";
import type { UserProfile } from "@/types";

// Desktop links are tighter from 768px, so the whole row fits
const navLink = (active: boolean) =>
  `flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium uppercase tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red lg:px-4 ${
    active ? "text-neon-red" : "text-ink-muted hover:text-ink"
  }`;

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

/** The admin shortcut that used to float over the page. Same rule: signed in and an admin. */
const adminLinkClass =
  "flex h-11 w-11 items-center justify-center rounded-full text-gold transition-colors hover:text-gold/80";

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = db.useAuth();
  const { data: profileData } = db.useQuery(
    user ? { userProfiles: { $: { where: { userId: user.id } } } } : null
  );
  const snow = useRavioliSnow();
  const panelId = useId();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // The sticky filter bar sits under the header, whatever its height is now
  const [headerEl, setHeaderEl] = useState<HTMLElement | null>(null);
  useTrackHeight(headerEl, "--sticky-header");

  const profile = (profileData?.userProfiles?.[0] as UserProfile) || null;
  const isAdmin = profile?.isAdmin || false;
  const isAdminRoute = pathname.startsWith("/admin");
  // The snow only falls on the menu page, so its switch is only offered there
  const showSnowSwitch = pathname === "/" && snow.available;
  const showNav = Boolean(user) && !isAdminRoute;
  const showAdmin = isAdmin && !isAdminRoute;

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await db.auth.signOut();
    router.push("/login");
  };

  return (
    <header
      ref={setHeaderEl}
      className="sticky top-0 z-30 border-b border-border bg-bg"
    >
      <div className="container mx-auto flex h-12 items-center justify-between px-4">
        <Link href="/" className={`rounded-md ${focusRing}`}>
          {/* Narrower tracking below 360px, so the wordmark and the menu button still fit at 200% text */}
          <h1 className="text-sm font-extrabold uppercase tracking-[0.06em] text-ink min-[360px]:text-base min-[360px]:tracking-[0.18em]">
            CHINATOWN
          </h1>
        </Link>

        <div className="flex items-center gap-2">
          {/* Desktop: links, snow switch and admin shortcut in one row */}
          {showNav && (
            <nav
              aria-label="Navigazione"
              className="hidden items-center md:flex"
            >
              <Link href="/" className={navLink(pathname === "/")}>
                Menu
              </Link>
              <Link href="/orders" className={navLink(pathname === "/orders")}>
                <Package size={16} aria-hidden="true" />I Miei Ordini
              </Link>
              <Link
                href="/statistics"
                className={navLink(pathname === "/statistics")}
              >
                <BarChart3 size={16} aria-hidden="true" />
                Statistiche
              </Link>
              <Link
                href="/profile"
                className={navLink(pathname === "/profile")}
              >
                <User size={16} aria-hidden="true" />
                Profilo
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium uppercase tracking-wide text-ink-muted transition-colors hover:text-neon-red lg:px-4 ${focusRing}`}
              >
                <LogOut size={16} aria-hidden="true" />
                Esci
              </button>
            </nav>
          )}
          {showSnowSwitch && (
            <div className="hidden md:block">
              <RavioliToggle
                enabled={snow.enabled}
                onToggle={() => snow.setEnabled(!snow.enabled)}
              />
            </div>
          )}
          {showAdmin && (
            <Link
              href="/admin/dashboard"
              aria-label="Vai alla Dashboard Admin"
              title="Dashboard Admin"
              className={`${adminLinkClass} hidden md:flex ${focusRing}`}
            >
              <Settings size={22} aria-hidden="true" />
            </Link>
          )}

          {/* Phone: one menu button opens the rest */}
          {showNav && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls={panelId}
              className={`flex h-11 w-11 items-center justify-center rounded-md text-ink md:hidden ${focusRing}`}
              aria-label="Menu"
            >
              {mobileMenuOpen ? (
                <X size={24} aria-hidden="true" />
              ) : (
                <MenuIcon size={24} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Phone menu */}
      {showNav && mobileMenuOpen && (
        <nav
          id={panelId}
          aria-label="Navigazione"
          className="container mx-auto border-t border-border px-4 py-2 motion-safe:animate-fade-in md:hidden"
        >
          <div className="flex flex-col">
            <Link
              href="/"
              className={`${navLink(pathname === "/")} min-h-11 px-4`}
            >
              Menu
            </Link>
            <Link
              href="/orders"
              className={`${navLink(pathname === "/orders")} min-h-11 px-4`}
            >
              <Package size={16} aria-hidden="true" />I Miei Ordini
            </Link>
            <Link
              href="/statistics"
              className={`${navLink(pathname === "/statistics")} min-h-11 px-4`}
            >
              <BarChart3 size={16} aria-hidden="true" />
              Statistiche
            </Link>
            <Link
              href="/profile"
              className={`${navLink(pathname === "/profile")} min-h-11 px-4`}
            >
              <User size={16} aria-hidden="true" />
              Profilo
            </Link>
            {showSnowSwitch && (
              <RavioliToggle
                variant="row"
                enabled={snow.enabled}
                onToggle={() => snow.setEnabled(!snow.enabled)}
              />
            )}
            {showAdmin && (
              <Link
                href="/admin/dashboard"
                className={`flex min-h-11 items-center gap-2 rounded-md px-4 py-2 text-sm font-medium uppercase tracking-wide text-gold transition-colors hover:text-gold/80 ${focusRing}`}
              >
                <Settings size={16} aria-hidden="true" />
                Admin Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className={`flex min-h-11 items-center gap-2 rounded-md px-4 py-2 text-left text-sm font-medium uppercase tracking-wide text-ink-muted transition-colors hover:text-neon-red ${focusRing}`}
            >
              <LogOut size={16} aria-hidden="true" />
              Esci
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
