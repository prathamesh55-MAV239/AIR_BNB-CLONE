"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Map, Compass } from "lucide-react";
import { Header } from "@/components/Header";
import { CategoryBar } from "@/components/CategoryBar";
import { FilterModal, EMPTY_FILTERS, type FilterState } from "@/components/FilterModal";
import { ListingCard, ListingCardSkeleton } from "@/components/ListingCard";
import { Footer } from "@/components/Footer";
import { apiRequest } from "@/lib/api";
import type { Listing } from "@/lib/types";

function HomeContent() {
  const [activeCategory, setActiveCategory] = useState("Icons");
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const activeFilterCount =
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0) +
    (filters.roomType !== "Any type" ? 1 : 0) +
    (filters.propertyType !== "ANY" ? 1 : 0) +
    (filters.bedrooms > 0 ? 1 : 0) +
    (filters.beds > 0 ? 1 : 0) +
    (filters.bathrooms > 0 ? 1 : 0) +
    filters.amenities.length +
    (filters.instantBook ? 1 : 0) +
    (filters.guestFavourite ? 1 : 0);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    params.set("limit", "24");
    if (activeCategory && activeCategory !== "Icons") params.set("category", activeCategory);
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

    try {
      const { data } = await apiRequest<Listing[]>(`/listings?${params.toString()}`);
      setListings(data);
    } catch (err) {
      setError((err as Error).message || "Could not load stays");
    } finally {
      setLoading(false);
    }
  }, [activeCategory, filters]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <CategoryBar
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        onOpenFilters={() => setFilterOpen(true)}
        activeFilterCount={activeFilterCount}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 lg:px-10 pt-6 pb-20">
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-10 text-center">
            <p className="font-semibold text-rose-700 mb-2">Unable to reach the API server</p>
            <p className="text-sm text-rose-600 mb-4">{error}</p>
            <button
              onClick={fetchListings}
              className="rounded-xl bg-[#222222] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {Array.from({ length: 12 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F7F7]">
              <Compass className="h-7 w-7 text-[#717171]" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No exact matches</h2>
            <p className="text-sm text-[#717171] mb-6">
              Try removing some filters or exploring another category across India.
            </p>
            <button
              onClick={() => {
                setActiveCategory("Icons");
                setFilters(EMPTY_FILTERS);
              }}
              className="rounded-xl border border-[#222222] px-5 py-2.5 text-sm font-semibold hover:bg-[#F7F7F7]"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </main>

      {/* Signature Airbnb Floating "Show map" Pill */}
      <Link
        href={`/search${activeCategory !== "Icons" ? `?category=${encodeURIComponent(activeCategory)}` : ""}`}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full bg-[#222222] px-5 py-3.5 text-sm font-semibold text-white shadow-xl hover:scale-105 hover:bg-black transition"
      >
        <span>Show map</span>
        <Map className="h-4 w-4" />
      </Link>

      <FilterModal
        open={filterOpen}
        initial={filters}
        onClose={() => setFilterOpen(false)}
        onApply={setFilters}
      />

      <Footer />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <HomeContent />
    </Suspense>
  );
}
