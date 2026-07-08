"use client";

import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";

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

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, onSearchChange]);

  const pill = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-medium uppercase tracking-wide transition-all duration-200 hover:scale-105 active:scale-95 ${
      active
        ? "border-neon-red bg-neon-red/15 text-neon-red shadow-neon-red"
        : "border-border bg-surface-raised text-ink-muted hover:border-neon-red/40 hover:text-ink"
    }`;

  return (
    <div className="mb-6 rounded-xl border border-border bg-surface p-4 animate-fade-in-up">
      {/* Search Input */}
      <div className="relative mb-4">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 transform text-ink-muted transition-colors"
          size={20}
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cerca piatti..."
          className="w-full rounded-md border border-border bg-surface-raised py-2 pl-10 pr-4 text-ink placeholder:text-ink-muted/60 transition-all focus:border-neon-red focus:outline-none focus:ring-2 focus:ring-neon-red/40"
        />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => onCategoryChange("All")} className={pill(selectedCategory === "All")}>
          Tutti
        </button>
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            className={pill(selectedCategory === category)}
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  );
};
