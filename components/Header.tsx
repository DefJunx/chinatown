"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  ShoppingCart,
  BarChart3,
  User,
  Package,
  LogOut,
  Menu as MenuIcon,
  X,
} from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { db } from "@/lib/instant";
import { useTrackHeight } from "@/lib/use-track-height";
import type { UserProfile } from "@/types";

interface HeaderProps {
  showCart?: boolean;
}

const navLink = (active: boolean) =>
  `flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium uppercase tracking-wide transition-all ${
    active
      ? "text-neon-red neon-text neon-red-text"
      : "text-ink-muted hover:text-ink"
  }`;

export function Header({ showCart = false }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { totalItems, setIsCartOpen, isHydrated, lastItemAdded } = useCart();
  const { user } = db.useAuth();
  const { data: profileData } = db.useQuery(
    user ? { userProfiles: { $: { where: { userId: user.id } } } } : null
  );

  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // The sticky filter bar sits under the header, whatever its height is now
  const [headerEl, setHeaderEl] = useState<HTMLElement | null>(null);
  useTrackHeight(headerEl, "--sticky-header");

  const profile = (profileData?.userProfiles?.[0] as UserProfile) || null;
  const isAdmin = profile?.isAdmin || false;
  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    if (lastItemAdded > 0) {
      setShouldAnimate(true);
      const timer = setTimeout(() => {
        setShouldAnimate(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [lastItemAdded]);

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
      className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur-md"
    >
      <div className="container mx-auto px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="group relative">
            {/* Chinese brush watermark */}
            <span
              className="pointer-events-none absolute -left-1 -top-3 select-none font-brush text-4xl text-neon-red/10 sm:text-5xl"
              aria-hidden="true"
            >
              唐人街
            </span>
            <h1 className="relative font-display text-3xl uppercase tracking-wider text-neon-red neon-text neon-red-text animate-flicker sm:text-4xl">
              Ristorante Cinese
            </h1>
            <p className="relative hidden text-xs uppercase tracking-[0.3em] text-ink-muted sm:block">
              Ordina i tuoi piatti preferiti
            </p>
          </Link>

          <div className="flex items-center gap-4">
            {/* Desktop Navigation Links */}
            {user && !isAdminRoute && (
              <nav className="hidden items-center gap-1 md:flex">
                <Link href="/" className={navLink(pathname === "/")}>
                  Menu
                </Link>
                <Link href="/orders" className={navLink(pathname === "/orders")}>
                  <Package size={16} />
                  I Miei Ordini
                </Link>
                <Link
                  href="/statistics"
                  className={navLink(pathname === "/statistics")}
                >
                  <BarChart3 size={16} />
                  Statistiche
                </Link>
                <Link
                  href="/profile"
                  className={navLink(pathname === "/profile")}
                >
                  <User size={16} />
                  Profilo
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium uppercase tracking-wide text-ink-muted transition-all hover:text-neon-red"
                >
                  <LogOut size={16} />
                  Esci
                </button>
              </nav>
            )}

            {/* Mobile Menu Button */}
            {user && !isAdminRoute && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="rounded-md border border-border p-2 text-ink transition-colors hover:border-neon-red/60 hover:text-neon-red md:hidden"
                aria-label="Menu"
              >
                {mobileMenuOpen ? <X size={24} /> : <MenuIcon size={24} />}
              </button>
            )}

            {/* Cart Button */}
            {showCart && (
              <button
                type="button"
                data-cart-trigger
                onClick={() => setIsCartOpen(true)}
                className={`relative rounded-full border border-neon-red/50 bg-surface p-3 text-neon-red transition-all duration-200 hover:scale-110 hover:shadow-neon-red ${
                  shouldAnimate ? "animate-wiggle" : ""
                }`}
                aria-label="Apri carrello"
              >
                <ShoppingCart size={24} />
                {isHydrated && totalItems > 0 && (
                  <span
                    className={`absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-xs font-bold text-bg shadow-neon-gold ${
                      shouldAnimate ? "animate-cart-badge-bounce" : ""
                    }`}
                  >
                    {totalItems}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {user && !isAdminRoute && mobileMenuOpen && (
          <nav className="mt-4 border-t border-border pt-4 animate-fade-in md:hidden">
            <div className="flex flex-col gap-1">
              <Link href="/" className={navLink(pathname === "/")}>
                Menu
              </Link>
              <Link href="/orders" className={navLink(pathname === "/orders")}>
                <Package size={16} />
                I Miei Ordini
              </Link>
              <Link
                href="/statistics"
                className={navLink(pathname === "/statistics")}
              >
                <BarChart3 size={16} />
                Statistiche
              </Link>
              <Link href="/profile" className={navLink(pathname === "/profile")}>
                <User size={16} />
                Profilo
              </Link>
              {isAdmin && (
                <Link
                  href="/admin/dashboard"
                  className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium uppercase tracking-wide text-gold transition-all hover:neon-text hover:neon-gold-text"
                >
                  Admin Dashboard
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-md px-4 py-2 text-left text-sm font-medium uppercase tracking-wide text-ink-muted transition-all hover:text-neon-red"
              >
                <LogOut size={16} />
                Esci
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
