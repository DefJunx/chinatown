"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useTrackHeight } from "@/lib/use-track-height";
import { REDUCED_MOTION_QUERY } from "@/lib/use-media-query";

interface SearchBarProps {
  /** What the field shows. The parent decides when the filter applies. */
  query: string;
  onQueryChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  categories: string[];
}

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  onQueryChange,
  selectedCategory,
  onCategoryChange,
  categories,
}) => {
  const [barEl, setBarEl] = useState<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  // The bar's height feeds the scroll padding, so anchors land below it
  useTrackHeight(barEl, "--sticky-bar");

  // Fading hints at either end of the chip row, shown only where more chips are hidden
  const updateEdges = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const maxScroll = row.scrollWidth - row.clientWidth;
    setEdges({
      start: row.scrollLeft > 1,
      end: row.scrollLeft < maxScroll - 1,
    });
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    observer.observe(row);
    return () => observer.disconnect();
  }, [updateEdges, categories]);

  // Keep the selected chip visible in the row. Only the row scrolls, never the page.
  useEffect(() => {
    const row = rowRef.current;
    const chip = row?.querySelector<HTMLElement>("[data-active='true']");
    if (!row || !chip) return;
    const left = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    row.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [selectedCategory]);

  // Focus goes back to the field, so the next search can start at once
  const clearSearch = () => {
    inputRef.current?.focus();
    onQueryChange("");
  };

  const pill = (active: boolean) =>
    `flex h-10 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm font-medium uppercase tracking-wide transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red ${
      active
        ? "border-neon-red bg-neon-red/10 text-neon-red shadow-neon-red"
        : "border-border bg-surface-raised text-ink-muted hover:border-neon-red/40 hover:text-ink"
    }`;

  // The bar's own background and hairline span the viewport through its ::before;
  // the content stays in the page container. The chip row's negative margins and
  // padding leave room for the active chip's glow inside the sticky bar.
  return (
    <div
      ref={setBarEl}
      data-filter-bar
      className="sticky top-[var(--sticky-header,0px)] z-20 pb-1 pt-1.5 before:pointer-events-none before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-[100vw] before:-translate-x-1/2 before:border-b before:border-border before:bg-bg/95 before:backdrop-blur-md before:content-['']"
    >
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
        {/* Search Input */}
        <div className="relative sm:w-64 sm:shrink-0">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 transform text-ink-muted transition-colors"
            size={20}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            aria-label="Cerca piatti"
            placeholder="Cerca piatti..."
            className={`h-10 w-full rounded-md border border-border bg-surface-raised py-0 pl-10 text-ink placeholder:text-ink-muted transition-all focus:border-neon-red focus:outline-none focus:ring-2 focus:ring-neon-red/40 ${
              query ? "pr-10" : "pr-4"
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Cancella ricerca"
              className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-r-md text-ink-muted transition-colors hover:text-neon-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-neon-red"
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category Filter: one row that scrolls sideways */}
        <div className="relative min-w-0 flex-1">
          <div
            ref={rowRef}
            role="group"
            aria-label="Categorie"
            onScroll={updateEdges}
            className="relative -mx-3 -my-1.5 flex gap-2 overflow-x-auto px-3 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              data-active={selectedCategory === "All"}
              aria-pressed={selectedCategory === "All"}
              onClick={() => onCategoryChange("All")}
              className={pill(selectedCategory === "All")}
            >
              Tutti
            </button>
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                data-active={selectedCategory === category}
                aria-pressed={selectedCategory === category}
                onClick={() => onCategoryChange(category)}
                className={pill(selectedCategory === category)}
              >
                {category}
              </button>
            ))}
          </div>
          {edges.start && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-3 w-9 bg-gradient-to-r from-bg to-transparent"
            />
          )}
          {edges.end && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -right-3 w-11 bg-gradient-to-l from-bg to-transparent"
            />
          )}
        </div>
      </div>
    </div>
  );
};
