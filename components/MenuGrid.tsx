"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { DishCard } from "./DishCard";
import { DishPhotoView } from "./DishPhotoView";
import { MenuTabs } from "./MenuTabs";
import { ReorderBlock } from "./ReorderBlock";
import { useCart } from "@/contexts/CartContext";
import { menuData, getAllCategories } from "@/lib/menu-data";
import { searchMenu } from "@/lib/menu-search";
import type { UsualOrder } from "@/lib/reorder";
import type { MenuItem } from "@/types";
import { REDUCED_MOTION_QUERY } from "@/lib/use-media-query";

interface MenuGridProps {
  /** The colleague's usual Order as the page loaded, or null */
  usual: UsualOrder | null;
}

const categoryNames = getAllCategories();

/** Id of a category's section, used by the tab jumps */
const sectionId = (category: string) =>
  `menu-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

const countLabel = (count: number) =>
  count === 0
    ? "Nessun piatto trovato"
    : `${count} ${count === 1 ? "piatto trovato" : "piatti trovati"}`;

export const MenuGrid: React.FC<MenuGridProps> = ({ usual }) => {
  const { items } = useCart();
  // Decided once, as the page loads: the block never appears late or leaves during the visit
  const [usualAtLoad] = useState(() => (items.length === 0 ? usual : null));

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [activeCategory, setActiveCategory] = useState(categoryNames[0]);
  // The dish whose photo is enlarged; one Dish Photo View serves every card
  const [photoItem, setPhotoItem] = useState<MenuItem | null>(null);
  // The results block: the search puts its top right under the tab row
  const resultsRef = useRef<HTMLDivElement>(null);
  // A tab tap pins its tab until the visitor scrolls by hand, so the tabs in between do not flicker
  const pinnedRef = useRef(false);
  // Scroll position when the search opened, restored when it closes
  const savedScrollRef = useRef<number | null>(null);

  // Current tab follows the scroll, except while searching (no tabs then)
  useEffect(() => {
    if (searchOpen) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (pinnedRef.current) return;
      // The sticky header and tab row together: the scroll padding of the page
      const stickyBottom =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop
        ) || 0;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      let current = categoryNames[0];
      if (atBottom) {
        // A short last section can never reach the top of the screen
        current = categoryNames[categoryNames.length - 1];
      } else {
        for (const name of categoryNames) {
          const section = document.getElementById(sectionId(name));
          if (
            section &&
            section.getBoundingClientRect().top <= stickyBottom + 1
          ) {
            current = name;
          }
        }
      }
      setActiveCategory(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [searchOpen]);

  // Any input from the visitor hands the tabs back to the scroll
  useEffect(() => {
    const unpin = () => {
      pinnedRef.current = false;
    };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    for (const event of events) {
      window.addEventListener(event, unpin, { passive: true });
    }
    return () => {
      for (const event of events) {
        window.removeEventListener(event, unpin);
      }
    };
  }, []);

  // Results start right under the search field: on opening and on every query change
  useLayoutEffect(() => {
    if (!searchOpen || !resultsRef.current) return;
    const stickyBottom =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0;
    const top =
      resultsRef.current.getBoundingClientRect().top +
      window.scrollY -
      stickyBottom;
    window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
  }, [searchOpen, query]);

  // Closing the search puts the list back where it was, before the browser paints
  useLayoutEffect(() => {
    if (searchOpen || savedScrollRef.current === null) return;
    window.scrollTo({ top: savedScrollRef.current, behavior: "auto" });
    savedScrollRef.current = null;
  }, [searchOpen]);

  const jumpTo = (category: string) => {
    pinnedRef.current = true;
    setActiveCategory(category);
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    document.getElementById(sectionId(category))?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  };

  const openPhoto = useCallback((item: MenuItem) => setPhotoItem(item), []);
  const closePhoto = useCallback(() => setPhotoItem(null), []);

  const openSearch = () => {
    savedScrollRef.current = window.scrollY;
    setSearchOpen(true);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
    setAnnouncement("");
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    const count = searchMenu(menuData, value).reduce(
      (total, category) => total + category.items.length,
      0
    );
    setAnnouncement(countLabel(count));
  };

  const visible = searchOpen ? searchMenu(menuData, query) : menuData;

  return (
    <div className="pb-8">
      <MenuTabs
        categories={categoryNames}
        activeCategory={activeCategory}
        onSelectCategory={jumpTo}
        searchOpen={searchOpen}
        query={query}
        onQueryChange={changeQuery}
        onOpenSearch={openSearch}
        onCloseSearch={closeSearch}
      />

      <div ref={resultsRef} className="container mx-auto px-4 lg:px-0">
        {/* Hidden while searching, so the results start right under the field */}
        {usualAtLoad && !searchOpen && <ReorderBlock usual={usualAtLoad} />}

        {/* Announces the count while searching, politely */}
        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>

        {visible.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-base text-ink-muted">
              Nessun piatto trovato con i criteri specificati.
            </p>
            <button
              type="button"
              onClick={() => changeQuery("")}
              className="mt-4 flex h-11 items-center justify-center rounded-md border border-neon-red/60 px-5 text-base font-semibold text-neon-red transition-colors hover:bg-neon-red/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red"
            >
              Mostra tutti i piatti
            </button>
          </div>
        ) : (
          visible.map((category) => (
            <section
              key={category.name}
              id={sectionId(category.name)}
              className="pt-8"
            >
              <h2 className="pb-5 font-display text-[28px] uppercase leading-8 tracking-wide text-ink">
                {category.name}
              </h2>
              {/* Two columns of rows from 1024px, read left to right */}
              <ul className="-mx-4 sm:mx-0 lg:grid lg:grid-cols-2 lg:gap-x-8">
                {category.items.map((item) => (
                  <DishCard key={item.id} item={item} onOpenPhoto={openPhoto} />
                ))}
              </ul>
            </section>
          ))
        )}
      </div>

      <DishPhotoView item={photoItem} onClose={closePhoto} />
    </div>
  );
};
