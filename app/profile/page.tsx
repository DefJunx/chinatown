"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db, id } from "@/lib/instant";
import { User, Save, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import type { UserProfile } from "@/types";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";

export default function ProfilePage() {
  const router = useRouter();
  const { isLoading: authLoading, user } = db.useAuth();
  const { data: profileData, isLoading: profileLoading } = db.useQuery(
    user ? { userProfiles: { $: { where: { userId: user.id } } } } : null
  );

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [preferredCutlery, setPreferredCutlery] = useState<
    "forks" | "chopsticks" | "none"
  >("none");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const existingProfile = (profileData?.userProfiles?.[0] as UserProfile) || null;
  const isNewUser = !existingProfile;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  // Load existing profile data
  useEffect(() => {
    if (existingProfile) {
      setFirstName(existingProfile.firstName || "");
      setLastName(existingProfile.lastName || "");
      setPreferredCutlery(existingProfile.preferredCutlery || "none");
    }
  }, [existingProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);

    try {
      const profileId = existingProfile?.id || id();
      const now = Date.now();

      await db.transact([
        db.tx.userProfiles[profileId].update({
          userId: user.id,
          email: user.email || "",
          firstName,
          lastName,
          preferredCutlery,
          isAdmin: existingProfile?.isAdmin || false, // Preserve admin status or default to false
          createdAt: existingProfile?.createdAt || now,
          updatedAt: now,
        }),
      ]);

      toast.success(
        isNewUser ? "Profilo creato con successo!" : "Profilo aggiornato!"
      );

      // Redirect to menu after profile creation/update
      router.push("/");
    } catch (error) {
      console.error("Failed to save profile:", error);
      toast.error("Impossibile salvare il profilo. Riprova.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isMounted || authLoading || profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-neon-red/30 border-t-neon-red" />
          <div className="uppercase tracking-widest text-ink-muted">Caricamento...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const cutleryRow = (checked: boolean) =>
    `flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-all ${
      checked
        ? "border-neon-red/60 bg-neon-red/10 text-ink"
        : "border-border bg-surface-raised text-ink-muted hover:border-neon-red/40"
    }`;

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface/80 p-8 shadow-neon-red backdrop-blur-md">
        <span
          className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 select-none font-brush text-6xl text-neon-red/10"
          aria-hidden="true"
        >
          客
        </span>
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full border border-neon-red/60 bg-neon-red/10 text-neon-red shadow-neon-red">
            <User size={32} />
          </div>
          <h1 className="font-display text-3xl uppercase tracking-wide text-neon-red neon-text neon-red-text">
            {isNewUser ? "Completa il Profilo" : "Il Tuo Profilo"}
          </h1>
          <p className="mt-2 text-ink-muted">
            {isNewUser
              ? "Inserisci i tuoi dati per continuare"
              : "Modifica le tue informazioni"}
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
            <p className="mb-3 text-xs text-ink-muted">
              Questa preferenza verrà usata come default quando ordini, ma potrai
              cambiarla per ogni ordine.
            </p>
            <div className="space-y-2">
              <label className={cutleryRow(preferredCutlery === "none")}>
                <input
                  type="radio"
                  name="cutlery"
                  value="none"
                  checked={preferredCutlery === "none"}
                  onChange={() => setPreferredCutlery("none")}
                  className="h-4 w-4 accent-neon-red"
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
                  className="h-4 w-4 accent-neon-red"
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
                  className="h-4 w-4 accent-neon-red"
                />
                <span>Bacchette</span>
              </label>
            </div>
          </div>

          <Button type="submit" fullWidth loading={isSubmitting}>
            <Save size={20} />
            {isSubmitting
              ? "Salvataggio..."
              : isNewUser
                ? "Crea Profilo"
                : "Salva Modifiche"}
          </Button>
        </form>

        {!isNewUser && (
          <button
            onClick={() => router.push("/")}
            className="mt-4 flex w-full items-center justify-center gap-2 text-sm text-ink-muted transition-colors hover:text-neon-red"
          >
            <ArrowLeft size={16} />
            Torna al Menu
          </button>
        )}
      </div>
    </div>
  );
}

