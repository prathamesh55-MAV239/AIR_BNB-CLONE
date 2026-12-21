"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Home, Save } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { apiRequest } from "@/lib/api";
import type { User } from "@/lib/types";

function AccountContent() {
  const { user, refreshUser, openAuthModal, setSession, showToast } = useApp();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone || "");
      setLocation(user.location || "");
      setBio(user.bio || "");
    }
  }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest<User>("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ fullName, phone, location, bio }),
      });
      await refreshUser();
      showToast("Profile updated successfully");
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function becomeHost() {
    try {
      const { data } = await apiRequest<{ accessToken: string; user: User }>("/users/me/become-host", {
        method: "POST",
      });
      setSession(data.accessToken, data.user);
      showToast("You're now a Host! Create your first listing.");
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header compact />
      <main className="mx-auto w-full max-w-[820px] flex-1 px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-bold mb-2">Account</h1>
        <p className="text-sm text-[#717171] mb-8">Manage your profile information and hosting status.</p>

        {!user ? (
          <div className="rounded-3xl border border-[#EBEBEB] p-12 text-center space-y-4">
            <p className="text-lg font-semibold">Please log in to edit your account.</p>
            <button onClick={() => openAuthModal("login")} className="btn-airbnb rounded-xl px-6 py-3 text-sm font-semibold">
              Log in
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DDDDDD] p-6 bg-[#FAFAFA]">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#222222] text-2xl font-bold text-white">
                  {user.fullName.charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    {user.fullName}
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  </h2>
                  <p className="text-sm text-[#717171]">{user.email} · Role: {user.role}</p>
                </div>
              </div>
              {user.role === "GUEST" ? (
                <button onClick={becomeHost} className="btn-airbnb rounded-xl px-5 py-2.5 text-sm font-semibold flex items-center gap-2">
                  <Home className="h-4 w-4" /> Become a Host
                </button>
              ) : (
                <Link href="/host/dashboard" className="rounded-xl bg-[#222222] px-5 py-2.5 text-sm font-semibold text-white">
                  Open Host Dashboard
                </Link>
              )}
            </div>

            <form onSubmit={handleSave} className="rounded-2xl border border-[#DDDDDD] p-6 space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#717171]">Full name</label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm focus:border-[#222222] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#717171]">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm focus:border-[#222222] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#717171]">Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Mumbai, India"
                  className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm focus:border-[#222222] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#717171]">About you</label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell hosts and guests a bit about yourself..."
                  className="mt-1 w-full rounded-xl border border-[#B0B0B0] p-3.5 text-sm focus:border-[#222222] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#222222] px-6 py-3 text-sm font-semibold text-white hover:bg-black"
              >
                <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save changes"}
              </button>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <AccountContent />
    </Suspense>
  );
}
