"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Globe,
  Menu,
  Search,
  User as UserIcon,
  Minus,
  Plus,
  Heart,
  MessageSquare,
  Briefcase,
  Home,
  LogOut,
  PlusCircle,
  Settings,
  Sun,
  Moon,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { POPULAR_DESTINATIONS } from "@/lib/constants";
import { cn } from "@/lib/format";

function AirbnbLogo() {
  return (
    <Link href="/" className="flex items-center gap-2 shrink-0 group">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        className="text-[#FF385C] transition-transform group-hover:scale-105"
      >
        <path
          d="M16 1C13.6 1 11.7 2.8 10.6 5.2L4.2 18.6C2.8 21.6 3 25.1 4.9 27.6C6.7 30 9.6 31 12.2 30.3C14 29.8 15.1 28.6 16 27.4C16.9 28.6 18 29.8 19.8 30.3C22.4 31 25.3 30 27.1 27.6C29 25.1 29.2 21.6 27.8 18.6L21.4 5.2C20.3 2.8 18.4 1 16 1ZM16 24.4C14.8 22.8 13.7 20.9 13.7 19C13.7 17.5 14.7 16.4 16 16.4C17.3 16.4 18.3 17.5 18.3 19C18.3 20.9 17.2 22.8 16 24.4ZM25.1 26.1C23.9 27.7 22 28.2 20.4 27.8C19.2 27.5 18.2 26.7 17.3 25.6C19.3 23.2 20.8 20.9 20.8 19C20.8 16.2 18.7 14 16 14C13.3 14 11.2 16.2 11.2 19C11.2 20.9 12.7 23.2 14.7 25.6C13.8 26.7 12.8 27.5 11.6 27.8C10 28.2 8.1 27.7 6.9 26.1C5.5 24.3 5.5 21.8 6.5 19.6L12.8 6.3C13.6 4.7 14.7 3.5 16 3.5C17.3 3.5 18.4 4.7 19.2 6.3L25.5 19.6C26.5 21.8 26.5 24.3 25.1 26.1Z"
          fill="currentColor"
        />
      </svg>
      <span className="hidden lg:block text-[21px] font-bold tracking-tight text-[#FF385C]">
        airbnb
      </span>
    </Link>
  );
}

export function Header({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, logout, openAuthModal, currency, setCurrency, theme, toggleTheme } = useApp();

  const [tab, setTab] = useState<"stays" | "experiences">("stays");
  const [expanded, setExpanded] = useState(false);
  const [activeField, setActiveField] = useState<"where" | "dates" | "who" | null>(null);

  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "");
  const [adults, setAdults] = useState(Number(searchParams.get("adults")) || 2);
  const [children, setChildren] = useState(Number(searchParams.get("children")) || 0);
  const [infants, setInfants] = useState(0);
  const [pets, setPets] = useState(0);

  const [menuOpen, setMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const totalGuests = adults + children;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setCurrencyOpen(false);
        setActiveField(null);
        setExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function handleSearch(e?: React.FormEvent) {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (totalGuests > 0) params.set("guests", String(totalGuests));
    if (adults) params.set("adults", String(adults));
    if (children) params.set("children", String(children));
    setActiveField(null);
    setExpanded(false);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-[#EBEBEB] bg-white/98 backdrop-blur-md"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Top Row */}
        <div className="flex h-20 items-center justify-between gap-4">
          <AirbnbLogo />

          {/* Center Tabs / Compact Pill */}
          {!compact && !expanded ? (
            <div className="hidden md:flex items-center gap-1">
              <button
                onClick={() => setTab("stays")}
                className={cn(
                  "rounded-full px-4 py-2 text-[15px] transition",
                  tab === "stays"
                    ? "font-semibold text-[#222222]"
                    : "font-normal text-[#717171] hover:bg-[#F7F7F7] hover:text-[#222222]"
                )}
              >
                Homes
              </button>
              <button
                onClick={() => {
                  setTab("experiences");
                  router.push("/search?category=Heritage");
                }}
                className={cn(
                  "rounded-full px-4 py-2 text-[15px] transition",
                  tab === "experiences"
                    ? "font-semibold text-[#222222]"
                    : "font-normal text-[#717171] hover:bg-[#F7F7F7] hover:text-[#222222]"
                )}
              >
                Experiences
              </button>
            </div>
          ) : null}

          {/* Compact Trigger Pill (on mobile, detail pages, or collapsed search) */}
          <button
            onClick={() => {
              setExpanded(true);
              setActiveField("where");
            }}
            className={cn(
              "flex items-center rounded-full border border-[#DDDDDD] bg-white py-1.5 pl-4 pr-2 search-shadow search-shadow-hover transition-all",
              compact || expanded ? "flex md:flex" : "flex md:hidden",
              expanded && "hidden md:hidden"
            )}
          >
            <span className="truncate max-w-[120px] sm:max-w-[160px] pr-3 text-sm font-semibold text-[#222222] border-r border-[#DDDDDD]">
              {location || "Anywhere"}
            </span>
            <span className="hidden sm:inline px-3 text-sm font-semibold text-[#222222] border-r border-[#DDDDDD]">
              {checkIn && checkOut ? `${checkIn.slice(5)} – ${checkOut.slice(5)}` : "Any week"}
            </span>
            <span className="hidden sm:inline px-3 text-sm text-[#717171]">
              {totalGuests > 0 ? `${totalGuests} guests` : "Add guests"}
            </span>
            <span className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#FF385C] text-white">
              <Search className="h-3.5 w-3.5 stroke-[2.6]" />
            </span>
          </button>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Link
              href={user ? "/host/listings/new" : "#"}
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  openAuthModal("login");
                }
              }}
              className="hidden sm:inline-flex rounded-full px-3.5 py-2.5 text-sm font-semibold text-[#222222] hover:bg-[#F7F7F7] transition"
            >
              Airbnb your home
            </Link>

            {/* Theme Toggle (Light / Dark Mode) */}
            <button
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="interactive-pill flex h-10 w-10 items-center justify-center rounded-full border border-transparent hover:border-[#DDDDDD] hover:bg-[#F7F7F7]"
            >
              {theme === "dark" ? (
                <Sun className="h-[18px] w-[18px] text-amber-400 transition-transform duration-300 rotate-0" />
              ) : (
                <Moon className="h-[18px] w-[18px] text-[#222222] transition-transform duration-300" />
              )}
            </button>

            {/* Currency & Locale Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  setCurrencyOpen((v) => !v);
                  setMenuOpen(false);
                }}
                aria-label="Choose currency"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#F7F7F7] transition"
              >
                <Globe className="h-[18px] w-[18px] text-[#222222]" />
              </button>
              {currencyOpen && (
                <div className="absolute right-0 top-12 w-52 rounded-2xl border border-[#EBEBEB] bg-white p-2 shadow-xl animate-scale-in">
                  <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#717171]">
                    Currency
                  </p>
                  <button
                    onClick={() => {
                      setCurrency("INR");
                      setCurrencyOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm hover:bg-[#F7F7F7]",
                      currency === "INR" && "bg-[#F7F7F7] font-semibold"
                    )}
                  >
                    <span>Indian rupee</span>
                    <span className="text-[#717171]">₹ INR</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrency("USD");
                      setCurrencyOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm hover:bg-[#F7F7F7]",
                      currency === "USD" && "bg-[#F7F7F7] font-semibold"
                    )}
                  >
                    <span>US dollar</span>
                    <span className="text-[#717171]">$ USD</span>
                  </button>
                </div>
              )}
            </div>

            {/* User Hamburger Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setMenuOpen((v) => !v);
                  setCurrencyOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-full border border-[#DDDDDD] py-1.5 pl-3 pr-1.5 hover:shadow-md transition"
              >
                <Menu className="h-4 w-4 text-[#222222]" />
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : user ? (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#222222] text-xs font-semibold text-white">
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#717171] text-white">
                    <UserIcon className="h-4 w-4" />
                  </div>
                )}
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-13 w-64 rounded-2xl border border-[#EBEBEB] bg-white py-2 shadow-2xl animate-scale-in z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-2.5 border-b border-[#EBEBEB]">
                        <p className="text-sm font-semibold text-[#222222] truncate">{user.fullName}</p>
                        <p className="text-xs text-[#717171] truncate">{user.email}</p>
                      </div>
                      <Link
                        href="/messages"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium hover:bg-[#F7F7F7]"
                      >
                        <MessageSquare className="h-4 w-4 text-[#717171]" /> Messages
                      </Link>
                      <Link
                        href="/trips"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium hover:bg-[#F7F7F7]"
                      >
                        <Briefcase className="h-4 w-4 text-[#717171]" /> Trips
                      </Link>
                      <Link
                        href="/wishlists"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium hover:bg-[#F7F7F7]"
                      >
                        <Heart className="h-4 w-4 text-[#717171]" /> Wishlists
                      </Link>
                      <div className="my-1.5 border-t border-[#EBEBEB]" />
                      <Link
                        href="/host/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium hover:bg-[#F7F7F7]"
                      >
                        <Home className="h-4 w-4 text-[#717171]" /> Host dashboard
                      </Link>
                      <Link
                        href="/host/listings/new"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium hover:bg-[#F7F7F7]"
                      >
                        <PlusCircle className="h-4 w-4 text-[#717171]" /> Airbnb your home
                      </Link>
                      <Link
                        href="/account"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium hover:bg-[#F7F7F7]"
                      >
                        <Settings className="h-4 w-4 text-[#717171]" /> Account
                      </Link>
                      <div className="my-1.5 border-t border-[#EBEBEB]" />
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-[#222222] hover:bg-[#F7F7F7]"
                      >
                        <LogOut className="h-4 w-4 text-[#717171]" /> Log out
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          openAuthModal("signup");
                        }}
                        className="block w-full px-4 py-2.5 text-left text-sm font-semibold hover:bg-[#F7F7F7]"
                      >
                        Sign up
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          openAuthModal("login");
                        }}
                        className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[#F7F7F7]"
                      >
                        Log in
                      </button>
                      <div className="my-1.5 border-t border-[#EBEBEB]" />
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          openAuthModal("login");
                        }}
                        className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[#F7F7F7]"
                      >
                        Airbnb your home
                      </button>
                      <Link
                        href="/search"
                        onClick={() => setMenuOpen(false)}
                        className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[#F7F7F7]"
                      >
                        Explore all stays
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Expanded Signature 3-Segment Airbnb Search Pill */}
        {(!compact || expanded) && (
          <div className={cn("pb-4 md:pb-5 flex justify-center", compact && !expanded && "hidden")}>
            <form
              onSubmit={handleSearch}
              className="relative flex w-full max-w-[850px] flex-col md:flex-row items-stretch md:items-center rounded-[28px] md:rounded-full border border-[#DDDDDD] bg-white search-shadow"
            >
              {/* WHERE */}
              <div
                onClick={() => setActiveField("where")}
                className={cn(
                  "flex-1 cursor-pointer rounded-full px-6 py-3 transition",
                  activeField === "where" ? "bg-white shadow-lg ring-1 ring-[#EBEBEB]" : "hover:bg-[#EBEBEB]/60"
                )}
              >
                <label className="block text-[12px] font-bold text-[#222222]">Where</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onFocus={() => setActiveField("where")}
                  placeholder="Search destinations"
                  className="w-full bg-transparent text-sm text-[#222222] placeholder:text-[#717171] focus:outline-none"
                />
              </div>

              <div className="hidden md:block h-8 w-px bg-[#DDDDDD]" />

              {/* CHECK IN */}
              <div
                onClick={() => setActiveField("dates")}
                className={cn(
                  "flex-[0.72] cursor-pointer rounded-full px-5 py-3 transition",
                  activeField === "dates" ? "bg-white shadow-lg ring-1 ring-[#EBEBEB]" : "hover:bg-[#EBEBEB]/60"
                )}
              >
                <label className="block text-[12px] font-bold text-[#222222]">Check in</label>
                <input
                  type="date"
                  value={checkIn}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-transparent text-sm text-[#222222] focus:outline-none cursor-pointer"
                />
              </div>

              <div className="hidden md:block h-8 w-px bg-[#DDDDDD]" />

              {/* CHECK OUT */}
              <div
                onClick={() => setActiveField("dates")}
                className={cn(
                  "flex-[0.72] cursor-pointer rounded-full px-5 py-3 transition",
                  activeField === "dates" ? "bg-white shadow-lg ring-1 ring-[#EBEBEB]" : "hover:bg-[#EBEBEB]/60"
                )}
              >
                <label className="block text-[12px] font-bold text-[#222222]">Check out</label>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || new Date().toISOString().split("T")[0]}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full bg-transparent text-sm text-[#222222] focus:outline-none cursor-pointer"
                />
              </div>

              <div className="hidden md:block h-8 w-px bg-[#DDDDDD]" />

              {/* WHO + Search CTA */}
              <div
                onClick={() => setActiveField("who")}
                className={cn(
                  "flex-[1] flex items-center justify-between cursor-pointer rounded-full pl-5 pr-2 py-2 transition",
                  activeField === "who" ? "bg-white shadow-lg ring-1 ring-[#EBEBEB]" : "hover:bg-[#EBEBEB]/60"
                )}
              >
                <div>
                  <span className="block text-[12px] font-bold text-[#222222]">Who</span>
                  <span className="text-sm text-[#717171]">
                    {totalGuests > 0 ? `${totalGuests} guest${totalGuests > 1 ? "s" : ""}` : "Add guests"}
                  </span>
                </div>
                <button
                  type="submit"
                  className="btn-airbnb flex h-12 items-center gap-2 rounded-full px-4 font-semibold text-sm shrink-0"
                >
                  <Search className="h-4 w-4 stroke-[2.5]" />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>

              {/* Destination Suggestions Popover */}
              {activeField === "where" && (
                <div className="absolute left-0 top-full mt-3 w-full md:w-[400px] rounded-3xl border border-[#EBEBEB] bg-white p-5 shadow-2xl animate-scale-in z-50">
                  <p className="mb-3 text-xs font-semibold text-[#717171]">Suggested destinations</p>
                  <div className="grid gap-1 max-h-72 overflow-y-auto">
                    {POPULAR_DESTINATIONS.filter(
                      (d) => !location || d.city.toLowerCase().includes(location.toLowerCase())
                    ).map((dest) => (
                      <button
                        type="button"
                        key={dest.city}
                        onClick={() => {
                          setLocation(dest.city);
                          setActiveField("dates");
                        }}
                        className="flex items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-left hover:bg-[#F7F7F7] transition"
                      >
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7F7F7] text-xl">
                          {dest.emoji}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#222222]">{dest.city}</p>
                          <p className="text-xs text-[#717171]">{dest.subtitle}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Guest Counter Popover */}
              {activeField === "who" && (
                <div className="absolute right-0 top-full mt-3 w-full md:w-[380px] rounded-3xl border border-[#EBEBEB] bg-white p-6 shadow-2xl animate-scale-in z-50">
                  {[
                    { label: "Adults", sub: "Ages 13 or above", val: adults, set: setAdults, min: 1 },
                    { label: "Children", sub: "Ages 2–12", val: children, set: setChildren, min: 0 },
                    { label: "Infants", sub: "Under 2", val: infants, set: setInfants, min: 0 },
                    { label: "Pets", sub: "Bringing a service animal?", val: pets, set: setPets, min: 0 },
                  ].map((row, idx) => (
                    <div
                      key={row.label}
                      className={cn(
                        "flex items-center justify-between py-4",
                        idx < 3 && "border-b border-[#EBEBEB]"
                      )}
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#222222]">{row.label}</p>
                        <p className="text-xs text-[#717171]">{row.sub}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={row.val <= row.min}
                          onClick={() => row.set((v) => Math.max(row.min, v - 1))}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B0B0B0] text-[#717171] hover:border-[#222222] hover:text-[#222222] disabled:opacity-30"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-medium">{row.val}</span>
                        <button
                          type="button"
                          onClick={() => row.set((v) => Math.min(12, v + 1))}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B0B0B0] text-[#717171] hover:border-[#222222] hover:text-[#222222]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
