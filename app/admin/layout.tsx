"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { db } from "@/lib/instant";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import type { UserProfile } from "@/types";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoading, user } = db.useAuth();
  const { data: settingsData } = db.useQuery({ systemSettings: {} });
  const { data: profileData, isLoading: profileLoading } = db.useQuery(
    user ? { userProfiles: { $: { where: { userId: user.id } } } } : null
  );
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    // Check if trying to access setup page
    if (pathname === "/admin/setup") {
      // Allow setup if no settings exist yet (first time setup)
      if (settingsData?.systemSettings && settingsData.systemSettings.length > 0) {
        const settings = settingsData.systemSettings[0] as any;
        if (!settings.allowAdminRegistration) {
          // Registration is disabled, redirect to login
          router.push("/admin/login");
          return;
        }
      }
      // Allow access to setup page
      return;
    }

    // Allow access to login page and profile-setup without profile check
    const publicPaths = ["/admin/login", "/admin/profile-setup"];
    if (publicPaths.includes(pathname)) {
      return;
    }

    // Redirect to login if not authenticated
    if (!isLoading && !user) {
      router.push("/admin/login");
      return;
    }

    // Check if user has a profile (for existing admins who logged in before profile system)
    if (!isLoading && !profileLoading && user) {
      const profiles = profileData?.userProfiles || [];
      const userProfile = profiles[0] as UserProfile | undefined;

      if (!userProfile) {
        // No profile exists, redirect to admin profile setup
        router.push("/admin/profile-setup");
        return;
      }

      // Check if user is actually an admin
      if (!userProfile.isAdmin) {
        // Not an admin, redirect to customer area with error flag
        router.push("/?unauthorized=true");
        return;
      }
    }
  }, [isMounted, isLoading, profileLoading, user, router, pathname, settingsData, profileData]);

  // Show loading state during SSR and until auth is checked
  if (!isMounted || isLoading || (user && profileLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-neon-red/30 border-t-neon-red" />
          <div className="uppercase tracking-widest text-ink-muted">Caricamento...</div>
        </div>
      </div>
    );
  }

  // For protected routes, show nothing until auth is confirmed
  const publicPaths = ["/admin/login", "/admin/setup", "/admin/profile-setup"];
  if (!publicPaths.includes(pathname) && !user) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex-grow">{children}</div>
      <Footer />
    </div>
  );
}
