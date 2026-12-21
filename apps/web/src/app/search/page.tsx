"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams, useRouter } from "next/navigation";
import { List, Map as MapIcon, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import { Header } from "@/components/Header";
import { ListingCard, ListingCardSkeleton } from "@/components/ListingCard";
import { FilterModal, EMPTY_FILTERS, type FilterState } from "@/components/FilterModal";
import { apiRequest } from "@/lib/api";
import type { Listing } from "@/lib/types";
import { cn } from "@/lib/format";

const ListingMap = dynamic(
  () => import("@/components/ListingMap").then((m) => m.ListingMap),
  { ssr: false, loading: () => <div className="h-full w-full skeleton" /> }
);

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [filterOpen, setFilterOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>(() => ({
    ...EMPTY_FILTERS,
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sort: searchParams.get("sort") || "recommended",
  }));

  const location = searchParams.get("location") || "";
  const category = searchParams.get("category") || "";
  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";
  const guests = searchParams.get("guests") || "";

  const fetchResults = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("limit", "40");
    if (location) params.set("location", location);
    if (category && category !== "Icons") params.set("category", category);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.roomType !== "Any type") params.set("roomType", filters.roomType);
    if (filters.propertyType !== "ANY") params.set("propertyType", filters.propertyType);
    if (filters.bedrooms > 0) params.set("bedrooms", String(filters.bedrooms));
    if (filters.beds > 0) params.set("beds", String(filters.beds));
    if (filters.bathrooms > 0) params.set("bathrooms", String(filters.bathrooms));
    if (filters.amenities.length > 0) params.set("amenities", filters.amenities.join(","));
    if (filters.instantBook) params.set("instantBook", "true");
    if (filters.guestFavourite) params.set("guestFavourite", "true");
    if (filters.sort) params.set("sort", filters.sort);

    try {
      const { data } = await apiRequest<Listing[]>(`/listings?${params.toString()}`);
      setListings(data);
    } finally {
      setLoading(false);
    }
  }, [location, category, checkIn, checkOut, guests, filters]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white">
      <Header compact />

      {/* Sub Toolbar */}
      <div className="flex items-center justify-between gap-4 border-b border-[#EBEBEB] px-4 sm:px-6 lg:px-8 py-3 bg-white shrink-0">
        <div className="text-sm font-semibold text-[#222222] truncate">
          {loading ? "Searching stays..." : `${listings.length} stay${listings.length === 1 ? "" : "s"}`}
          {location ? ` in ${location}` : category ? ` · ${category}` : " across India"}
          {checkIn && checkOut ? ` · ${checkIn.slice(5)} to ${checkOut.slice(5)}` : ""}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[#DDDDDD] px-3 py-1.5 text-xs font-semibold">
            <ArrowUpDown className="h-3.5 w-3.5 text-[#717171]" />
            <select
              value={filters.sort}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="recommended">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>

          <button
            onClick={() => setFilterOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-[#DDDDDD] px-3.5 py-2 text-xs font-semibold hover:border-[#222222]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
          </button>

          {(location || category) && (
            <button
              onClick={() => router.push("/search")}
              className="hidden md:inline text-xs font-semibold underline text-[#717171] hover:text-[#222222]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Split Screen Content */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Left Scrollable Listing Grid */}
        <div
          className={cn(
            "w-full lg:w-[58%] xl:w-[55%] overflow-y-auto px-4 sm:px-6 lg:px-8 py-6",
            mobileView === "map" && "hidden lg:block"
          )}
        >
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-9">
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-lg font-semibold mb-2">No homes match these filters</p>
              <p className="text-sm text-[#717171] mb-5">Try widening your price range or clearing your destination.</p>
              <button
                onClick={() => {
                  setFilters(EMPTY_FILTERS);
                  router.push("/search");
                }}
                className="rounded-xl border border-[#222222] px-5 py-2.5 text-sm font-semibold hover:bg-[#F7F7F7]"
              >
                Show all stays
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-9 pb-16">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onHover={setHoveredId}
                  highlighted={hoveredId === listing.id}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Interactive Leaflet Price-Pill Map */}
        <div
          className={cn(
            "w-full lg:w-[42%] xl:w-[45%] h-full border-l border-[#EBEBEB]",
            mobileView === "list" && "hidden lg:block"
          )}
        >
          <ListingMap listings={listings} hoveredId={hoveredId} />
        </div>

        {/* Mobile Floating List / Map Toggle */}
        <button
          onClick={() => setMobileView((v) => (v === "list" ? "map" : "list"))}
          className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[500] flex items-center gap-2 rounded-full bg-[#222222] px-5 py-3 text-sm font-semibold text-white shadow-xl"
        >
          {mobileView === "list" ? (
            <>
              <span>Map</span>
              <MapIcon className="h-4 w-4" />
            </>
          ) : (
            <>
              <span>List</span>
              <List className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      <FilterModal
        open={filterOpen}
        initial={filters}
        onClose={() => setFilterOpen(false)}
        onApply={setFilters}
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-white" />}>
      <SearchContent />
    </Suspense>
  );
}
