"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/instant";
import { Settings } from "lucide-react";
import type { UserProfile } from "@/types";

export function AdminFloatingButton() {
  const router = useRouter();
  const { isLoading, user } = db.useAuth();
  const { data: profileData, isLoading: profileLoading } = db.useQuery(
    user ? { userProfiles: { $: { where: { userId: user.id } } } } : null
  );

  const profile = (profileData?.userProfiles?.[0] as UserProfile) || null;
  const isAdmin = profile?.isAdmin || false;

  // Only show button if user is authenticated and is an admin
  if (isLoading || profileLoading || !user || !isAdmin) {
    return null;
  }

  return (
    <button
      onClick={() => router.push("/admin/dashboard")}
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 bg-surface text-gold shadow-neon-gold transition-all duration-200 hover:scale-110 hover:rotate-90 hover:bg-gold hover:text-bg active:scale-95 focus:outline-none focus:ring-2 focus:ring-gold/50 animate-bounce-in"
      aria-label="Vai alla Dashboard Admin"
      title="Dashboard Admin"
    >
      <Settings size={24} />
    </button>
  );
}

