"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  Star,
  ShieldCheck,
  CheckCircle2,
  Smartphone,
  CreditCard,
  Building2,
  Lock,
  Loader2,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { apiRequest } from "@/lib/api";
import { CANCELLATION_DESCRIPTIONS } from "@/lib/constants";
import { cn, formatFullDate, formatMoney } from "@/lib/format";
import type { Booking, Listing, Quote } from "@/lib/types";

function CheckoutContent() {
  const params = useParams<{ listingId: string }>();
  const sp = useSearchParams();
  const { user, currency, openAuthModal, showToast } = useApp();

  const checkIn = sp.get("checkIn") || "";
  const checkOut = sp.get("checkOut") || "";
  const adults = Number(sp.get("adults")) || 2;
  const children = Number(sp.get("children")) || 0;
  const infants = Number(sp.get("infants")) || 0;

  const [listing, setListing] = useState<Listing | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState<"UPI" | "CARD" | "NETBANKING">("UPI");
  const [upiId, setUpiId] = useState("arjun@upi");
  const [specialRequest, setSpecialRequest] = useState("");
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState<{
    bookingId: number;
    orderId: string;
    amount: number;
    confirmationCode: string;
  } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [{ data: lst }, { data: q }] = await Promise.all([
          apiRequest<Listing>(`/listings/${params.listingId}`),
          apiRequest<Quote>("/bookings/quote", {
            method: "POST",
            body: JSON.stringify({
              listingId: Number(params.listingId),
              checkIn,
              checkOut,
              adults,
              children,
            }),
          }),
        ]);
        setListing(lst);
        setQuote(q);
      } catch (err) {
        showToast((err as Error).message, "error");
      } finally {
        setLoading(false);
      }
    }
    if (checkIn && checkOut) load();
    else setLoading(false);
  }, [params.listingId, checkIn, checkOut, adults, children, showToast]);

  async function initiateCheckout() {
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (!listing || !quote) return;
    setProcessing(true);
    try {
      const idempotencyKey = `bk_${listing.id}_${user.id}_${checkIn}_${checkOut}`;
      const { data: booking } = await apiRequest<Booking>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          listingId: listing.id,
          checkIn,
          checkOut,
          adults,
          children,
          infants,
          specialRequest,
          idempotencyKey,
        }),
      });
      const { data: order } = await apiRequest<{ orderId: string; amount: number }>("/payments/orders", {
        method: "POST",
        body: JSON.stringify({ bookingId: booking.id, provider: "RAZORPAY" }),
      });
      setActiveOrder({
        bookingId: booking.id,
        orderId: order.orderId,
        amount: order.amount,
        confirmationCode: booking.confirmationCode,
      });
      setGatewayOpen(true);
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setProcessing(false);
    }
  }

  async function confirmPayment() {
    if (!activeOrder) return;
    setProcessing(true);
    try {
      const fakePayId = `pay_${Date.now()}`;
      const { data } = await apiRequest<{ confirmed: boolean; booking: Booking }>("/payments/verify", {
        method: "POST",
        body: JSON.stringify({
          bookingId: activeOrder.bookingId,
          providerOrderId: activeOrder.orderId,
          providerPaymentId: fakePayId,
          method,
        }),
      });
      setGatewayOpen(false);
      setConfirmedBooking(data.booking);
      showToast("Booking confirmed! Have an amazing trip.");
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setProcessing(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-[#FF385C]" />
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-xl text-center space-y-5 animate-scale-in">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF385C]">
              Reservation Confirmed
            </p>
            <h1 className="mt-1 text-3xl font-bold text-[#222222]">
              You&apos;re going to {listing?.city}!
            </h1>
            <p className="mt-2 text-sm text-[#717171]">
              Confirmation code:{" "}
              <span className="font-mono font-bold text-[#222222]">
                {confirmedBooking.confirmationCode}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#EBEBEB] p-4 text-left text-sm space-y-1.5 bg-[#FAFAFA]">
            <p className="font-semibold text-[#222222]">{listing?.title}</p>
            <p className="text-[#717171]">
              {formatFullDate(confirmedBooking.checkIn)} – {formatFullDate(confirmedBooking.checkOut)} · {confirmedBooking.guestsCount} guest{confirmedBooking.guestsCount > 1 ? "s" : ""}
            </p>
            <p className="font-semibold text-[#222222] pt-1">
              Paid {formatMoney(confirmedBooking.totalAmount, currency)} via {method}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/trips"
              className="btn-airbnb flex-1 rounded-xl py-3 text-sm font-semibold"
            >
              View my trips
            </Link>
            <Link
              href="/"
              className="flex-1 rounded-xl border border-[#222222] py-3 text-sm font-semibold hover:bg-[#F7F7F7]"
            >
              Explore more stays
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!listing || !quote) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-xl font-bold mb-2">Invalid booking details</h1>
        <Link href="/" className="underline text-sm font-semibold">Return home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-[#EBEBEB] px-4 sm:px-8 h-20 flex items-center">
        <Link href={`/listings/${listing.id}`} className="flex items-center gap-2 text-lg font-bold text-[#FF385C]">
          airbnb
        </Link>
      </header>

      <main className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-3 mb-8">
          <Link href={`/listings/${listing.id}`} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#F7F7F7]">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-3xl font-semibold">Confirm and pay</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-12 lg:gap-16 items-start">
          {/* LEFT CHECKOUT */}
          <div className="space-y-8">
            <section className="pb-8 border-b border-[#EBEBEB] space-y-4">
              <h2 className="text-xl font-semibold">Your trip</h2>
              <div className="flex justify-between text-[15px]">
                <div>
                  <p className="font-semibold">Dates</p>
                  <p className="text-[#717171]">
                    {formatFullDate(checkIn)} – {formatFullDate(checkOut)} ({quote.nights} nights)
                  </p>
                </div>
                <Link href={`/listings/${listing.id}`} className="font-semibold underline">Edit</Link>
              </div>
              <div className="flex justify-between text-[15px]">
                <div>
                  <p className="font-semibold">Guests</p>
                  <p className="text-[#717171]">
                    {adults + children} guest{adults + children > 1 ? "s" : ""}
                    {infants > 0 ? `, ${infants} infant` : ""}
                  </p>
                </div>
                <Link href={`/listings/${listing.id}`} className="font-semibold underline">Edit</Link>
              </div>
            </section>

            <section className="pb-8 border-b border-[#EBEBEB] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Pay with</h2>
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#717171]">
                  <Lock className="h-3.5 w-3.5" /> Razorpay Secured (Test Mode)
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "UPI" as const, label: "UPI / GPay", icon: Smartphone },
                  { id: "CARD" as const, label: "Card", icon: CreditCard },
                  { id: "NETBANKING" as const, label: "Netbanking", icon: Building2 },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMethod(opt.id)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-sm font-semibold transition",
                      method === opt.id
                        ? "border-[#222222] bg-[#F7F7F7] ring-1 ring-[#222222]"
                        : "border-[#DDDDDD] hover:border-[#222222]"
                    )}
                  >
                    <opt.icon className="h-5 w-5" />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>

              {method === "UPI" && (
                <div>
                  <label className="text-xs font-semibold text-[#717171]">Enter UPI ID</label>
                  <input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm focus:border-[#222222] focus:outline-none"
                  />
                </div>
              )}
            </section>

            <section className="pb-8 border-b border-[#EBEBEB]">
              <h2 className="text-xl font-semibold mb-2">Message the host (optional)</h2>
              <p className="text-sm text-[#717171] mb-3">
                Let {listing.owner?.fullName || "the host"} know your estimated arrival time.
              </p>
              <textarea
                rows={3}
                value={specialRequest}
                onChange={(e) => setSpecialRequest(e.target.value)}
                placeholder="Hi! We'll be arriving around 3:00 PM..."
                className="w-full rounded-xl border border-[#B0B0B0] p-3.5 text-sm focus:border-[#222222] focus:outline-none"
              />
            </section>

            <section className="pb-8 border-b border-[#EBEBEB] space-y-2">
              <h2 className="text-xl font-semibold">Cancellation policy</h2>
              <p className="text-sm text-[#717171]">
                <strong>{listing.cancellationPolicy}:</strong>{" "}
                {CANCELLATION_DESCRIPTIONS[listing.cancellationPolicy] || CANCELLATION_DESCRIPTIONS.MODERATE}
              </p>
            </section>

            <button
              onClick={initiateCheckout}
              disabled={processing}
              className="btn-airbnb w-full sm:w-auto min-w-[260px] rounded-xl px-8 py-4 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm and pay {formatMoney(quote.totalAmount, currency)}
            </button>
          </div>

          {/* RIGHT SUMMARY CARD */}
          <aside className="lg:sticky lg:top-10 rounded-2xl border border-[#DDDDDD] p-6 shadow-sm space-y-5">
            <div className="flex gap-4 pb-5 border-b border-[#EBEBEB]">
              <img
                src={listing.images?.[0]?.imageUrl || "/images/udaipur_lake.jpg"}
                alt={listing.title}
                className="h-24 w-28 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#717171]">{listing.roomType}</p>
                  <p className="text-sm font-semibold line-clamp-2">{listing.title}</p>
                </div>
                <p className="flex items-center gap-1 text-xs font-semibold">
                  <Star className="h-3.5 w-3.5 fill-[#222222]" />
                  {listing.avgRating > 0 ? listing.avgRating.toFixed(2) : "New"} ({listing.reviewCount} reviews)
                </p>
              </div>
            </div>

            <div className="space-y-3 text-[15px]">
              <h3 className="text-lg font-semibold">Price details</h3>
              <div className="flex justify-between">
                <span>{formatMoney(quote.pricePerNight, currency)} × {quote.nights} nights</span>
                <span>{formatMoney(quote.baseAmount, currency)}</span>
              </div>
              {quote.cleaningFee > 0 && (
                <div className="flex justify-between">
                  <span>Cleaning fee</span>
                  <span>{formatMoney(quote.cleaningFee, currency)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Airbnb service fee</span>
                <span>{formatMoney(quote.serviceFee, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes (GST {Math.round(quote.taxRate * 100)}%)</span>
                <span>{formatMoney(quote.taxAmount, currency)}</span>
              </div>
              <div className="flex justify-between border-t border-[#EBEBEB] pt-4 text-base font-bold">
                <span>Total ({currency})</span>
                <span>{formatMoney(quote.totalAmount, currency)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl bg-[#F7F7F7] p-3 text-xs text-[#555555]">
              <ShieldCheck className="h-5 w-5 text-[#FF385C] shrink-0" />
              <span>Your booking is protected by AirCover &amp; verified server-side GST pricing.</span>
            </div>
          </aside>
        </div>
      </main>

      {/* Interactive Razorpay-style Test Payment Modal */}
      {gatewayOpen && activeOrder && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white overflow-hidden shadow-2xl animate-scale-in">
            <div className="bg-[#072654] px-6 py-5 text-white flex items-center justify-between">
              <div>
                <p className="text-xs text-blue-200">Razorpay Checkout · Sandbox</p>
                <p className="text-xl font-bold">{formatMoney(activeOrder.amount, currency)}</p>
              </div>
              <button onClick={() => setGatewayOpen(false)} className="text-white/80 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="rounded-xl bg-[#F7F7F7] p-3.5 text-xs space-y-1 text-[#555555]">
                <p><strong>Order ID:</strong> <span className="font-mono">{activeOrder.orderId}</span></p>
                <p><strong>Method:</strong> {method} {method === "UPI" ? `(${upiId})` : ""}</p>
                <p><strong>Booking Ref:</strong> {activeOrder.confirmationCode}</p>
              </div>
              <p className="text-xs text-[#717171]">
                This sandbox executes the real server-side order verification &amp; database confirmation transaction without charging your account.
              </p>
              <button
                onClick={confirmPayment}
                disabled={processing}
                className="w-full rounded-xl bg-[#3395FF] hover:bg-[#1e83f0] py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2 transition"
              >
                {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                Authorize &amp; Complete Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <CheckoutContent />
    </Suspense>
  );
}
