"use client";

import React, { useState, useEffect } from "react";
import { AdminOrderList } from "@/components/AdminOrderList";
import { db, id } from "@/lib/instant";
import { Settings, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Toggle } from "@/components/ui/Toggle";
import { Button } from "@/components/ui/Button";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data } = db.useQuery({ systemSettings: {} });
  const [allowAdminRegistration, setAllowAdminRegistration] = useState(false);
  const [allowOrdering, setAllowOrdering] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingOrdering, setIsSavingOrdering] = useState(false);
  const [showRavioliSnow, setShowRavioliSnow] = useState(true);
  const [isSavingRavioli, setIsSavingRavioli] = useState(false);
  const [settingsId, setSettingsId] = useState<string | null>(null);

  // Load current settings
  useEffect(() => {
    if (data?.systemSettings && data.systemSettings.length > 0) {
      const settings = data.systemSettings[0] as any;
      setAllowAdminRegistration(settings.allowAdminRegistration ?? false);
      setAllowOrdering(settings.allowOrdering ?? true);
      setShowRavioliSnow(settings.showRavioliSnow ?? true);
      setSettingsId(settings.id);
    }
  }, [data]);

  const handleToggleAdminRegistration = async () => {
    setIsSaving(true);
    const newValue = !allowAdminRegistration;

    try {
      // If no settings exist yet, create with a new UUID
      const targetId = settingsId || id();

      await db.transact([
        db.tx.systemSettings[targetId].update({
          allowAdminRegistration: newValue,
          allowOrdering: allowOrdering,
          showRavioliSnow: showRavioliSnow,
          updatedAt: Date.now(),
        }),
      ]);

      // Update local state
      if (!settingsId) {
        setSettingsId(targetId);
      }
      setAllowAdminRegistration(newValue);

      toast.success(
        newValue
          ? "Registrazione admin abilitata"
          : "Registrazione admin disabilitata"
      );
    } catch (err) {
      console.error("Failed to update settings:", err);
      toast.error("Impossibile aggiornare le impostazioni. Riprova.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleOrdering = async () => {
    setIsSavingOrdering(true);
    const newValue = !allowOrdering;

    try {
      // If no settings exist yet, create with a new UUID
      const targetId = settingsId || id();

      await db.transact([
        db.tx.systemSettings[targetId].update({
          allowAdminRegistration: allowAdminRegistration,
          allowOrdering: newValue,
          showRavioliSnow: showRavioliSnow,
          updatedAt: Date.now(),
        }),
      ]);

      // Update local state
      if (!settingsId) {
        setSettingsId(targetId);
      }
      setAllowOrdering(newValue);

      toast.success(
        newValue
          ? "Ordinazioni abilitate"
          : "Ordinazioni disabilitate"
      );
    } catch (err) {
      console.error("Failed to update settings:", err);
      toast.error("Impossibile aggiornare le impostazioni. Riprova.");
    } finally {
      setIsSavingOrdering(false);
    }
  };

  const handleToggleRavioliSnow = async () => {
    setIsSavingRavioli(true);
    const newValue = !showRavioliSnow;

    try {
      if (settingsId) {
        // Only this field and the timestamp change
        await db.transact([
          db.tx.systemSettings[settingsId].update({
            showRavioliSnow: newValue,
            updatedAt: Date.now(),
          }),
        ]);
      } else {
        // No settings record yet: create it with the current values of the other fields
        const targetId = id();
        await db.transact([
          db.tx.systemSettings[targetId].update({
            allowAdminRegistration: allowAdminRegistration,
            allowOrdering: allowOrdering,
            showRavioliSnow: newValue,
            updatedAt: Date.now(),
          }),
        ]);
        setSettingsId(targetId);
      }

      setShowRavioliSnow(newValue);

      toast.success(
        newValue
          ? "Pioggia di ravioli abilitata"
          : "Pioggia di ravioli disabilitata"
      );
    } catch (err) {
      console.error("Failed to update settings:", err);
      toast.error("Impossibile aggiornare le impostazioni. Riprova.");
    } finally {
      setIsSavingRavioli(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl uppercase tracking-wide text-ink sm:text-4xl">Dashboard Amministratore</h1>
        <p className="mt-1 text-ink-muted">
          Consolida gli ordini di oggi per facilitare l&apos;ordinazione
        </p>
      </div>

      {/* System Settings */}
      <div className="mb-6 rounded-xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center gap-2">
          <Settings size={24} className="text-gold" />
          <h2 className="font-display text-xl uppercase tracking-wide text-ink">Impostazioni di Sistema</h2>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-semibold text-ink">
              Consenti Registrazione Admin
            </h3>
            <p className="text-sm text-ink-muted">
              Abilita o disabilita la pagina per creare nuovi account admin su{" "}
              <code className="rounded bg-surface-raised px-1 py-0.5 text-gold">/admin/setup</code>
            </p>
          </div>
          <Toggle
            checked={allowAdminRegistration}
            onChange={handleToggleAdminRegistration}
            disabled={isSaving}
            accent="gold"
            label="Consenti Registrazione Admin"
          />
        </div>

        {/* Ordering Toggle */}
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-6">
          <div className="flex-1">
            <h3 className="font-semibold text-ink">
              Consenti Ordinazioni
            </h3>
            <p className="text-sm text-ink-muted">
              Abilita o disabilita le ordinazioni. Quando disabilitato, il menu sarà nascosto e verrà mostrato un messaggio di chiusura.
            </p>
          </div>
          <Toggle
            checked={allowOrdering}
            onChange={handleToggleOrdering}
            disabled={isSavingOrdering}
            accent="jade"
            label="Consenti Ordinazioni"
          />
        </div>

        {/* Ravioli Snow Toggle */}
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-6">
          <div className="flex-1">
            <h3 className="font-semibold text-ink">
              Pioggia di Ravioli
            </h3>
            <p className="text-sm text-ink-muted">
              Mostra una pioggia decorativa di ravioli che cade sul menu e si posa sulle card dei piatti. Quando disabilitata, non viene mostrata a nessun visitatore.
            </p>
          </div>
          <Toggle
            checked={showRavioliSnow}
            onChange={handleToggleRavioliSnow}
            disabled={isSavingRavioli}
            accent="red"
            label="Pioggia di Ravioli"
          />
        </div>

        {/* Create New Admin Button */}
        <div className="mt-6 border-t border-border pt-6">
          <Button
            variant="gold"
            onClick={() => router.push("/admin/setup")}
            disabled={!allowAdminRegistration}
          >
            <UserPlus size={20} />
            Crea Nuovo Admin
          </Button>
          {!allowAdminRegistration && (
            <p className="mt-2 text-sm text-ink-muted">
              Abilita la registrazione admin sopra per creare nuovi account admin
            </p>
          )}
        </div>
      </div>

      <AdminOrderList />
    </div>
  );
}
