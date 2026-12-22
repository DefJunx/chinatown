"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { SearchBar } from "./SearchBar";
import { DishCard } from "./DishCard";
import { menuData, getAllCategories } from "@/lib/menu-data";
import { REDUCED_MOTION_QUERY } from "@/lib/use-media-query";

export const MenuGrid: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const resultsRef = useRef<HTMLDivElement>(null);
  const lastFilters = useRef({ searchQuery, selectedCategory });

  const categories = getAllCategories();

  // A new category or search while scrolled down: bring the results to the top,
  // just below the sticky header and filter bar. At the top of the page nothing moves.
  useEffect(() => {
    const last = lastFilters.current;
    if (
      last.searchQuery === searchQuery &&
      last.selectedCategory === selectedCategory
    ) {
      return;
    }
    lastFilters.current = { searchQuery, selectedCategory };
    const results = resultsRef.current;
    if (!results) return;
    // Scroll padding is header + filter bar, the height the sticky stack covers
    const stickyBottom =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0;
    const delta = results.getBoundingClientRect().top - stickyBottom;
    if (delta >= -0.5) return;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    window.scrollBy({ top: delta, behavior: reduced ? "auto" : "smooth" });
  }, [searchQuery, selectedCategory]);

  // Filter menu items based on search and category
  const filteredMenuData = useMemo(() => {
    return menuData
      .map((category) => {
        // Filter by category
        if (selectedCategory !== "All" && category.name !== selectedCategory) {
          return null;
        }

        // Filter items by search query
        const filteredItems = category.items.filter((item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

        if (filteredItems.length === 0) {
          return null;
        }

        return {
          ...category,
          items: filteredItems,
        };
      })
      .filter(Boolean);
  }, [searchQuery, selectedCategory]);

  return (
    <div>
      <SearchBar
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        categories={categories}
      />

      <div ref={resultsRef} className="pt-6">
        {filteredMenuData.length === 0 ? (
          <div className="py-12 text-center animate-fade-in">
            <p className="text-lg text-ink-muted">
              Nessun piatto trovato con i criteri specificati.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {filteredMenuData.map((category, categoryIndex) => (
              <div
                key={category!.name}
                className="animate-fade-in-up"
                style={{ animationDelay: `${categoryIndex * 100}ms` }}
              >
                <h2 className="mb-5 flex items-center gap-3 font-display text-2xl uppercase tracking-wider text-ink sm:text-3xl">
                  <span className="h-2 w-2 rounded-full bg-neon-red shadow-neon-red" />
                  {category!.name}
                  <span className="ml-2 h-px flex-1 bg-gradient-to-r from-neon-red/40 to-transparent" />
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {category!.items.map((item, itemIndex) => (
                    <div
                      key={item.id}
                      style={{ animationDelay: `${(categoryIndex * 100) + (itemIndex * 50)}ms` }}
                    >
                      <DishCard item={item} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
