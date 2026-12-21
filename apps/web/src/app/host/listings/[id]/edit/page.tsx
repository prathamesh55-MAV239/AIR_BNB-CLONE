"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarOff, Trash2, Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { useApp } from "@/components/AppProvider";
import { apiRequest } from "@/lib/api";
import { formatFullDate } from "@/lib/format";
import type { Listing } from "@/lib/types";

function EditListingContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useApp();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState(5000);
  const [cleaningFee, setCleaningFee] = useState(0);
  const [status, setStatus] = useState("PUBLISHED");
  const [blockStart, setBlockStart] = useState("");
  const [blockEnd, setBlockEnd] = useState("");
  const [blockReason, setBlockReason] = useState("Maintenance");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await apiRequest<Listing>(`/listings/${params.id}`);
      setListing(data);
      setTitle(data.title);
      setPrice(data.pricePerNight);
      setCleaningFee(data.cleaningFee);
      setStatus(data.status);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveChanges(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest(`/listings/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify({ title, pricePerNight: price, cleaningFee, status }),
      });
      showToast("Listing updated");
      router.push("/host/dashboard");
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function addBlock(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest(`/listings/${params.id}/blocked-dates`, {
        method: "POST",
        body: JSON.stringify({ startDate: blockStart, endDate: blockEnd, reason: blockReason }),
      });
      setBlockStart("");
      setBlockEnd("");
      showToast("Dates blocked on calendar");
      load();
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  async function removeBlock(blockId: number) {
    try {
      await apiRequest(`/listings/${params.id}/blocked-dates/${blockId}`, { method: "DELETE" });
      showToast("Dates unblocked");
      load();
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#FF385C]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header compact />
      <main className="mx-auto max-w-[820px] px-4 sm:px-6 py-10 space-y-8">
        <Link href="/host/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Host Dashboard
        </Link>

        <h1 className="text-3xl font-bold">Manage Listing</h1>

        <form onSubmit={saveChanges} className="rounded-2xl border border-[#DDDDDD] p-6 space-y-5">
          <div>
            <label className="text-xs font-semibold text-[#717171]">Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm" />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-[#717171]">Price / night (₹)</label>
              <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm font-bold" />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#717171]">Cleaning fee (₹)</label>
              <input type="number" value={cleaningFee} onChange={(e) => setCleaningFee(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm font-bold" />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#717171]">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm font-semibold">
                <option value="PUBLISHED">Published</option>
                <option value="UNLISTED">Unlisted</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>
          </div>
          <button disabled={saving} className="btn-airbnb rounded-xl px-6 py-3 text-sm font-semibold">
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>

        {/* Calendar Blocking */}
        <section className="rounded-2xl border border-[#DDDDDD] p-6 space-y-5">
          <div className="flex items-center gap-2">
            <CalendarOff className="h-5 w-5 text-[#FF385C]" />
            <h2 className="text-lg font-bold">Block calendar dates</h2>
          </div>

          <form onSubmit={addBlock} className="grid sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="text-xs text-[#717171]">Start date</label>
              <input required type="date" value={blockStart} onChange={(e) => setBlockStart(e.target.value)} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-[#717171]">End date</label>
              <input required type="date" value={blockEnd} onChange={(e) => setBlockEnd(e.target.value)} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-[#717171]">Reason</label>
              <input value={blockReason} onChange={(e) => setBlockReason(e.target.value)} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-3 py-2.5 text-sm" />
            </div>
            <button type="submit" className="rounded-xl bg-[#222222] py-2.5 text-sm font-semibold text-white">
              Block dates
            </button>
          </form>

          <div className="space-y-2">
            {listing?.unavailableRanges
              ?.filter((r) => r.type === "BLOCKED")
              .map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-xl bg-[#F7F7F7] px-4 py-3 text-sm">
                  <span>
                    <strong>{formatFullDate(b.start)} – {formatFullDate(b.end)}</strong> · {b.reason}
                  </span>
                  {b.id && (
                    <button onClick={() => removeBlock(b.id!)} className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function EditListingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <EditListingContent />
    </Suspense>
  );
}
