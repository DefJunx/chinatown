"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useTrackHeight } from "@/lib/use-track-height";
import { REDUCED_MOTION_QUERY } from "@/lib/use-media-query";

interface MenuTabsProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchOpen: boolean;
  query: string;
  onQueryChange: (query: string) => void;
  onOpenSearch: () => void;
  onCloseSearch: () => void;
}

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red";

/**
 * The sticky row under the header: category tabs, or the search field in their
 * place. Tabs jump to their section; the parent keeps the active one current.
 */
export const MenuTabs: React.FC<MenuTabsProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
  searchOpen,
  query,
  onQueryChange,
  onOpenSearch,
  onCloseSearch,
}) => {
  const [barEl, setBarEl] = useState<HTMLDivElement | null>(null);
  // The bar's height feeds the scroll padding, so section headings land below it
  useTrackHeight(barEl, "--sticky-bar");
  const tabRowRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  // Set when the search is closed by hand, so focus goes back to its button
  const returnFocusRef = useRef(false);

  // Keep the active tab in view. Only the tab row scrolls, never the page.
  useEffect(() => {
    const row = tabRowRef.current;
    const tab = row?.querySelector<HTMLElement>("[aria-current='true']");
    if (!row || !tab) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    row.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [activeCategory, searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus({ preventScroll: true });
    } else if (returnFocusRef.current) {
      returnFocusRef.current = false;
      searchButtonRef.current?.focus({ preventScroll: true });
    }
  }, [searchOpen]);

  const closeSearch = () => {
    returnFocusRef.current = true;
    onCloseSearch();
  };

  return (
    // From 1024px the strip at the left hides the red edges of rows scrolling under the bar
    <div
      ref={setBarEl}
      className="sticky top-[var(--sticky-header,0px)] z-20 border-b border-border bg-bg lg:before:absolute lg:before:inset-y-0 lg:before:-left-4 lg:before:w-4 lg:before:bg-bg lg:before:content-['']"
    >
      <div className="container mx-auto flex h-11 items-center gap-2 px-4 lg:px-0">
        {searchOpen ? (
          <div role="search" className="flex min-w-0 flex-1 items-center gap-1">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                size={18}
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") closeSearch();
                }}
                aria-label="Cerca piatti"
                placeholder="Cerca piatti..."
                className={`h-10 w-full rounded-md border border-border bg-surface-raised pl-10 text-base text-ink transition-colors placeholder:text-ink-muted focus:border-neon-red focus:outline-none focus:ring-2 focus:ring-neon-red/40 ${
                  query ? "pr-10" : "pr-3"
                }`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    onQueryChange("");
                    inputRef.current?.focus({ preventScroll: true });
                  }}
                  aria-label="Cancella ricerca"
                  className={`absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-r-md text-ink-muted transition-colors hover:text-neon-red ${focusRing}`}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={closeSearch}
              className={`flex h-11 shrink-0 items-center rounded-md px-2 text-base font-semibold text-ink transition-colors hover:text-neon-red ${focusRing}`}
            >
              Chiudi
            </button>
          </div>
        ) : (
          <>
            {/* The tabs' own padding starts the first label at the 16px edge; the nav scrolls sideways */}
            <nav
              ref={tabRowRef}
              aria-label="Categorie"
              className="relative -ml-3 flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {categories.map((category) => {
                const active = category === activeCategory;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => onSelectCategory(category)}
                    className={`relative flex h-11 shrink-0 items-center whitespace-nowrap px-3 text-[15px] font-semibold transition-colors ${
                      active
                        ? "text-neon-red after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-neon-red after:content-['']"
                        : "text-ink-muted hover:text-ink"
                    } ${focusRing}`}
                  >
                    {category}
                  </button>
                );
              })}
            </nav>
            <button
              ref={searchButtonRef}
              type="button"
              onClick={onOpenSearch}
              aria-label="Cerca piatti"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink transition-colors hover:text-neon-red lg:-mr-3 ${focusRing}`}
            >
              <Search size={20} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
