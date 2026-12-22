"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useTrackHeight } from "@/lib/use-track-height";
import { REDUCED_MOTION_QUERY } from "@/lib/use-media-query";

interface SearchBarProps {
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  categories: string[];
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [barEl, setBarEl] = useState<HTMLDivElement | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  // The bar's height feeds the scroll padding, so anchors land below it
  useTrackHeight(barEl, "--sticky-bar");

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, onSearchChange]);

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

  const pill = (active: boolean) =>
    `shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium uppercase tracking-wide transition-all duration-200 hover:scale-105 active:scale-95 ${
      active
        ? "border-neon-red bg-neon-red/15 text-neon-red shadow-neon-red"
        : "border-border bg-surface-raised text-ink-muted hover:border-neon-red/40 hover:text-ink"
    }`;

  return (
    <div
      ref={setBarEl}
      data-filter-bar
      className="sticky top-[var(--sticky-header,0px)] z-20 border-b border-border bg-bg/95 py-2 backdrop-blur-md"
    >
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
        {/* Search Input */}
        <div className="relative sm:w-64 sm:shrink-0">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 transform text-ink-muted transition-colors"
            size={20}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca piatti..."
            className="h-10 w-full rounded-md border border-border bg-surface-raised py-0 pl-10 pr-4 text-ink placeholder:text-ink-muted/60 transition-all focus:border-neon-red focus:outline-none focus:ring-2 focus:ring-neon-red/40"
          />
        </div>

        {/* Category Filter: one row that scrolls sideways */}
        <div className="relative min-w-0 flex-1">
          <div
            ref={rowRef}
            onScroll={updateEdges}
            className="relative -mx-1 -my-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              data-active={selectedCategory === "All"}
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
              className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-bg to-transparent"
            />
          )}
          {edges.end && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-bg to-transparent"
            />
          )}
        </div>
      </div>
    </div>
  );
};
