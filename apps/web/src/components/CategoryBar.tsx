"use client";

import React, { useRef } from "react";
import {
  Sparkles,
  Mountain,
  Umbrella,
  Waves,
  Landmark,
  Trees,
  CloudSun,
  Sailboat,
  Gem,
  Palmtree,
  Wheat,
  Armchair,
  Ship,
  Tractor,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/format";
import { useApp } from "./AppProvider";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles,
  mountain: Mountain,
  umbrella: Umbrella,
  waves: Waves,
  landmark: Landmark,
  trees: Trees,
  "cloud-sun": CloudSun,
  "sail-boat": Sailboat,
  gem: Gem,
  palmtree: Palmtree,
  wheat: Wheat,
  armchair: Armchair,
  ship: Ship,
  tractor: Tractor,
};

interface CategoryBarProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  onOpenFilters: () => void;
  activeFilterCount?: number;
}

export function CategoryBar({
  activeCategory,
  onSelectCategory,
  onOpenFilters,
  activeFilterCount = 0,
}: CategoryBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { showTotalWithTaxes, setShowTotalWithTaxes } = useApp();

  function scroll(dir: "left" | "right") {
    scrollRef.current?.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
  }

  return (
    <div className="sticky top-20 md:top-[145px] z-30 border-b border-[#EBEBEB] bg-white/98 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-10 py-3">
        {/* Scroll Left */}
        <button
          onClick={() => scroll("left")}
          aria-label="Scroll left"
          className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DDDDDD] bg-white shadow-sm hover:scale-105 transition"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Scrollable Icon Rail */}
        <div
          ref={scrollRef}
          className="flex flex-1 items-center gap-7 overflow-x-auto no-scrollbar scroll-smooth"
        >
          {CATEGORIES.map((cat) => {
            const Icon = ICON_MAP[cat.icon] ?? Sparkles;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={cn(
                  "group relative flex shrink-0 flex-col items-center gap-1.5 pb-2.5 pt-1 text-xs font-medium transition-colors",
                  isActive
                    ? "text-[#222222] font-semibold"
                    : "text-[#717171] hover:text-[#222222]"
                )}
              >
                <Icon className={cn("h-6 w-6 stroke-[1.6] transition", isActive && "stroke-[2]")} />
                <span className="whitespace-nowrap">{cat.label}</span>
                <span
                  className={cn(
                    "absolute bottom-0 left-0 right-0 h-[2px] rounded-full transition-opacity",
                    isActive ? "bg-[#222222] opacity-100" : "bg-[#DDDDDD] opacity-0 group-hover:opacity-100"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Scroll Right */}
        <button
          onClick={() => scroll("right")}
          aria-label="Scroll right"
          className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DDDDDD] bg-white shadow-sm hover:scale-105 transition"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Filters Trigger */}
        <button
          onClick={onOpenFilters}
          className="interactive-pill relative flex shrink-0 items-center gap-2 rounded-xl border border-[#DDDDDD] bg-white px-4 py-2.5 text-xs font-semibold text-[#222222] hover:border-[#222222]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#222222] text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Display total before taxes toggle (signature Airbnb India widget) */}
        <button
          onClick={() => setShowTotalWithTaxes(!showTotalWithTaxes)}
          className="hidden xl:flex shrink-0 items-center gap-3 rounded-xl border border-[#DDDDDD] bg-white px-4 py-2 text-xs font-semibold text-[#222222] hover:border-[#222222] transition"
        >
          <span>Display total before taxes</span>
          <span
            className={cn(
              "relative inline-flex h-6 w-10 items-center rounded-full transition-colors",
              showTotalWithTaxes ? "bg-[#222222]" : "bg-[#B0B0B0]"
            )}
          >
            <span
              className={cn(
                "inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform",
                showTotalWithTaxes ? "translate-x-[19px]" : "translate-x-[3px]"
              )}
            />
          </span>
        </button>
      </div>
    </div>
  );
}
