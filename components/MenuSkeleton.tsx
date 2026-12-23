import React from "react";

/**
 * Placeholders in the shape of the menu at each width: the tab row and the dish rows (two columns from 1024px).
 * The order column beside them is OrderColumnSkeleton, given by the layout.
 */
export function MenuSkeleton() {
  return (
    <div role="status" className="pb-32 lg:pb-8">
      <span className="sr-only">Caricamento del menu...</span>
      <div aria-hidden="true" className="border-b border-border">
        <div className="container mx-auto flex h-11 items-center gap-4 overflow-hidden px-4 lg:px-0">
          {Array.from({ length: 6 }, (_, index) => (
            <span
              key={index}
              className="h-4 w-20 shrink-0 rounded bg-surface-raised"
            />
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="container mx-auto px-4 pt-8 lg:px-0">
        <span className="mb-5 block h-7 w-48 rounded bg-surface-raised" />
        <ul className="lg:grid lg:grid-cols-2 lg:gap-x-8">
          {Array.from({ length: 6 }, (_, index) => (
            <li
              key={index}
              className="flex min-h-[72px] items-center gap-3 border-b border-border px-4 py-2 sm:px-0"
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

/** The order column's placeholder from 1024px, where the menu's loading shell shows it beside the list. */
export function OrderColumnSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mt-4 hidden w-80 shrink-0 self-start rounded-xl bg-surface-raised p-4 lg:block xl:w-[360px]"
    >
      <span className="mb-5 block h-7 w-40 rounded bg-bg" />
      <span className="block h-4 w-3/4 rounded bg-bg" />
    </div>
  );
}
