"use client";

import React from "react";
import { Field, Input } from "./ui/Input";

interface CartCheckoutFieldsProps {
  customerName: string;
  onCustomerNameChange: (value: string) => void;
  nameError: string | null;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
  forks: boolean;
  chopsticks: boolean;
  onCutleryChange: (cutlery: "forks" | "chopsticks", checked: boolean) => void;
  /**
   * While an order is sending. Fields stay focusable (read-only, aria-disabled)
   * so keyboard focus is not dropped; edits are ignored.
   */
  sending: boolean;
}

const NAME_ERROR_ID = "customerName-error";

const cutleryRow = (checked: boolean, sending: boolean) =>
  `flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md border p-3 transition-all ${
    checked
      ? "border-neon-red/60 bg-neon-red/10 text-ink"
      : "border-border bg-surface-raised text-ink-muted hover:border-neon-red/40"
  } ${sending ? "pointer-events-none opacity-60" : ""}`;

/** Name and cutlery inside the tray, prefilled from the profile. */
export const CartCheckoutFields: React.FC<CartCheckoutFieldsProps> = ({
  customerName,
  onCustomerNameChange,
  nameError,
  nameInputRef,
  forks,
  chopsticks,
  onCutleryChange,
  sending,
}) => (
  <div className="space-y-4 border-t border-border pt-4">
    <Field label="Il tuo nome" htmlFor="customerName" sentenceCase>
      <Input
        ref={nameInputRef}
        type="text"
        id="customerName"
        name="customerName"
        autoComplete="name"
        value={customerName}
        onChange={(e) => onCustomerNameChange(e.target.value)}
        onFocus={(e) => {
          // The phone keyboard rises over the field: once it has, bring the field back into view
          const field = e.currentTarget;
          window.setTimeout(
            () => field.scrollIntoView({ block: "nearest" }),
            300
          );
        }}
        required
        readOnly={sending}
        aria-readonly={sending || undefined}
        placeholder="Inserisci il tuo nome"
        aria-invalid={nameError ? true : undefined}
        aria-describedby={nameError ? NAME_ERROR_ID : undefined}
        className={nameError ? "ring-2 ring-neon-red/40" : ""}
      />
      {nameError && (
        <p id={NAME_ERROR_ID} className="text-sm text-neon-red">
          {nameError}
        </p>
      )}
    </Field>

    <fieldset className="min-w-0">
      <legend className="mb-2 block text-sm font-medium text-ink-muted">
        Posate
      </legend>
      {/* Two columns while both fit, one under the other when they do not */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2">
        <label className={cutleryRow(forks, sending)}>
          <input
            type="checkbox"
            checked={forks}
            onChange={(e) => onCutleryChange("forks", e.target.checked)}
            aria-disabled={sending || undefined}
            className="h-4 w-4 accent-neon-red"
          />
          <span className="text-sm">Forchetta</span>
        </label>
        <label className={cutleryRow(chopsticks, sending)}>
          <input
            type="checkbox"
            checked={chopsticks}
            onChange={(e) => onCutleryChange("chopsticks", e.target.checked)}
            aria-disabled={sending || undefined}
            className="h-4 w-4 accent-neon-red"
          />
          <span className="text-sm">Bacchette</span>
        </label>
      </div>
    </fieldset>
  </div>
);
