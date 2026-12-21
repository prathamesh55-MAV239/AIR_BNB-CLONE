"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
import type { Listing } from "@/lib/types";
import { cn, formatMoney } from "@/lib/format";
import { useApp } from "./AppProvider";

interface ListingCardProps {
  listing: Listing;
  onHover?: (id: number | null) => void;
  highlighted?: boolean;
}

export function ListingCard({ listing, onHover, highlighted = false }: ListingCardProps) {
  const { currency, showTotalWithTaxes, savedIds, toggleWishlist } = useApp();
  const [imgIdx, setImgIdx] = useState(0);
  const [heartAnim, setHeartAnim] = useState(false);

  const images = listing.images?.length ? listing.images : [{ id: 0, imageUrl: "/images/udaipur_lake.jpg", orderIndex: 0, isCover: true }];
  const saved = savedIds.has(listing.id) || Boolean(listing.isSaved && !savedIds.size && false);

  const displayPrice = showTotalWithTaxes
    ? Math.round(listing.pricePerNight * (listing.pricePerNight > 7500 ? 1.18 : 1.12))
    : listing.pricePerNight;

  function prevImg(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((i) => (i === 0 ? images.length - 1 : i - 1));
  }

  function nextImg(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((i) => (i + 1) % images.length);
  }

  async function onHeart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setHeartAnim(true);
    setTimeout(() => setHeartAnim(false), 350);
    await toggleWishlist(listing.id);
  }

  return (
    <Link
      href={`/listings/${listing.id}`}
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "group block rounded-2xl card-lift",
        highlighted && "ring-2 ring-[#FF385C] ring-offset-4"
      )}
    >
      {/* Image Carousel Frame */}
      <div className="relative aspect-[20/19] w-full overflow-hidden rounded-2xl bg-[#F2F2F2]">
        <img
          src={images[imgIdx]?.imageUrl}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {/* Guest Favourite Badge */}
        {listing.isGuestFavourite && (
          <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#222222] shadow-sm backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
            Guest favourite
          </div>
        )}

        {/* Wishlist Heart Button */}
        <button
          onClick={onHeart}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center transition-transform active:scale-90 hover:scale-110",
            heartAnim && "animate-heart-pop"
          )}
        >
          <Heart
            className={cn(
              "h-6 w-6 stroke-[2] drop-shadow-md transition-colors",
              saved ? "fill-[#FF385C] text-white" : "fill-black/45 text-white"
            )}
          />
        </button>

        {/* Carousel Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImg}
              aria-label="Previous photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#222222] shadow-md opacity-0 group-hover:opacity-100 hover:bg-white hover:scale-105 transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={nextImg}
              aria-label="Next photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#222222] shadow-md opacity-0 group-hover:opacity-100 hover:bg-white hover:scale-105 transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Pagination Dots */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
              {images.slice(0, 5).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-all",
                    i === imgIdx ? "bg-white scale-110 shadow" : "bg-white/55"
                  )}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Metadata */}
      <div className="mt-3 space-y-0.5 text-[15px] leading-snug">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-[#222222] truncate">
            {listing.city}, {listing.state}
          </h3>
          {listing.avgRating > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-sm text-[#222222]">
              <Star className="h-3.5 w-3.5 fill-[#222222] text-[#222222]" />
              {listing.avgRating.toFixed(2)}
            </span>
          )}
        </div>
        <p className="text-[14px] text-[#717171] truncate">{listing.title}</p>
        <p className="text-[14px] text-[#717171]">
          {listing.bedrooms} bed{listing.bedrooms !== 1 ? "s" : ""} · Up to {listing.maxGuests} guests
        </p>
        <p className="pt-1 text-[15px] text-[#222222]">
          <span className="font-semibold">{formatMoney(displayPrice, currency)}</span>{" "}
          <span className="font-normal text-[#717171]">
            {showTotalWithTaxes ? "night incl. GST" : "night"}
          </span>
        </p>
      </div>
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="space-y-3">
      <div className="aspect-[20/19] w-full rounded-2xl skeleton" />
      <div className="space-y-2">
        <div className="flex justify-between">
          <div className="h-4 w-2/3 rounded skeleton" />
          <div className="h-4 w-10 rounded skeleton" />
        </div>
        <div className="h-3.5 w-4/5 rounded skeleton" />
        <div className="h-3.5 w-1/2 rounded skeleton" />
        <div className="h-4 w-1/3 rounded skeleton" />
      </div>
    </div>
  );
}
