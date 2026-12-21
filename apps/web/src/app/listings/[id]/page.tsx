"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Share,
  Heart,
  Star,
  Award,
  ShieldCheck,
  KeyRound,
  MapPin,
  Sparkles,
  Grid,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  MessageSquare,
  Calendar,
  Clock,
  Minus,
  Plus,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AvailabilityCalendar } from "@/components/AvailabilityCalendar";
import { useApp } from "@/components/AppProvider";
import { apiRequest } from "@/lib/api";
import { AMENITIES_CATALOG, CANCELLATION_DESCRIPTIONS } from "@/lib/constants";
import { cn, formatFullDate, formatMoney, toIsoDate } from "@/lib/format";
import type { Listing, Quote } from "@/lib/types";

const ListingMap = dynamic(
  () => import("@/components/ListingMap").then((m) => m.ListingMap),
  { ssr: false, loading: () => <div className="h-[380px] w-full rounded-2xl skeleton" /> }
);

function ListingDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, currency, savedIds, toggleWishlist, openAuthModal, showToast } = useApp();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [amenitiesOpen, setAmenitiesOpen] = useState(false);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [guestMenuOpen, setGuestMenuOpen] = useState(false);

  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);

  const [msgModalOpen, setMsgModalOpen] = useState(false);
  const [msgText, setMsgText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  const loadListing = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await apiRequest<Listing>(`/listings/${params.id}`);
      setListing(data);
      // Pre-fill a friendly default future date window if unbooked
      const d1 = new Date();
      d1.setDate(d1.getDate() + 14);
      const d2 = new Date();
      d2.setDate(d2.getDate() + 17);
      setCheckIn((prev) => prev || toIsoDate(d1));
      setCheckOut((prev) => prev || toIsoDate(d2));
    } catch {
      setListing(null);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadListing();
  }, [loadListing]);

  useEffect(() => {
    if (!listing || !checkIn || !checkOut || checkOut <= checkIn) {
      setQuote(null);
      setQuoteError("");
      return;
    }
    let cancelled = false;
    setQuoteLoading(true);
    setQuoteError("");
    apiRequest<Quote>("/bookings/quote", {
      method: "POST",
      body: JSON.stringify({ listingId: listing.id, checkIn, checkOut, adults, children }),
    })
      .then(({ data }) => {
        if (!cancelled) {
          setQuote(data);
          if (!data.available) {
            setQuoteError("Selected dates are already reserved. Please pick different dates.");
          }
        }
      })
      .catch((err) => {
        if (!cancelled) setQuoteError((err as Error).message);
      })
      .finally(() => {
        if (!cancelled) setQuoteLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [listing, checkIn, checkOut, adults, children]);

  async function handleShare() {
    if (typeof window !== "undefined") {
      await navigator.clipboard.writeText(window.location.href).catch(() => {});
      showToast("Listing link copied to clipboard");
    }
  }

  function handleReserve() {
    if (!listing) return;
    if (!checkIn || !checkOut) {
      showToast("Please select check-in and check-out dates", "info");
      return;
    }
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (quote && !quote.available) {
      showToast("Those dates are unavailable", "error");
      return;
    }
    const qs = new URLSearchParams({
      checkIn,
      checkOut,
      adults: String(adults),
      children: String(children),
      infants: String(infants),
    });
    router.push(`/book/${listing.id}?${qs.toString()}`);
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!listing?.owner || !msgText.trim()) return;
    if (!user) {
      openAuthModal("login");
      return;
    }
    setSendingMsg(true);
    try {
      await apiRequest("/messages", {
        method: "POST",
        body: JSON.stringify({
          listingId: listing.id,
          receiverId: listing.owner.id,
          body: msgText.trim(),
        }),
      });
      setMsgText("");
      setMsgModalOpen(false);
      showToast(`Message sent to ${listing.owner.fullName}`);
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setSendingMsg(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header compact />
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-10 py-8 space-y-6">
          <div className="h-8 w-2/3 rounded-xl skeleton" />
          <div className="grid grid-cols-4 gap-2 h-[420px]">
            <div className="col-span-2 row-span-2 rounded-l-2xl skeleton" />
            <div className="skeleton" />
            <div className="rounded-tr-2xl skeleton" />
            <div className="skeleton" />
            <div className="rounded-br-2xl skeleton" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-white">
        <Header compact />
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <h1 className="text-2xl font-bold mb-3">Listing not found</h1>
          <p className="text-sm text-[#717171] mb-6">This property may have been removed or unlisted.</p>
          <Link href="/" className="rounded-xl bg-[#222222] px-6 py-3 text-sm font-semibold text-white">
            Back to Airbnb
          </Link>
        </div>
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : [{ id: 0, imageUrl: "/images/udaipur_lake.jpg", orderIndex: 0, isCover: true }];
  const saved = savedIds.has(listing.id);
  const amenityItems = listing.amenities.map(
    (id) => AMENITIES_CATALOG.find((a) => a.id === id) ?? { id, label: id, category: "Other", icon: "check" }
  );
  const rb = listing.ratingBreakdown;

  return (
    <div className="min-h-screen bg-white">
      <Header compact />

      <main className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-10 pt-6 pb-16">
        {/* Title Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-tight text-[#222222]">
            {listing.title}
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold underline hover:bg-[#F7F7F7]"
            >
              <Share className="h-4 w-4" /> Share
            </button>
            <button
              onClick={() => toggleWishlist(listing.id)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold underline hover:bg-[#F7F7F7]"
            >
              <Heart className={cn("h-4 w-4", saved && "fill-[#FF385C] text-[#FF385C]")} />
              {saved ? "Saved" : "Save"}
            </button>
          </div>
        </div>

        {/* 5-Photo Bento Gallery */}
        <div className="relative grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 h-[320px] sm:h-[420px] lg:h-[480px] rounded-2xl overflow-hidden bg-[#F2F2F2]">
          <button
            onClick={() => setLightboxIdx(0)}
            className="md:col-span-2 md:row-span-2 relative overflow-hidden group"
          >
            <img
              src={images[0]?.imageUrl}
              alt={listing.title}
              className="h-full w-full object-cover transition duration-300 group-hover:brightness-90"
            />
          </button>
          {[1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              onClick={() => setLightboxIdx(idx % images.length)}
              className="hidden md:block relative overflow-hidden group"
            >
              <img
                src={images[idx % images.length]?.imageUrl}
                alt={images[idx % images.length]?.caption || listing.title}
                className="h-full w-full object-cover transition duration-300 group-hover:brightness-90"
              />
            </button>
          ))}
          <button
            onClick={() => setLightboxIdx(0)}
            className="absolute bottom-4 right-4 flex items-center gap-2 rounded-lg border border-[#222222] bg-white px-4 py-2 text-sm font-semibold shadow-md hover:bg-[#F7F7F7]"
          >
            <Grid className="h-4 w-4" /> Show all photos
          </button>
        </div>

        {/* Main 2-Column Content */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 lg:gap-16 items-start">
          {/* LEFT DETAILS */}
          <div className="space-y-8">
            {/* Property Summary */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#EBEBEB]">
              <div>
                <h2 className="text-[22px] font-semibold text-[#222222]">
                  {listing.headline || `${listing.roomType} in ${listing.city}, ${listing.state}`}
                </h2>
                <p className="mt-1 text-[15px] text-[#222222]">
                  {listing.maxGuests} guests · {listing.bedrooms} bedroom{listing.bedrooms !== 1 ? "s" : ""} · {listing.beds} bed{listing.beds !== 1 ? "s" : ""} · {listing.bathrooms} bath{listing.bathrooms !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            {/* Guest Favourite Banner */}
            {listing.isGuestFavourite && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DDDDDD] px-6 py-4">
                <div className="flex items-center gap-3">
                  <Award className="h-8 w-8 text-[#222222]" />
                  <div>
                    <p className="text-sm font-bold leading-tight">Guest favourite</p>
                    <p className="text-xs text-[#717171]">One of the most loved homes on Airbnb</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-xl font-bold leading-tight">{listing.avgRating.toFixed(2)}</p>
                    <div className="flex items-center justify-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-2.5 w-2.5 fill-[#222222] text-[#222222]" />
                      ))}
                    </div>
                  </div>
                  <div className="h-8 w-px bg-[#DDDDDD]" />
                  <div className="text-center">
                    <p className="text-xl font-bold leading-tight">{listing.reviewCount}</p>
                    <p className="text-xs underline font-medium">Reviews</p>
                  </div>
                </div>
              </div>
            )}

            {/* Host Line */}
            {listing.owner && (
              <div className="flex items-center gap-4 pb-6 border-b border-[#EBEBEB]">
                {listing.owner.avatarUrl ? (
                  <img
                    src={listing.owner.avatarUrl}
                    alt={listing.owner.fullName}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#222222] text-base font-bold text-white">
                    {listing.owner.fullName.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="text-base font-semibold">Hosted by {listing.owner.fullName}</p>
                  <p className="text-sm text-[#717171]">
                    {listing.owner.isSuperhost ? "Superhost · " : ""}
                    {listing.owner._count?.listings || 1} listing{(listing.owner._count?.listings || 1) > 1 ? "s" : ""} · Identity verified
                  </p>
                </div>
              </div>
            )}

            {/* Highlights */}
            <div className="space-y-5 pb-6 border-b border-[#EBEBEB]">
              {(listing.highlights?.length
                ? listing.highlights
                : [
                    { title: "Self check-in", subtitle: "Check yourself in with the smart keypad.", icon: "key" },
                    { title: "Peaceful location", subtitle: `Guests love the atmosphere in ${listing.city}.`, icon: "map-pin" },
                    { title: "Free cancellation for 48 hours", subtitle: "Get a full refund if you change your mind.", icon: "calendar" },
                  ]
              ).map((h, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="mt-0.5 text-[#222222]">
                    {h.icon === "key" ? (
                      <KeyRound className="h-6 w-6 stroke-[1.6]" />
                    ) : h.icon === "map-pin" ? (
                      <MapPin className="h-6 w-6 stroke-[1.6]" />
                    ) : h.icon === "calendar" ? (
                      <Calendar className="h-6 w-6 stroke-[1.6]" />
                    ) : (
                      <Sparkles className="h-6 w-6 stroke-[1.6]" />
                    )}
                  </div>
                  <div>
                    <p className="text-[15px] font-semibold">{h.title}</p>
                    <p className="text-sm text-[#717171]">{h.subtitle}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="pb-6 border-b border-[#EBEBEB]">
              <div className="mb-4 inline-flex items-center gap-2 rounded-xl bg-[#F7F7F7] px-3.5 py-2 text-xs font-semibold">
                <ShieldCheck className="h-4 w-4 text-[#FF385C]" />
                <span><span className="text-[#FF385C]">air</span>cover included — every booking comes with free protection.</span>
              </div>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-[#222222]">
                {listing.description}
              </p>
            </div>

            {/* Amenities */}
            <div className="pb-6 border-b border-[#EBEBEB]">
              <h3 className="text-[22px] font-semibold mb-5">What this place offers</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6">
                {amenityItems.slice(0, 10).map((am) => (
                  <div key={am.id} className="flex items-center gap-3 text-[15px]">
                    <Check className="h-5 w-5 text-[#222222] stroke-[1.8]" />
                    <span>{am.label}</span>
                  </div>
                ))}
              </div>
              {amenityItems.length > 6 && (
                <button
                  onClick={() => setAmenitiesOpen(true)}
                  className="mt-6 rounded-xl border border-[#222222] px-5 py-3 text-sm font-semibold hover:bg-[#F7F7F7]"
                >
                  Show all {amenityItems.length} amenities
                </button>
              )}
            </div>

            {/* Dual-Month Availability Calendar */}
            <div>
              <h3 className="text-[22px] font-semibold mb-1">
                {quote?.nights
                  ? `${quote.nights} night${quote.nights > 1 ? "s" : ""} in ${listing.city}`
                  : "Select check-in date"}
              </h3>
              <p className="text-sm text-[#717171] mb-6">
                {checkIn && checkOut
                  ? `${formatFullDate(checkIn)} – ${formatFullDate(checkOut)}`
                  : "Add your travel dates for exact pricing and availability"}
              </p>
              <AvailabilityCalendar
                checkIn={checkIn}
                checkOut={checkOut}
                onChange={(ci, co) => {
                  setCheckIn(ci);
                  setCheckOut(co);
                }}
                unavailableRanges={listing.unavailableRanges}
                monthsToShow={2}
              />
            </div>
          </div>

          {/* RIGHT STICKY BOOKING WIDGET */}
          <aside className="lg:sticky lg:top-28">
            <div className="rounded-2xl border border-[#DDDDDD] bg-white p-6 card-elevated">
              <div className="flex items-baseline justify-between mb-5">
                <div>
                  <span className="text-[22px] font-bold">
                    {formatMoney(listing.pricePerNight, currency)}
                  </span>{" "}
                  <span className="text-sm text-[#717171]">night</span>
                </div>
                {listing.avgRating > 0 && (
                  <span className="flex items-center gap-1 text-sm font-semibold">
                    <Star className="h-3.5 w-3.5 fill-[#222222]" />
                    {listing.avgRating.toFixed(2)} ·{" "}
                    <span className="text-[#717171] font-normal underline">{listing.reviewCount} reviews</span>
                  </span>
                )}
              </div>

              {/* Dates + Guest Selector Box */}
              <div className="rounded-xl border border-[#B0B0B0] overflow-visible relative">
                <div className="grid grid-cols-2 border-b border-[#B0B0B0]">
                  <div className="p-3 border-r border-[#B0B0B0]">
                    <label className="block text-[10px] font-bold uppercase tracking-wider">Check-in</label>
                    <input
                      type="date"
                      value={checkIn}
                      min={toIsoDate(new Date())}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="mt-0.5 w-full text-sm focus:outline-none cursor-pointer"
                    />
                  </div>
                  <div className="p-3">
                    <label className="block text-[10px] font-bold uppercase tracking-wider">Checkout</label>
                    <input
                      type="date"
                      value={checkOut}
                      min={checkIn || toIsoDate(new Date())}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="mt-0.5 w-full text-sm focus:outline-none cursor-pointer"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGuestMenuOpen((v) => !v)}
                  className="flex w-full items-center justify-between p-3 text-left"
                >
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider">Guests</span>
                    <span className="text-sm">
                      {adults + children} guest{adults + children > 1 ? "s" : ""}
                      {infants > 0 ? `, ${infants} infant${infants > 1 ? "s" : ""}` : ""}
                    </span>
                  </div>
                  <span className="text-xs font-semibold underline">{guestMenuOpen ? "Close" : "Change"}</span>
                </button>

                {guestMenuOpen && (
                  <div className="absolute left-0 right-0 top-full mt-2 z-30 rounded-2xl border border-[#DDDDDD] bg-white p-4 shadow-2xl space-y-3">
                    {[
                      { label: "Adults", sub: "Age 13+", val: adults, set: setAdults, min: 1 },
                      { label: "Children", sub: "Ages 2–12", val: children, set: setChildren, min: 0 },
                      { label: "Infants", sub: "Under 2", val: infants, set: setInfants, min: 0 },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">{row.label}</p>
                          <p className="text-xs text-[#717171]">{row.sub}</p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            disabled={row.val <= row.min}
                            onClick={() => row.set((v) => Math.max(row.min, v - 1))}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#B0B0B0] disabled:opacity-30"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-4 text-center text-sm">{row.val}</span>
                          <button
                            type="button"
                            disabled={row.label !== "Infants" && adults + children >= listing.maxGuests}
                            onClick={() => row.set((v) => v + 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#B0B0B0] disabled:opacity-30"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <p className="text-[11px] text-[#717171]">
                      This place has a maximum of {listing.maxGuests} guests (excluding infants).
                    </p>
                  </div>
                )}
              </div>

              {quoteError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-xs text-rose-700 border border-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{quoteError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleReserve}
                disabled={quoteLoading || Boolean(quote && !quote.available)}
                className="btn-airbnb mt-4 w-full rounded-xl py-3.5 text-[15px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {quoteLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Reserve
              </button>

              <p className="mt-3 text-center text-xs text-[#717171]">You won&apos;t be charged yet</p>

              {/* Price Breakdown */}
              {quote && (
                <div className="mt-5 space-y-3 border-t border-[#EBEBEB] pt-5 text-[15px]">
                  <div className="flex justify-between">
                    <span className="underline text-[#222222]">
                      {formatMoney(quote.pricePerNight, currency)} × {quote.nights} night{quote.nights > 1 ? "s" : ""}
                    </span>
                    <span>{formatMoney(quote.baseAmount, currency)}</span>
                  </div>
                  {quote.cleaningFee > 0 && (
                    <div className="flex justify-between">
                      <span className="underline">Cleaning fee</span>
                      <span>{formatMoney(quote.cleaningFee, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="underline">Airbnb service fee</span>
                    <span>{formatMoney(quote.serviceFee, currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="underline">Taxes (GST {Math.round(quote.taxRate * 100)}%)</span>
                    <span>{formatMoney(quote.taxAmount, currency)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#EBEBEB] pt-4 text-base font-bold">
                    <span>Total</span>
                    <span>{formatMoney(quote.totalAmount, currency)}</span>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Reviews Section */}
        <section className="mt-14 pt-12 border-t border-[#EBEBEB]">
          <div className="flex items-center gap-2.5 text-2xl font-bold mb-8">
            <Star className="h-6 w-6 fill-[#222222]" />
            <span>
              {listing.avgRating > 0 ? listing.avgRating.toFixed(2) : "New"} · {listing.reviewCount} review{listing.reviewCount !== 1 ? "s" : ""}
            </span>
          </div>

          {/* 6 Category Bars */}
          {rb && listing.reviewCount > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 pb-10 mb-10 border-b border-[#EBEBEB]">
              {[
                { label: "Cleanliness", score: rb.cleanliness },
                { label: "Accuracy", score: rb.accuracy },
                { label: "Check-in", score: rb.checkin },
                { label: "Communication", score: rb.communication },
                { label: "Location", score: rb.location },
                { label: "Value", score: rb.value },
              ].map((cat) => (
                <div key={cat.label} className="space-y-1.5">
                  <p className="text-xs font-medium text-[#717171]">{cat.label}</p>
                  <p className="text-lg font-bold">{cat.score.toFixed(1)}</p>
                  <div className="h-1 w-full rounded-full bg-[#EBEBEB] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#222222]"
                      style={{ width: `${(cat.score / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {listing.reviews?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {listing.reviews.map((rev) => (
                <div key={rev.id} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#222222] text-sm font-bold text-white">
                      {rev.author.fullName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{rev.author.fullName}</p>
                      <p className="text-xs text-[#717171]">
                        {rev.author.location || "India"} · {formatFullDate(rev.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "h-3 w-3",
                          i < rev.ratingOverall ? "fill-[#222222] text-[#222222]" : "text-[#DDDDDD]"
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-[15px] leading-relaxed text-[#222222]">{rev.comment}</p>
                  {rev.hostReply && (
                    <div className="ml-4 rounded-xl bg-[#F7F7F7] p-3.5 text-sm">
                      <p className="font-semibold text-xs mb-1">Response from {listing.owner?.fullName}</p>
                      <p className="text-[#555555]">{rev.hostReply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#717171]">No reviews yet — be the first guest to review this stay!</p>
          )}
        </section>

        {/* Map Section */}
        <section className="mt-14 pt-12 border-t border-[#EBEBEB]">
          <h3 className="text-[22px] font-semibold mb-2">Where you&apos;ll be</h3>
          <p className="text-sm text-[#717171] mb-5">
            {listing.neighborhood ? `${listing.neighborhood}, ` : ""}
            {listing.city}, {listing.state}, {listing.country} · Exact location provided after booking
          </p>
          <div className="h-[380px] sm:h-[420px] w-full overflow-hidden rounded-2xl border border-[#EBEBEB]">
            <ListingMap
              listings={[listing]}
              singleCenter={{ lat: listing.latitude, lng: listing.longitude, zoom: 13, radiusMeters: 750 }}
            />
          </div>
        </section>

        {/* Meet Your Host */}
        {listing.owner && (
          <section className="mt-14 pt-12 border-t border-[#EBEBEB]">
            <h3 className="text-[22px] font-semibold mb-6">Meet your host</h3>
            <div className="grid grid-cols-1 md:grid-cols-[340px_1fr] gap-8 items-start">
              <div className="rounded-3xl bg-white p-7 card-elevated border border-[#EBEBEB] text-center">
                <div className="mx-auto mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-[#222222] text-3xl font-bold text-white">
                  {listing.owner.fullName.charAt(0)}
                </div>
                <h4 className="text-2xl font-bold">{listing.owner.fullName}</h4>
                <p className="text-sm text-[#717171] mt-1">
                  {listing.owner.isSuperhost ? "Superhost" : "Host"}
                </p>
                <button
                  onClick={() => (user ? setMsgModalOpen(true) : openAuthModal("login"))}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#222222] px-5 py-3 text-sm font-semibold text-white hover:bg-black transition"
                >
                  <MessageSquare className="h-4 w-4" /> Message Host
                </button>
              </div>
              <div className="space-y-4">
                <p className="text-[15px] leading-relaxed text-[#222222]">
                  {listing.owner.bio || `Hi, I'm ${listing.owner.fullName}! I love hosting guests in ${listing.city} and sharing hidden local cafés, scenic trails, and warm hospitality.`}
                </p>
                <div className="grid sm:grid-cols-2 gap-4 text-sm text-[#717171]">
                  <p><strong className="text-[#222222]">Response rate:</strong> 100%</p>
                  <p><strong className="text-[#222222]">Response time:</strong> Within an hour</p>
                </div>
                <p className="text-xs text-[#717171]">
                  To protect your payment, always communicate and pay through the Airbnb website.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Things to know */}
        <section className="mt-14 pt-12 border-t border-[#EBEBEB]">
          <h3 className="text-[22px] font-semibold mb-6">Things to know</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
            <div className="space-y-2.5">
              <h4 className="font-semibold text-base">House rules</h4>
              <p className="flex items-center gap-2 text-[#717171]"><Clock className="h-4 w-4" /> Check-in: After {listing.checkInTime}</p>
              <p className="flex items-center gap-2 text-[#717171]"><Clock className="h-4 w-4" /> Checkout: Before {listing.checkOutTime}</p>
              <p className="text-[#717171]">{listing.maxGuests} guests maximum</p>
              {listing.houseRules?.slice(0, 3).map((r, i) => (
                <p key={i} className="text-[#717171]">{r}</p>
              ))}
            </div>
            <div className="space-y-2.5">
              <h4 className="font-semibold text-base">Safety &amp; property</h4>
              <p className="text-[#717171]">Carbon monoxide alarm installed</p>
              <p className="text-[#717171]">Smoke alarm &amp; first aid kit</p>
              <p className="text-[#717171]">Exterior security cameras on entrance</p>
            </div>
            <div className="space-y-2.5">
              <h4 className="font-semibold text-base">Cancellation policy</h4>
              <p className="font-medium text-[#222222]">{listing.cancellationPolicy}</p>
              <p className="text-[#717171]">
                {CANCELLATION_DESCRIPTIONS[listing.cancellationPolicy] || CANCELLATION_DESCRIPTIONS.MODERATE}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Photo Tour Lightbox */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-[110] flex flex-col bg-black/95 text-white animate-fade-in">
          <div className="flex items-center justify-between px-6 py-4">
            <span className="text-sm font-medium">
              {lightboxIdx + 1} / {images.length}
            </span>
            <button
              onClick={() => setLightboxIdx(null)}
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative flex-1 flex items-center justify-center px-12 pb-10">
            <button
              onClick={() => setLightboxIdx((i) => (i! === 0 ? images.length - 1 : i! - 1))}
              className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <img
              src={images[lightboxIdx]?.imageUrl}
              alt={images[lightboxIdx]?.caption || listing.title}
              className="max-h-[78vh] max-w-full rounded-xl object-contain"
            />
            <button
              onClick={() => setLightboxIdx((i) => (i! + 1) % images.length)}
              className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}

      {/* Amenities Modal */}
      {amenitiesOpen && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <div className="w-full max-w-[640px] max-h-[82vh] flex flex-col rounded-3xl bg-white shadow-2xl overflow-hidden animate-scale-in">
            <div className="relative flex h-16 shrink-0 items-center justify-center border-b border-[#EBEBEB]">
              <button onClick={() => setAmenitiesOpen(false)} className="absolute left-5 p-2 rounded-full hover:bg-[#F7F7F7]">
                <X className="h-4 w-4" />
              </button>
              <span className="font-bold">What this place offers</span>
            </div>
            <div className="overflow-y-auto p-6 space-y-4">
              {amenityItems.map((am) => (
                <div key={am.id} className="flex items-center gap-3.5 py-2.5 border-b border-[#EBEBEB] last:border-0">
                  <Check className="h-5 w-5 text-[#222222]" />
                  <div>
                    <p className="text-sm font-medium">{am.label}</p>
                    <p className="text-xs text-[#717171]">{am.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Message Host Modal */}
      {msgModalOpen && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <form onSubmit={handleSendMessage} className="w-full max-w-[480px] rounded-3xl bg-white p-6 shadow-2xl space-y-4 animate-scale-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Message {listing.owner?.fullName}</h3>
              <button type="button" onClick={() => setMsgModalOpen(false)} className="p-1.5 rounded-full hover:bg-[#F7F7F7]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <textarea
              required
              rows={4}
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              placeholder={`Hi ${listing.owner?.fullName}, I'd love to check about early check-in or parking...`}
              className="w-full rounded-xl border border-[#B0B0B0] p-3.5 text-sm focus:border-[#222222] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setMsgModalOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-[#F7F7F7]">
                Cancel
              </button>
              <button type="submit" disabled={sendingMsg} className="btn-airbnb rounded-xl px-5 py-2.5 text-sm font-semibold">
                {sendingMsg ? "Sending..." : "Send message"}
              </button>
            </div>
          </form>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function ListingDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ListingDetailContent />
    </Suspense>
  );
}
