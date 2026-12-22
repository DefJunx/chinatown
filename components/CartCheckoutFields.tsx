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
  disabled: boolean;
}

const NAME_ERROR_ID = "customerName-error";

const cutleryRow = (checked: boolean) =>
  `flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md border p-3 transition-all ${
    checked
      ? "border-neon-red/60 bg-neon-red/10 text-ink"
      : "border-border bg-surface-raised text-ink-muted hover:border-neon-red/40"
  }`;

/** Name and cutlery inside the cart, prefilled from the profile. */
export const CartCheckoutFields: React.FC<CartCheckoutFieldsProps> = ({
  customerName,
  onCustomerNameChange,
  nameError,
  nameInputRef,
  forks,
  chopsticks,
  onCutleryChange,
  disabled,
}) => (
  <div className="space-y-4 border-t border-border pt-4">
    <Field label="Il Tuo Nome" htmlFor="customerName">
      <Input
        ref={nameInputRef}
        type="text"
        id="customerName"
        name="customerName"
        autoComplete="name"
        value={customerName}
        onChange={(e) => onCustomerNameChange(e.target.value)}
        required
        disabled={disabled}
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

    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-2 block text-sm font-medium uppercase tracking-wide text-ink-muted">
        Posate
      </legend>
      <div className="space-y-2">
        <label className={cutleryRow(forks)}>
          <input
            type="checkbox"
            checked={forks}
            onChange={(e) => onCutleryChange("forks", e.target.checked)}
            className="h-4 w-4 accent-neon-red"
          />
          <span className="text-sm">Forchetta</span>
        </label>
        <label className={cutleryRow(chopsticks)}>
          <input
            type="checkbox"
            checked={chopsticks}
            onChange={(e) => onCutleryChange("chopsticks", e.target.checked)}
            className="h-4 w-4 accent-neon-red"
          />
          <span className="text-sm">Bacchette</span>
        </label>
      </div>
    </fieldset>
  </div>
);
