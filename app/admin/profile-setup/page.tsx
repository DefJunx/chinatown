"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db, id } from "@/lib/instant";
import { isAdminRegistrationAllowed } from "@/lib/admin-registration";
import { UserCog, Save } from "lucide-react";
import { toast } from "sonner";
import type { UserProfile } from "@/types";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";

export default function AdminProfileSetupPage() {
  const router = useRouter();
  const { isLoading: authLoading, user } = db.useAuth();
  const {
    data: profileData,
    isLoading: profileLoading,
    error: profileError,
  } = db.useQuery(
    user ? { userProfiles: { $: { where: { userId: user.id } } } } : null
  );
  const {
    data: settingsData,
    isLoading: settingsLoading,
    error: settingsError,
  } = db.useQuery({ systemSettings: {} });

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [preferredCutlery, setPreferredCutlery] = useState<
    "forks" | "chopsticks" | "none"
  >("none");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const existingProfile = (profileData?.userProfiles?.[0] as UserProfile) || null;

  const loadError = profileError || settingsError;
  const canCreateAdmin =
    !!user &&
    !authLoading &&
    !profileLoading &&
    !settingsLoading &&
    !loadError &&
    !existingProfile &&
    isAdminRegistrationAllowed(settingsData?.systemSettings);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/admin/login");
    }
  }, [authLoading, user, router]);

  // Redirect if profile already exists
  useEffect(() => {
    if (!authLoading && !profileLoading && existingProfile) {
      router.push(
        existingProfile.isAdmin ? "/admin/dashboard" : "/?unauthorized=true"
      );
    }
  }, [authLoading, profileLoading, existingProfile, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !canCreateAdmin) {
      toast.error("Non è consentito creare un profilo amministratore.");
      return;
    }

    setIsSubmitting(true);

    try {
      const profileId = id();
      const now = Date.now();

      await db.transact([
        db.tx.userProfiles[profileId].update({
          userId: user.id,
          email: user.email || "",
          firstName,
          lastName,
          preferredCutlery,
          isAdmin: true, // Admin profile setup always creates admin users
          createdAt: now,
          updatedAt: now,
        }),
        // First-time setup: close registration behind the first admin
        ...(settingsData?.systemSettings?.length === 0
          ? [
              db.tx.systemSettings[id()].update({
                allowAdminRegistration: false,
                allowOrdering: true,
                showRavioliSnow: true,
                updatedAt: now,
              }),
            ]
          : []),
      ]);

      toast.success("Profilo amministratore creato con successo!");
      router.push("/admin/dashboard");
    } catch (error) {
      console.error("Failed to save profile:", error);
      toast.error("Impossibile salvare il profilo. Riprova.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const spinner = (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gold/30 border-t-gold" />
        <div className="uppercase tracking-widest text-ink-muted">Caricamento...</div>
      </div>
    </div>
  );

  if (!isMounted || authLoading || profileLoading || settingsLoading) {
    return spinner;
  }

  if (!user) {
    return null;
  }

  if (loadError) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4">
        <p className="rounded-md border border-neon-red/40 bg-neon-red/10 px-4 py-3 text-neon-red">
          Impossibile verificare i permessi. Ricarica la pagina per riprovare.
        </p>
      </div>
    );
  }

  // The layout or the effects above are redirecting
  if (!canCreateAdmin) {
    return spinner;
  }

  const cutleryRow = (checked: boolean) =>
    `flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-all ${
      checked
        ? "border-gold/60 bg-gold/10 text-ink"
        : "border-border bg-surface-raised text-ink-muted hover:border-gold/40"
    }`;

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-8">
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface/80 p-8 shadow-neon-gold backdrop-blur-md">
        <span
          className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 select-none font-brush text-6xl text-gold/10"
          aria-hidden="true"
        >
          管
        </span>
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full border border-gold/60 bg-gold/10 text-gold shadow-neon-gold">
            <UserCog size={32} />
          </div>
          <h1 className="font-display text-3xl uppercase tracking-wide text-gold neon-text neon-gold-text">
            Completa il Profilo Admin
          </h1>
          <p className="mt-2 text-ink-muted">
            Inserisci i tuoi dati per continuare
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Email" htmlFor="email">
            <Input
              type="email"
              id="email"
              value={user.email || ""}
              disabled
              className="opacity-60"
            />
          </Field>

          <Field label="Nome" htmlFor="firstName">
            <Input
              type="text"
              id="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              placeholder="Il tuo nome"
            />
          </Field>

          <Field label="Cognome" htmlFor="lastName">
            <Input
              type="text"
              id="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              placeholder="Il tuo cognome"
            />
          </Field>

          <div>
            <label className="mb-2 block text-sm font-medium uppercase tracking-wide text-ink-muted">
              Posate Preferite
            </label>
            <div className="space-y-2">
              <label className={cutleryRow(preferredCutlery === "none")}>
                <input
                  type="radio"
                  name="cutlery"
                  value="none"
                  checked={preferredCutlery === "none"}
                  onChange={() => setPreferredCutlery("none")}
                  className="h-4 w-4 accent-gold"
                />
                <span>Nessuna preferenza</span>
              </label>
              <label className={cutleryRow(preferredCutlery === "forks")}>
                <input
                  type="radio"
                  name="cutlery"
                  value="forks"
                  checked={preferredCutlery === "forks"}
                  onChange={() => setPreferredCutlery("forks")}
                  className="h-4 w-4 accent-gold"
                />
                <span>Forchetta</span>
              </label>
              <label className={cutleryRow(preferredCutlery === "chopsticks")}>
                <input
                  type="radio"
                  name="cutlery"
                  value="chopsticks"
                  checked={preferredCutlery === "chopsticks"}
                  onChange={() => setPreferredCutlery("chopsticks")}
                  className="h-4 w-4 accent-gold"
                />
                <span>Bacchette</span>
              </label>
            </div>
          </div>

          <Button type="submit" variant="gold" fullWidth loading={isSubmitting}>
            <Save size={20} />
            {isSubmitting ? "Salvataggio..." : "Crea Profilo Admin"}
          </Button>
        </form>
      </div>
    </div>
  );
}

