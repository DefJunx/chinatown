import React from "react";

/** Placeholders in the shape of the tab row and the dish rows, shown while the menu loads. */
export function MenuSkeleton() {
  return (
    <div role="status" className="pb-32">
      <span className="sr-only">Caricamento del menu...</span>
      <div aria-hidden="true" className="border-b border-border">
        <div className="container mx-auto flex h-11 items-center gap-4 overflow-hidden px-4">
          {Array.from({ length: 6 }, (_, index) => (
            <span
              key={index}
              className="h-4 w-20 shrink-0 rounded bg-surface-raised"
            />
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="container mx-auto px-4 pt-8">
        <span className="mb-5 block h-7 w-48 rounded bg-surface-raised" />
        <ul>
          {Array.from({ length: 6 }, (_, index) => (
            <li
              key={index}
              className="flex min-h-[72px] items-center gap-3 border-b border-border px-3 py-2"
            >
              <span className="size-14 shrink-0 rounded-xl bg-surface-raised" />
              <div className="flex-1 space-y-2">
                <span className="block h-4 w-3/4 rounded bg-surface-raised" />
                <span className="block h-3 w-12 rounded bg-surface-raised" />
              </div>
              <span className="size-11 shrink-0 rounded-full bg-surface-raised" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
