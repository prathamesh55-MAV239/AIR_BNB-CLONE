"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, X, Check, Loader2, ArrowLeft, ArrowRight } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { apiRequest } from "@/lib/api";
import { AMENITIES_CATALOG, CATEGORIES, PROPERTY_TYPES } from "@/lib/constants";
import { cn } from "@/lib/format";
import type { Listing } from "@/lib/types";

const SAMPLE_GALLERY = [
  "/images/goa_villa.jpg",
  "/images/jaipur_haveli.jpg",
  "/images/manali_cabin.jpg",
  "/images/kerala_houseboat.jpg",
  "/images/udaipur_lake.jpg",
];

export default function NewListingWizard() {
  const router = useRouter();
  const { user, openAuthModal, showToast, refreshUser } = useApp();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [propertyType, setPropertyType] = useState("VILLA");
  const [roomType, setRoomType] = useState("Entire home");
  const [category, setCategory] = useState("Amazing views");
  const [city, setCity] = useState("Goa");
  const [stateName, setStateName] = useState("Goa");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState(15.5937);
  const [longitude, setLongitude] = useState(73.7432);
  const [maxGuests, setMaxGuests] = useState(4);
  const [bedrooms, setBedrooms] = useState(2);
  const [beds, setBeds] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [amenities, setAmenities] = useState<string[]>(["wifi", "ac", "kitchen", "parking"]);
  const [images, setImages] = useState<string[]>(["/images/goa_villa.jpg"]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pricePerNight, setPricePerNight] = useState(8500);
  const [cleaningFee, setCleaningFee] = useState(1200);
  const [cancellationPolicy, setCancellationPolicy] = useState<"FLEXIBLE" | "MODERATE" | "STRICT">("MODERATE");

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    if (!user) {
      openAuthModal("login");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("images", f));
      const { data } = await apiRequest<Array<{ imageUrl: string }>>("/uploads", {
        method: "POST",
        body: formData,
      });
      setImages((prev) => [...prev, ...data.map((d) => d.imageUrl)]);
      showToast(`Uploaded ${data.length} photo(s)`);
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setUploading(false);
    }
  }

  function toggleAmenity(id: string) {
    setAmenities((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  async function publishListing() {
    if (!user) {
      openAuthModal("login");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await apiRequest<Listing>("/listings", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          propertyType,
          roomType,
          category,
          pricePerNight,
          cleaningFee,
          address: address || `${city}, ${stateName}`,
          city,
          state: stateName,
          country: "India",
          latitude,
          longitude,
          maxGuests,
          bedrooms,
          beds,
          bathrooms,
          amenities,
          cancellationPolicy,
          images: images.map((url, idx) => ({ imageUrl: url, orderIndex: idx, isCover: idx === 0 })),
        }),
      });
      await refreshUser();
      showToast("Congratulations! Your listing is now live.");
      router.push(`/listings/${data.id}`);
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="h-20 border-b border-[#EBEBEB] px-6 lg:px-12 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-[#FF385C]">airbnb</Link>
        <span className="text-xs font-semibold text-[#717171]">Step {step} of 4</span>
        <Link href="/host/dashboard" className="rounded-full border border-[#DDDDDD] px-4 py-2 text-xs font-semibold hover:border-[#222222]">
          Save &amp; exit
        </Link>
      </header>

      {/* Progress Bar */}
      <div className="h-1 bg-[#EBEBEB]">
        <div className="h-full bg-[#222222] transition-all duration-300" style={{ width: `${(step / 4) * 100}%` }} />
      </div>

      <main className="mx-auto w-full max-w-[760px] flex-1 px-6 py-12">
        {step === 1 && (
          <div className="space-y-8 animate-scale-in">
            <div>
              <h1 className="text-3xl font-bold mb-2">Which of these best describes your place?</h1>
              <p className="text-sm text-[#717171]">Choose a property type and category so guests can find you easily.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PROPERTY_TYPES.map((pt) => (
                <button
                  key={pt.id}
                  onClick={() => setPropertyType(pt.id)}
                  className={cn(
                    "rounded-2xl border p-5 text-left font-semibold transition",
                    propertyType === pt.id ? "border-[#222222] bg-[#F7F7F7] ring-1 ring-[#222222]" : "border-[#DDDDDD] hover:border-[#222222]"
                  )}
                >
                  {pt.label}
                </button>
              ))}
            </div>
            <div>
              <label className="text-sm font-semibold block mb-2">Category</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.filter((c) => c.id !== "Icons").map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-xs font-semibold",
                      category === c.id ? "border-[#222222] bg-[#222222] text-white" : "border-[#DDDDDD]"
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold block mb-2">Type of space</label>
              <div className="grid grid-cols-3 gap-3">
                {["Entire home", "Private room", "Shared room"].map((rt) => (
                  <button
                    key={rt}
                    onClick={() => setRoomType(rt)}
                    className={cn(
                      "rounded-xl border py-3 text-sm font-semibold",
                      roomType === rt ? "border-[#222222] bg-[#F7F7F7] ring-1 ring-[#222222]" : "border-[#DDDDDD]"
                    )}
                  >
                    {rt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-scale-in">
            <div>
              <h1 className="text-3xl font-bold mb-2">Where is your place located?</h1>
              <p className="text-sm text-[#717171]">Exact street address is only shared with confirmed guests.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#717171]">City</label>
                <input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#717171]">State</label>
                <input value={stateName} onChange={(e) => setStateName(e.target.value)} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#717171]">Street Address</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Lane 4, Assagao Village..." className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#717171]">Latitude</label>
                <input type="number" step="0.0001" value={latitude} onChange={(e) => setLatitude(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#717171]">Longitude</label>
                <input type="number" step="0.0001" value={longitude} onChange={(e) => setLongitude(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              {[
                { label: "Guests", val: maxGuests, set: setMaxGuests },
                { label: "Bedrooms", val: bedrooms, set: setBedrooms },
                { label: "Beds", val: beds, set: setBeds },
                { label: "Bathrooms", val: bathrooms, set: setBathrooms },
              ].map((f) => (
                <div key={f.label} className="rounded-xl border border-[#DDDDDD] p-3">
                  <label className="text-xs text-[#717171]">{f.label}</label>
                  <input type="number" min={1} max={20} value={f.val} onChange={(e) => f.set(Number(e.target.value))} className="w-full text-lg font-bold focus:outline-none" />
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8 animate-scale-in">
            <div>
              <h1 className="text-3xl font-bold mb-2">Stand out with photos &amp; amenities</h1>
              <p className="text-sm text-[#717171]">Upload real photos from your device or add sample shots for preview.</p>
            </div>

            <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#B0B0B0] p-8 cursor-pointer hover:bg-[#F7F7F7] transition">
              {uploading ? <Loader2 className="h-7 w-7 animate-spin text-[#FF385C]" /> : <Upload className="h-7 w-7 text-[#717171]" />}
              <span className="text-sm font-semibold">Click to upload photos (JPG, PNG, WebP)</span>
              <input type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden" />
            </label>

            <div className="flex flex-wrap gap-2">
              {SAMPLE_GALLERY.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => !images.includes(url) && setImages((p) => [...p, url])}
                  className="rounded-full border border-[#DDDDDD] px-3 py-1.5 text-xs font-medium hover:border-[#222222]"
                >
                  + Add {url.split("/").pop()?.replace(".jpg", "")}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((url, idx) => (
                <div key={url + idx} className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F2F2F2]">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold">
                      Cover
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setImages((p) => p.filter((_, i) => i !== idx))}
                    className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <div>
              <h3 className="font-semibold mb-3">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {AMENITIES_CATALOG.map((am) => {
                  const active = amenities.includes(am.id);
                  return (
                    <button
                      key={am.id}
                      type="button"
                      onClick={() => toggleAmenity(am.id)}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold",
                        active ? "border-[#222222] bg-[#222222] text-white" : "border-[#DDDDDD]"
                      )}
                    >
                      {active && <Check className="h-3 w-3" />} {am.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-scale-in">
            <div>
              <h1 className="text-3xl font-bold mb-2">Now, describe &amp; price your stay</h1>
              <p className="text-sm text-[#717171]">You can always update pricing and availability later.</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#717171]">Listing Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Sunlit Portuguese Villa with Private Pool in Assagao"
                className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#717171]">Description (min 20 characters)</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share what makes your home unforgettable — architecture, views, nearby beaches or cafés..."
                className="mt-1 w-full rounded-xl border border-[#B0B0B0] p-3.5 text-sm"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#717171]">Price per night (₹ INR)</label>
                <input type="number" min={500} value={pricePerNight} onChange={(e) => setPricePerNight(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-lg font-bold" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#717171]">Cleaning fee (₹ INR)</label>
                <input type="number" min={0} value={cleaningFee} onChange={(e) => setCleaningFee(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3 text-lg font-bold" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#717171]">Cancellation policy</label>
                <select
                  value={cancellationPolicy}
                  onChange={(e) => setCancellationPolicy(e.target.value as "FLEXIBLE" | "MODERATE" | "STRICT")}
                  className="mt-1 w-full rounded-xl border border-[#B0B0B0] px-4 py-3.5 text-sm font-semibold"
                >
                  <option value="FLEXIBLE">Flexible</option>
                  <option value="MODERATE">Moderate</option>
                  <option value="STRICT">Strict</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="h-20 border-t border-[#EBEBEB] px-6 lg:px-12 flex items-center justify-between bg-white sticky bottom-0">
        <button
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className="flex items-center gap-2 text-sm font-semibold underline disabled:opacity-30"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {step < 4 ? (
          <button
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="flex items-center gap-2 rounded-xl bg-[#222222] px-7 py-3 text-sm font-semibold text-white hover:bg-black"
          >
            Next <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            disabled={submitting || title.length < 5 || description.length < 20 || images.length === 0}
            onClick={publishListing}
            className="btn-airbnb flex items-center gap-2 rounded-xl px-8 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Publish listing
          </button>
        )}
      </footer>
    </div>
  );
}
