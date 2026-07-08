"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/instant";
import { User } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";

export default function LoginPage() {
  const router = useRouter();
  const { isLoading, user } = db.useAuth();
  const { data: profileData, isLoading: profileLoading } = db.useQuery(
    user ? { userProfiles: { $: { where: { userId: user.id } } } } : null
  );
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  // Fix hydration error by only rendering after mount
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (!isLoading && !profileLoading && user) {
      const profiles = profileData?.userProfiles || [];
      if (profiles.length === 0) {
        // No profile exists, redirect to profile setup
        router.push("/profile");
      } else {
        // Profile exists, go to menu
        router.push("/");
      }
    }
  }, [isLoading, profileLoading, user, profileData, router]);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsSubmitting(true);

    try {
      await db.auth.sendMagicCode({ email });
      setCodeSent(true);
    } catch (err: unknown) {
      console.error("Send code error:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Impossibile inviare il codice di verifica. Riprova.";
      setLoginError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsSubmitting(true);

    try {
      await db.auth.signInWithMagicCode({ email, code });
      // The useEffect will handle the redirect based on profile existence
    } catch (err: unknown) {
      console.error("Verify code error:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Codice non valido. Controlla e riprova.";
      setLoginError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading during SSR and initial client render
  if (!isMounted || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-neon-red/30 border-t-neon-red" />
          <div className="uppercase tracking-widest text-ink-muted">Caricamento...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface/80 p-8 shadow-neon-red backdrop-blur-md">
        <span
          className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 select-none font-brush text-6xl text-neon-red/10"
          aria-hidden="true"
        >
          迎
        </span>
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full border border-neon-red/60 bg-neon-red/10 text-neon-red shadow-neon-red">
            <User size={32} />
          </div>
          <h1 className="font-display text-3xl uppercase tracking-wide text-neon-red neon-text neon-red-text">
            Accedi
          </h1>
          <p className="mt-2 text-ink-muted">
            Accedi per visualizzare il menu e ordinare
          </p>
        </div>

        {loginError && (
          <div className="mb-4 rounded-md border border-neon-red/40 bg-neon-red/10 px-4 py-3 text-neon-red">
            {loginError}
          </div>
        )}

        {!codeSent ? (
          <form onSubmit={handleSendCode} className="space-y-4">
            <Field label="Email" htmlFor="email">
              <Input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="tua@email.com"
              />
            </Field>

            <Button type="submit" fullWidth loading={isSubmitting}>
              {isSubmitting ? "Invio codice..." : "Invia Codice di Verifica"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div className="mb-4 rounded-md border border-jade/40 bg-jade/10 px-4 py-3 text-jade">
              Controlla la tua email per il codice di verifica.
            </div>

            <Field label="Email" htmlFor="email">
              <Input
                type="email"
                id="email"
                value={email}
                disabled
                className="opacity-60"
              />
            </Field>

            <Field label="Codice di Verifica" htmlFor="code">
              <Input
                type="text"
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                placeholder="Inserisci codice a 6 cifre"
                maxLength={6}
              />
            </Field>

            <Button type="submit" fullWidth loading={isSubmitting}>
              {isSubmitting ? "Verifica in corso..." : "Verifica Codice"}
            </Button>

            <button
              type="button"
              onClick={() => {
                setCodeSent(false);
                setCode("");
                setLoginError("");
              }}
              className="w-full text-sm text-ink-muted transition-colors hover:text-neon-red"
            >
              ← Torna all&apos;inserimento email
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-sm text-ink-muted">
          <p>Prima volta? Inserisci la tua email sopra per creare un account.</p>
        </div>

        <div className="mt-4 border-t border-border pt-4 text-center">
          <Link
            href="/admin/login"
            className="text-sm text-ink-muted transition-colors hover:text-gold"
          >
            Sei un amministratore? Accedi qui
          </Link>
        </div>
      </div>
    </div>
  );
}

