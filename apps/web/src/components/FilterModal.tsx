"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { AMENITIES_CATALOG, PROPERTY_TYPES } from "@/lib/constants";
import { cn } from "@/lib/format";

export interface FilterState {
  minPrice: string;
  maxPrice: string;
  roomType: string;
  propertyType: string;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  instantBook: boolean;
  guestFavourite: boolean;
  sort: string;
}

export const EMPTY_FILTERS: FilterState = {
  minPrice: "",
  maxPrice: "",
  roomType: "Any type",
  propertyType: "ANY",
  bedrooms: 0,
  beds: 0,
  bathrooms: 0,
  amenities: [],
  instantBook: false,
  guestFavourite: false,
  sort: "recommended",
};

interface FilterModalProps {
  open: boolean;
  initial: FilterState;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
}

export function FilterModal({ open, initial, onClose, onApply }: FilterModalProps) {
  const [draft, setDraft] = useState<FilterState>(initial);

  if (!open) return null;

  function toggleAmenity(id: string) {
    setDraft((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(id)
        ? prev.amenities.filter((a) => a !== id)
        : [...prev.amenities, id],
    }));
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
      <div className="flex max-h-[88vh] w-full max-w-[740px] flex-col rounded-3xl bg-white shadow-2xl overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="relative flex h-16 shrink-0 items-center justify-center border-b border-[#EBEBEB] px-6">
          <button
            onClick={onClose}
            className="absolute left-5 flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F7F7F7]"
          >
            <X className="h-4 w-4" />
          </button>
          <span className="text-base font-bold">Filters</span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {/* Type of place */}
          <section>
            <h3 className="text-lg font-semibold mb-3">Type of place</h3>
            <div className="grid grid-cols-3 rounded-2xl border border-[#DDDDDD] p-1 bg-[#F7F7F7]">
              {["Any type", "Entire home", "Private room"].map((rt) => (
                <button
                  key={rt}
                  onClick={() => setDraft({ ...draft, roomType: rt })}
                  className={cn(
                    "rounded-xl py-3 text-sm font-semibold transition",
                    draft.roomType === rt ? "bg-white text-[#222222] shadow-sm" : "text-[#717171]"
                  )}
                >
                  {rt}
                </button>
              ))}
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Price range */}
          <section>
            <h3 className="text-lg font-semibold mb-1">Price range</h3>
            <p className="text-sm text-[#717171] mb-4">Nightly prices before fees and taxes (INR ₹)</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#B0B0B0] px-4 py-2.5">
                <label className="text-[11px] font-medium text-[#717171]">Minimum (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={draft.minPrice}
                  onChange={(e) => setDraft({ ...draft, minPrice: e.target.value })}
                  placeholder="1000"
                  className="w-full text-sm font-semibold focus:outline-none"
                />
              </div>
              <div className="rounded-xl border border-[#B0B0B0] px-4 py-2.5">
                <label className="text-[11px] font-medium text-[#717171]">Maximum (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={draft.maxPrice}
                  onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })}
                  placeholder="45000"
                  className="w-full text-sm font-semibold focus:outline-none"
                />
              </div>
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Rooms & Beds */}
          <section className="space-y-4">
            <h3 className="text-lg font-semibold">Rooms and beds</h3>
            {[
              { label: "Bedrooms", key: "bedrooms" as const },
              { label: "Beds", key: "beds" as const },
              { label: "Bathrooms", key: "bathrooms" as const },
            ].map((row) => (
              <div key={row.key}>
                <p className="text-sm font-medium mb-2">{row.label}</p>
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      onClick={() => setDraft({ ...draft, [row.key]: num })}
                      className={cn(
                        "rounded-full border px-5 py-2 text-sm font-medium transition",
                        draft[row.key] === num
                          ? "border-[#222222] bg-[#222222] text-white"
                          : "border-[#DDDDDD] hover:border-[#222222]"
                      )}
                    >
                      {num === 0 ? "Any" : num === 5 ? "5+" : num}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Property Type */}
          <section>
            <h3 className="text-lg font-semibold mb-3">Property type</h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => setDraft({ ...draft, propertyType: "ANY" })}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition",
                  draft.propertyType === "ANY"
                    ? "border-[#222222] bg-[#222222] text-white"
                    : "border-[#DDDDDD] hover:border-[#222222]"
                )}
              >
                All types
              </button>
              {PROPERTY_TYPES.map((pt) => (
                <button
                  key={pt.id}
                  onClick={() => setDraft({ ...draft, propertyType: pt.id })}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-medium transition",
                    draft.propertyType === pt.id
                      ? "border-[#222222] bg-[#222222] text-white"
                      : "border-[#DDDDDD] hover:border-[#222222]"
                  )}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Amenities */}
          <section>
            <h3 className="text-lg font-semibold mb-3">Amenities</h3>
            <div className="flex flex-wrap gap-2.5">
              {AMENITIES_CATALOG.slice(0, 14).map((am) => {
                const selected = draft.amenities.includes(am.id);
                return (
                  <button
                    key={am.id}
                    onClick={() => toggleAmenity(am.id)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm transition",
                      selected
                        ? "border-[#222222] bg-[#F7F7F7] font-semibold ring-1 ring-[#222222]"
                        : "border-[#DDDDDD] hover:border-[#222222]"
                    )}
                  >
                    {am.label}
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Quick Options & Sort */}
          <section className="grid sm:grid-cols-2 gap-4">
            <label className="flex items-center justify-between rounded-2xl border border-[#DDDDDD] p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold">Guest favourite</p>
                <p className="text-xs text-[#717171]">Top-rated stays loved by guests</p>
              </div>
              <input
                type="checkbox"
                checked={draft.guestFavourite}
                onChange={(e) => setDraft({ ...draft, guestFavourite: e.target.checked })}
                className="h-5 w-5 accent-[#222222]"
              />
            </label>
            <label className="flex items-center justify-between rounded-2xl border border-[#DDDDDD] p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold">Instant Book</p>
                <p className="text-xs text-[#717171]">Book without host approval</p>
              </div>
              <input
                type="checkbox"
                checked={draft.instantBook}
                onChange={(e) => setDraft({ ...draft, instantBook: e.target.checked })}
                className="h-5 w-5 accent-[#222222]"
              />
            </label>
          </section>
        </div>

        {/* Footer */}
        <div className="flex h-20 shrink-0 items-center justify-between border-t border-[#EBEBEB] px-6 bg-white">
          <button
            onClick={() => setDraft(EMPTY_FILTERS)}
            className="text-sm font-semibold underline hover:text-[#717171]"
          >
            Clear all
          </button>
          <button
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            className="rounded-xl bg-[#222222] px-6 py-3 text-sm font-semibold text-white hover:bg-black transition"
          >
            Show places
          </button>
        </div>
      </div>
    </div>
  );
}
