"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/instant";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";

export default function AdminLoginPage() {
  const router = useRouter();
  const { isLoading, user, error } = db.useAuth();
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
    if (!isLoading && user) {
      router.push("/admin/dashboard");
    }
  }, [isLoading, user, router]);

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
      router.push("/admin/dashboard");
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
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gold/30 border-t-gold" />
          <div className="uppercase tracking-widest text-ink-muted">Caricamento...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface/80 p-8 shadow-neon-gold backdrop-blur-md">
        <span
          className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 select-none font-brush text-6xl text-gold/10"
          aria-hidden="true"
        >
          管
        </span>
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full border border-gold/60 bg-gold/10 text-gold shadow-neon-gold">
            <LogIn size={32} />
          </div>
          <h1 className="font-display text-3xl uppercase tracking-wide text-gold neon-text neon-gold-text">
            Accesso Amministratore
          </h1>
          <p className="mt-2 text-ink-muted">Accedi per gestire gli ordini</p>
        </div>

        {loginError && (
          <div className="mb-4 rounded-md border border-neon-red/40 bg-neon-red/10 px-4 py-3 text-neon-red">
            {loginError}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-md border border-neon-red/40 bg-neon-red/10 px-4 py-3 text-neon-red">
            {error.message}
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
                placeholder="admin@example.com"
              />
            </Field>

            <Button type="submit" variant="gold" fullWidth loading={isSubmitting}>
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

            <Button type="submit" variant="gold" fullWidth loading={isSubmitting}>
              {isSubmitting ? "Verifica in corso..." : "Verifica Codice"}
            </Button>

            <button
              type="button"
              onClick={() => {
                setCodeSent(false);
                setCode("");
                setLoginError("");
              }}
              className="w-full text-sm text-ink-muted transition-colors hover:text-gold"
            >
              ← Torna all&apos;inserimento email
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-sm text-ink-muted">
          <p>Prima volta? Inserisci la tua email sopra per creare un account.</p>
        </div>
      </div>
    </div>
  );
}
