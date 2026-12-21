"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { apiRequest, getAccessToken, setAccessToken } from "@/lib/api";
import type { CurrencyCode } from "@/lib/format";
import type { User } from "@/lib/types";

interface ToastItem {
  id: number;
  type: "success" | "error" | "info";
  message: string;
}

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  setSession: (accessToken: string, user: User) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  authModalOpen: boolean;
  authModalMode: "login" | "signup";
  openAuthModal: (mode?: "login" | "signup") => void;
  closeAuthModal: () => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  showTotalWithTaxes: boolean;
  setShowTotalWithTaxes: (v: boolean) => void;
  savedIds: Set<number>;
  toggleWishlist: (listingId: number) => Promise<boolean>;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "signup">("login");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [currency, setCurrencyState] = useState<CurrencyCode>("INR");
  const [showTotalWithTaxes, setShowTotalWithTaxes] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const loadWishlists = useCallback(async () => {
    try {
      const { data } = await apiRequest<Array<{ listing: { id: number } }>>("/wishlists");
      setSavedIds(new Set(data.map((w) => w.listing.id)));
    } catch {
      // ignore if unauth
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setSavedIds(new Set());
      setAuthLoading(false);
      return;
    }
    try {
      const { data } = await apiRequest<User>("/auth/me");
      setUser(data);
      await loadWishlists();
    } catch {
      setAccessToken(null);
      setUser(null);
      setSavedIds(new Set());
    } finally {
      setAuthLoading(false);
    }
  }, [loadWishlists]);

  useEffect(() => {
    const savedCurr = typeof window !== "undefined" ? localStorage.getItem("airbnb_currency") : null;
    if (savedCurr === "USD" || savedCurr === "INR") setCurrencyState(savedCurr);
    const savedTheme = typeof window !== "undefined" ? localStorage.getItem("airbnb_theme") : null;
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
    refreshUser();
  }, [refreshUser]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      if (typeof window !== "undefined") {
        localStorage.setItem("airbnb_theme", next);
        document.documentElement.setAttribute("data-theme", next);
      }
      return next;
    });
  }, []);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    if (typeof window !== "undefined") localStorage.setItem("airbnb_currency", c);
  }, []);

  const setSession = useCallback(
    (accessToken: string, newUser: User) => {
      setAccessToken(accessToken);
      setUser(newUser);
      setAuthModalOpen(false);
      loadWishlists();
    },
    [loadWishlists]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setAccessToken(null);
    setUser(null);
    setSavedIds(new Set());
    showToast("Logged out successfully", "info");
  }, [showToast]);

  const openAuthModal = useCallback((mode: "login" | "signup" = "login") => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const toggleWishlist = useCallback(
    async (listingId: number) => {
      if (!user) {
        openAuthModal("login");
        return false;
      }
      const wasSaved = savedIds.has(listingId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.delete(listingId);
        else next.add(listingId);
        return next;
      });
      try {
        const { data } = await apiRequest<{ saved: boolean }>(`/wishlists/${listingId}`, {
          method: "POST",
        });
        showToast(data.saved ? "Saved to your wishlist" : "Removed from wishlist", "info");
        return data.saved;
      } catch {
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (wasSaved) next.add(listingId);
          else next.delete(listingId);
          return next;
        });
        showToast("Could not update wishlist", "error");
        return wasSaved;
      }
    },
    [user, savedIds, openAuthModal, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        setSession,
        refreshUser,
        logout,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        theme,
        toggleTheme,
        currency,
        setCurrency,
        showTotalWithTaxes,
        setShowTotalWithTaxes,
        savedIds,
        toggleWishlist,
        showToast,
      }}
    >
      {children}

      {/* Floating Toast Container */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-[#222222] px-5 py-3 text-sm font-medium text-white shadow-xl animate-scale-in"
          >
            {t.type === "success" && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            {t.type === "error" && <AlertCircle className="h-4 w-4 text-rose-400" />}
            <span>{t.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="ml-1 text-neutral-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
