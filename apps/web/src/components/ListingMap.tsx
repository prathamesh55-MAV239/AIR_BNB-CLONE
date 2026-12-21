"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Listing } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { useApp } from "./AppProvider";

interface ListingMapProps {
  listings: Listing[];
  hoveredId?: number | null;
  onSelectListing?: (id: number) => void;
  singleCenter?: { lat: number; lng: number; zoom?: number; radiusMeters?: number };
  className?: string;
}

export function ListingMap({
  listings,
  hoveredId,
  singleCenter,
  className = "h-full w-full",
}: ListingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<number, L.Marker>>(new Map());
  const { currency } = useApp();

  // Initialize Leaflet map with free, zero-API-key OpenStreetMap tiles
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = singleCenter
      ? [singleCenter.lat, singleCenter.lng]
      : [20.5937, 78.9629];
    const initialZoom = singleCenter?.zoom ?? 5;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: true,
      scrollWheelZoom: !singleCenter,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    if (singleCenter?.radiusMeters) {
      L.circle([singleCenter.lat, singleCenter.lng], {
        radius: singleCenter.radiusMeters,
        color: "#FF385C",
        fillColor: "#FF385C",
        fillOpacity: 0.16,
        weight: 1.5,
      }).addTo(map);

      L.marker([singleCenter.lat, singleCenter.lng], {
        icon: L.divIcon({
          className: "airbnb-price-marker",
          html: `<div style="width:44px;height:44px;border-radius:9999px;background:#FF385C;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(255,56,92,0.45);border:3px solid white;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg></div>`,
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        }),
      }).addTo(map);
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, [singleCenter]);

  // Render Airbnb-style price pill markers with theme-aware popups
  useEffect(() => {
    const map = mapRef.current;
    if (!map || singleCenter) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    if (listings.length === 0) return;

    const bounds = L.latLngBounds([]);

    for (const listing of listings) {
      const priceLabel = formatMoney(listing.pricePerNight, currency);
      const isHovered = hoveredId === listing.id;
      const icon = L.divIcon({
        className: "airbnb-price-marker",
        html: `<div class="price-pill ${isHovered ? "active" : ""}">${priceLabel}</div>`,
        iconSize: [76, 30],
        iconAnchor: [38, 15],
      });

      const cover = listing.images?.[0]?.imageUrl || "/images/udaipur_lake.jpg";
      const ratingHtml =
        listing.avgRating > 0
          ? `<span style="font-size:12px;font-weight:600;color:var(--ink);">★ ${listing.avgRating.toFixed(2)}</span>`
          : "";

      const popupHtml = `
        <a href="/listings/${listing.id}" style="display:block;text-decoration:none;color:var(--ink);background:var(--bg-surface);">
          <div style="width:260px;height:165px;overflow:hidden;background:var(--bg-subtle);">
            <img src="${cover}" alt="${listing.title.replace(/"/g, "&quot;")}" style="width:100%;height:100%;object-fit:cover;" />
          </div>
          <div style="padding:12px 14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${listing.city}, ${listing.state}</strong>
              ${ratingHtml}
            </div>
            <p style="margin:3px 0 6px;font-size:12px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${listing.title}</p>
            <div style="font-size:14px;"><strong>${priceLabel}</strong> <span style="color:var(--ink-muted);">night</span></div>
          </div>
        </a>
      `;

      const marker = L.marker([listing.latitude, listing.longitude], {
        icon,
        zIndexOffset: isHovered ? 1000 : 0,
      })
        .addTo(map)
        .bindPopup(popupHtml, { maxWidth: 260 });

      markersRef.current.set(listing.id, marker);
      bounds.extend([listing.latitude, listing.longitude]);
    }

    if (bounds.isValid() && listings.length > 0) {
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 12 });
    }
  }, [listings, currency, singleCenter]);

  // Highlight hovered marker smoothly
  useEffect(() => {
    if (singleCenter) return;
    markersRef.current.forEach((marker, id) => {
      const listing = listings.find((l) => l.id === id);
      if (!listing) return;
      const isHovered = hoveredId === id;
      const priceLabel = formatMoney(listing.pricePerNight, currency);
      marker.setIcon(
        L.divIcon({
          className: "airbnb-price-marker",
          html: `<div class="price-pill ${isHovered ? "active" : ""}">${priceLabel}</div>`,
          iconSize: [76, 30],
          iconAnchor: [38, 15],
        })
      );
      marker.setZIndexOffset(isHovered ? 1000 : 0);
    });
  }, [hoveredId, listings, currency, singleCenter]);

  return <div ref={containerRef} className={className} />;
}
