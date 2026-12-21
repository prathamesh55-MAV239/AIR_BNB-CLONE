"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ListingCard } from "@/components/ListingCard";
import { useApp } from "@/components/AppProvider";
import { apiRequest } from "@/lib/api";
import type { Listing } from "@/lib/types";

function WishlistsContent() {
  const { user, authLoading, openAuthModal, savedIds } = useApp();
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await apiRequest<Array<{ listing: Listing }>>("/wishlists");
      setItems(data.map((w) => w.listing));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) load();
  }, [authLoading, load, savedIds.size]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header compact />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 lg:px-10 py-10">
        <h1 className="text-3xl font-bold mb-2">Wishlists</h1>
        <p className="text-sm text-[#717171] mb-8">Your favourite stays saved for future getaways.</p>

        {!user && !authLoading ? (
          <div className="rounded-3xl border border-[#EBEBEB] p-12 text-center space-y-4">
            <Heart className="h-10 w-10 mx-auto text-[#FF385C]" />
            <h2 className="text-xl font-semibold">Log in to view your wishlists</h2>
            <button onClick={() => openAuthModal("login")} className="btn-airbnb rounded-xl px-6 py-3 text-sm font-semibold">
              Log in
            </button>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#FF385C]" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-[#EBEBEB] p-12 text-center space-y-4">
            <h2 className="text-xl font-semibold">No saved stays yet</h2>
            <p className="text-sm text-[#717171]">Tap the heart icon on any listing to save it here.</p>
            <Link href="/" className="inline-block rounded-xl border border-[#222222] px-6 py-3 text-sm font-semibold hover:bg-[#F7F7F7]">
              Explore homes
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {items.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function WishlistsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <WishlistsContent />
    </Suspense>
  );
}
