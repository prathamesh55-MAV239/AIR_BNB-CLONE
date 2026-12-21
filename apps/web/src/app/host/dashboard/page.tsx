"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  PlusCircle,
  IndianRupee,
  CalendarCheck2,
  Home,
  Star,
  Edit3,
  Trash2,
  Eye,
  Loader2,
  BedDouble,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { apiRequest } from "@/lib/api";
import { cn, formatFullDate, formatMoney } from "@/lib/format";
import type { Booking, Listing } from "@/lib/types";

interface HostStats {
  totalEarnings: number;
  activeBookings: number;
  totalBookings: number;
  totalNightsBooked: number;
}

function HostDashboardContent() {
  const { user, authLoading, currency, openAuthModal, showToast } = useApp();
  const [listings, setListings] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<HostStats>({
    totalEarnings: 0,
    activeBookings: 0,
    totalBookings: 0,
    totalNightsBooked: 0,
  });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"reservations" | "listings">("reservations");

  const loadData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [{ data: mine }, { data: hostData }] = await Promise.all([
        apiRequest<Listing[]>("/listings/host/mine"),
        apiRequest<{ bookings: Booking[]; stats: HostStats }>("/bookings/host"),
      ]);
      setListings(mine);
      setBookings(hostData.bookings);
      setStats(hostData.stats);
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (!authLoading) loadData();
  }, [authLoading, loadData]);

  async function handleDeleteListing(id: number) {
    if (!confirm("Unlist and remove this property? Existing bookings will remain preserved.")) return;
    try {
      await apiRequest(`/listings/${id}`, { method: "DELETE" });
      showToast("Listing removed");
      loadData();
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header compact />
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome back{user ? `, ${user.fullName.split(" ")[0]}` : ""}
            </h1>
            <p className="text-sm text-[#717171] mt-1">Manage your listings, incoming bookings, and earnings.</p>
          </div>
          <Link
            href="/host/listings/new"
            className="btn-airbnb inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
          >
            <PlusCircle className="h-4 w-4" /> Create new listing
          </Link>
        </div>

        {!user && !authLoading ? (
          <div className="rounded-3xl border border-[#EBEBEB] p-12 text-center space-y-4">
            <Home className="h-10 w-10 mx-auto text-[#FF385C]" />
            <h2 className="text-xl font-semibold">Log in to access Hosting Dashboard</h2>
            <p className="text-sm text-[#717171]">Try our 1-click Demo Superhost account to explore pre-loaded properties &amp; earnings.</p>
            <button onClick={() => openAuthModal("login")} className="btn-airbnb rounded-xl px-6 py-3 text-sm font-semibold">
              Log in
            </button>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#FF385C]" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: "Total earnings", value: formatMoney(stats.totalEarnings, currency), icon: IndianRupee, color: "text-emerald-600 bg-emerald-50" },
                { label: "Confirmed bookings", value: String(stats.activeBookings), icon: CalendarCheck2, color: "text-blue-600 bg-blue-50" },
                { label: "Nights booked", value: String(stats.totalNightsBooked), icon: BedDouble, color: "text-purple-600 bg-purple-50" },
                { label: "Active listings", value: String(listings.length), icon: Home, color: "text-[#FF385C] bg-rose-50" },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-2xl border border-[#DDDDDD] p-5 bg-white">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#717171] uppercase tracking-wider">{kpi.label}</span>
                    <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", kpi.color)}>
                      <kpi.icon className="h-4.5 w-4.5" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-[#222222]">{kpi.value}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-[#EBEBEB]">
              <button
                onClick={() => setTab("reservations")}
                className={cn(
                  "px-5 py-3 text-sm font-semibold border-b-2 transition",
                  tab === "reservations" ? "border-[#222222] text-[#222222]" : "border-transparent text-[#717171]"
                )}
              >
                Reservations ({bookings.length})
              </button>
              <button
                onClick={() => setTab("listings")}
                className={cn(
                  "px-5 py-3 text-sm font-semibold border-b-2 transition",
                  tab === "listings" ? "border-[#222222] text-[#222222]" : "border-transparent text-[#717171]"
                )}
              >
                Your listings ({listings.length})
              </button>
            </div>

            {tab === "reservations" ? (
              bookings.length === 0 ? (
                <div className="rounded-2xl border border-[#EBEBEB] p-12 text-center text-sm text-[#717171]">
                  No incoming reservations yet.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-[#DDDDDD]">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F7F7F7] text-xs uppercase text-[#717171]">
                      <tr>
                        <th className="px-5 py-3.5">Guest</th>
                        <th className="px-5 py-3.5">Property</th>
                        <th className="px-5 py-3.5">Dates</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Payout</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBEBEB]">
                      {bookings.map((b) => (
                        <tr key={b.id} className="hover:bg-[#FAFAFA]">
                          <td className="px-5 py-4">
                            <p className="font-semibold">{b.guest?.fullName}</p>
                            <p className="text-xs text-[#717171]">{b.guest?.email}</p>
                          </td>
                          <td className="px-5 py-4 font-medium">{b.listing.title}</td>
                          <td className="px-5 py-4 text-[#555555]">
                            {formatFullDate(b.checkIn)} – {formatFullDate(b.checkOut)} ({b.nights}n)
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-1 text-xs font-semibold",
                                b.status === "CONFIRMED" && "bg-emerald-50 text-emerald-700",
                                b.status === "COMPLETED" && "bg-blue-50 text-blue-700",
                                b.status === "PENDING_PAYMENT" && "bg-amber-50 text-amber-700",
                                (b.status === "CANCELLED" || b.status === "EXPIRED") && "bg-neutral-100 text-neutral-600"
                              )}
                            >
                              {b.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right font-semibold">
                            {formatMoney(b.baseAmount + b.cleaningFee, currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : listings.length === 0 ? (
              <div className="rounded-2xl border border-[#EBEBEB] p-12 text-center space-y-3">
                <p className="font-semibold">You haven&apos;t listed any homes yet</p>
                <Link href="/host/listings/new" className="btn-airbnb inline-block rounded-xl px-5 py-2.5 text-sm font-semibold">
                  Airbnb your home
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((l) => (
                  <div key={l.id} className="rounded-2xl border border-[#DDDDDD] overflow-hidden flex flex-col bg-white">
                    <div className="relative aspect-[16/10] bg-[#F2F2F2]">
                      <img
                        src={l.images?.[0]?.imageUrl || "/images/udaipur_lake.jpg"}
                        alt={l.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold">
                        {l.status}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="font-semibold truncate">{l.title}</h3>
                          {l.avgRating > 0 && (
                            <span className="flex items-center gap-1 text-xs font-semibold shrink-0">
                              <Star className="h-3.5 w-3.5 fill-[#222222]" /> {l.avgRating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#717171]">{l.city}, {l.state}</p>
                        <p className="mt-1.5 text-sm font-bold">{formatMoney(l.pricePerNight, currency)} / night</p>
                      </div>
                      <div className="flex items-center gap-2 pt-3 border-t border-[#EBEBEB]">
                        <Link
                          href={`/listings/${l.id}`}
                          className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-[#DDDDDD] py-2 text-xs font-semibold hover:bg-[#F7F7F7]"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </Link>
                        <Link
                          href={`/host/listings/${l.id}/edit`}
                          className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-[#DDDDDD] py-2 text-xs font-semibold hover:bg-[#F7F7F7]"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Manage
                        </Link>
                        <button
                          onClick={() => handleDeleteListing(l.id)}
                          className="flex items-center justify-center rounded-lg border border-[#DDDDDD] px-3 py-2 text-xs text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function HostDashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <HostDashboardContent />
    </Suspense>
  );
}
