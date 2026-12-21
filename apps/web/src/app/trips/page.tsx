"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Star, Briefcase, Loader2, X } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { apiRequest } from "@/lib/api";
import { cn, formatFullDate, formatMoney } from "@/lib/format";
import type { Booking } from "@/lib/types";

function TripsContent() {
  const { user, authLoading, currency, openAuthModal, showToast } = useApp();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadTrips = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await apiRequest<Booking[]>("/bookings/me");
      setBookings(data);
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (!authLoading) loadTrips();
  }, [authLoading, loadTrips]);

  async function handleCancel(booking: Booking) {
    if (!confirm("Are you sure you want to cancel this reservation?")) return;
    try {
      const { data } = await apiRequest<{ refundAmount: number; refundPercent: number }>(
        `/bookings/${booking.id}/cancel`,
        { method: "POST" }
      );
      showToast(
        data.refundAmount > 0
          ? `Cancelled · ${data.refundPercent}% refund (${formatMoney(data.refundAmount, currency)}) initiated`
          : "Reservation cancelled"
      );
      loadTrips();
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmitting(true);
    try {
      await apiRequest("/reviews", {
        method: "POST",
        body: JSON.stringify({
          bookingId: reviewTarget.id,
          ratingOverall: rating,
          ratingCleanliness: rating,
          ratingAccuracy: rating,
          ratingCheckin: rating,
          ratingCommunication: rating,
          ratingLocation: rating,
          ratingValue: rating,
          comment,
        }),
      });
      setReviewTarget(null);
      setComment("");
      setRating(5);
      showToast("Thank you for sharing your review!");
      loadTrips();
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header compact />
      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 sm:px-6 lg:px-10 py-10">
        <h1 className="text-3xl font-bold mb-2">Trips</h1>
        <p className="text-sm text-[#717171] mb-8">View your upcoming stays, past adventures, and GST receipts.</p>

        {!user && !authLoading ? (
          <div className="rounded-3xl border border-[#EBEBEB] p-12 text-center space-y-4">
            <Briefcase className="h-10 w-10 mx-auto text-[#717171]" />
            <h2 className="text-xl font-semibold">Log in to view your trips</h2>
            <p className="text-sm text-[#717171]">Keep track of reservations, receipts, and host messages.</p>
            <button onClick={() => openAuthModal("login")} className="btn-airbnb rounded-xl px-6 py-3 text-sm font-semibold">
              Log in
            </button>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#FF385C]" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-3xl border border-[#EBEBEB] p-12 text-center space-y-4">
            <h2 className="text-xl font-semibold">No trips booked...yet!</h2>
            <p className="text-sm text-[#717171]">Time to dust off your bags and start planning your next getaway.</p>
            <Link href="/" className="inline-block rounded-xl border border-[#222222] px-6 py-3 text-sm font-semibold hover:bg-[#F7F7F7]">
              Start searching
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-col md:flex-row gap-5 rounded-2xl border border-[#DDDDDD] p-5 hover:shadow-md transition"
              >
                <Link href={`/listings/${b.listingId}`} className="shrink-0">
                  <img
                    src={b.listing.images?.[0]?.imageUrl || "/images/udaipur_lake.jpg"}
                    alt={b.listing.title}
                    className="h-44 w-full md:w-60 rounded-xl object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold",
                          b.status === "CONFIRMED" && "bg-emerald-50 text-emerald-700 border border-emerald-200",
                          b.status === "COMPLETED" && "bg-blue-50 text-blue-700 border border-blue-200",
                          b.status === "PENDING_PAYMENT" && "bg-amber-50 text-amber-700 border border-amber-200",
                          (b.status === "CANCELLED" || b.status === "EXPIRED") && "bg-neutral-100 text-neutral-600"
                        )}
                      >
                        {b.status.replace("_", " ")}
                      </span>
                      <span className="font-mono text-xs text-[#717171]">Ref: {b.confirmationCode}</span>
                    </div>
                    <Link href={`/listings/${b.listingId}`} className="text-lg font-semibold hover:underline">
                      {b.listing.title}
                    </Link>
                    <p className="text-sm text-[#717171]">
                      {b.listing.city}, {b.listing.state} · Hosted by {b.listing.owner?.fullName}
                    </p>
                    <p className="mt-2 text-sm text-[#222222]">
                      <strong>{formatFullDate(b.checkIn)}</strong> – <strong>{formatFullDate(b.checkOut)}</strong> · {b.nights} night{b.nights > 1 ? "s" : ""} · {b.guestsCount} guest{b.guestsCount > 1 ? "s" : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EBEBEB]">
                    <div className="text-sm">
                      <span className="text-[#717171]">Total paid: </span>
                      <strong className="text-base">{formatMoney(b.totalAmount, currency)}</strong>
                      {b.refundAmount > 0 && (
                        <span className="ml-2 text-xs text-emerald-700 font-semibold">
                          (Refunded {formatMoney(b.refundAmount, currency)})
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(b.status === "CONFIRMED" || b.status === "COMPLETED") && !b.review && (
                        <button
                          onClick={() => setReviewTarget(b)}
                          className="rounded-xl bg-[#222222] px-4 py-2 text-xs font-semibold text-white hover:bg-black"
                        >
                          Write a review
                        </button>
                      )}
                      {b.review && (
                        <span className="flex items-center gap-1 rounded-xl bg-[#F7F7F7] px-3 py-2 text-xs font-semibold">
                          <Star className="h-3.5 w-3.5 fill-[#222222]" /> Reviewed ({b.review.ratingOverall}/5)
                        </span>
                      )}
                      {b.status === "PENDING_PAYMENT" && (
                        <Link
                          href={`/book/${b.listingId}?checkIn=${b.checkIn.slice(0, 10)}&checkOut=${b.checkOut.slice(0, 10)}&adults=${b.adults}&children=${b.children}`}
                          className="btn-airbnb rounded-xl px-4 py-2 text-xs font-semibold"
                        >
                          Complete payment
                        </Link>
                      )}
                      {(b.status === "CONFIRMED" || b.status === "PENDING_PAYMENT") && (
                        <button
                          onClick={() => handleCancel(b)}
                          className="rounded-xl border border-[#DDDDDD] px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          Cancel trip
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <form onSubmit={submitReview} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-5 animate-scale-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Rate your stay</h3>
              <button type="button" onClick={() => setReviewTarget(null)} className="p-1.5 rounded-full hover:bg-[#F7F7F7]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-[#717171]">{reviewTarget.listing.title}</p>
            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setRating(star)}>
                  <Star
                    className={cn(
                      "h-9 w-9 transition",
                      star <= rating ? "fill-[#FF385C] text-[#FF385C]" : "text-[#DDDDDD]"
                    )}
                  />
                </button>
              ))}
            </div>
            <textarea
              required
              minLength={10}
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what you loved about the home, cleanliness, location, and host hospitality..."
              className="w-full rounded-xl border border-[#B0B0B0] p-3.5 text-sm focus:border-[#222222] focus:outline-none"
            />
            <button type="submit" disabled={submitting} className="btn-airbnb w-full rounded-xl py-3 text-sm font-semibold">
              {submitting ? "Submitting..." : "Publish review"}
            </button>
          </form>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function TripsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <TripsContent />
    </Suspense>
  );
}
