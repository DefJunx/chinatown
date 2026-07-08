"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/instant";
import { UserPlus, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";

export default function AdminSetupPage() {
  const router = useRouter();
  const { data, isLoading } = db.useQuery({ systemSettings: {} });
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isRegistrationAllowed, setIsRegistrationAllowed] = useState(true);

  // Check if admin registration is allowed
  useEffect(() => {
    if (data?.systemSettings && data.systemSettings.length > 0) {
      const settings = data.systemSettings[0] as any;
      setIsRegistrationAllowed(settings.allowAdminRegistration ?? true);
    }
  }, [data]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gold/30 border-t-gold" />
          <div className="uppercase tracking-widest text-ink-muted">Caricamento...</div>
        </div>
      </div>
    );
  }

  // Show access denied if registration is disabled
  if (!isRegistrationAllowed) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface/80 p-8 shadow-neon-red backdrop-blur-md">
          <div className="mb-4 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-neon-red/60 bg-neon-red/10 text-neon-red shadow-neon-red">
              <AlertTriangle size={40} />
            </div>
          </div>
          <h2 className="mb-2 text-center font-display text-2xl uppercase tracking-wide text-neon-red neon-text neon-red-text">
            Registrazione Disabilitata
          </h2>
          <p className="mb-6 text-center text-ink-muted">
            La registrazione admin è attualmente disabilitata. Contatta un
            amministratore esistente per abilitarla.
          </p>
          <Button variant="neon" fullWidth onClick={() => router.push("/admin/login")}>
            Vai al Login
          </Button>
        </div>
      </div>
    );
  }

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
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
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await db.auth.signInWithMagicCode({ email, code });
      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/dashboard");
      }, 2000);
    } catch (err: unknown) {
      console.error("Verify code error:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Codice non valido. Controlla e riprova.";
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface/80 p-8 text-center shadow-neon-jade backdrop-blur-md">
          <div className="mb-4 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-jade text-5xl font-bold text-bg shadow-neon-jade animate-scale-in">
              ✓
            </div>
          </div>
          <h2 className="mb-2 font-display text-2xl uppercase tracking-wide text-jade neon-text neon-jade-text">
            Account Creato!
          </h2>
          <p className="text-ink-muted">Reindirizzamento alla dashboard...</p>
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
          设
        </span>
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full border border-gold/60 bg-gold/10 text-gold shadow-neon-gold">
            <UserPlus size={32} />
          </div>
          <h1 className="font-display text-3xl uppercase tracking-wide text-gold neon-text neon-gold-text">
            Crea Account Admin
          </h1>
          <p className="mt-2 text-ink-muted">Configura il tuo primo account admin</p>
        </div>

        <div className="mb-6 rounded-md border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-gold">
          <strong>Nota:</strong> Questa è una pagina di configurazione una tantum. Dopo aver creato
          il tuo account, considera di rimuovere questa pagina per sicurezza.
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-neon-red/40 bg-neon-red/10 px-4 py-3 text-neon-red">
            {error}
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
              {isSubmitting ? "Verifica in corso..." : "Verifica e Crea Account"}
            </Button>

            <button
              type="button"
              onClick={() => {
                setCodeSent(false);
                setCode("");
                setError("");
              }}
              className="w-full text-sm text-ink-muted transition-colors hover:text-gold"
            >
              ← Torna all&apos;inserimento email
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-sm text-ink-muted">
          <p>Hai già un account?</p>
          <a
            href="/admin/login"
            className="font-medium text-gold transition-colors hover:neon-text hover:neon-gold-text"
          >
            Accedi invece
          </a>
        </div>
      </div>
    </div>
  );
}
