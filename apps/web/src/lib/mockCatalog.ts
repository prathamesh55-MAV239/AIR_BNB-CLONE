import type { Listing, Quote, Review, User, Booking } from "./types";

const DEMO_USERS: Record<string, User> = {
  "arjun.mehta@example.com": {
    id: 1,
    email: "arjun.mehta@example.com",
    fullName: "Arjun Mehta",
    phone: "+91 98201 44512",
    location: "Mumbai, Maharashtra",
    bio: "Architect & slow traveler exploring coastal villas, heritage havelis, and quiet mountain cabins across India.",
    role: "GUEST",
    isSuperhost: false,
    isVerified: true,
    createdAt: "2026-01-15T00:00:00.000Z",
    _count: { listings: 0, bookings: 2, wishlists: 3, reviews: 2 },
  },
  "meera.kapoor@example.com": {
    id: 2,
    email: "meera.kapoor@example.com",
    fullName: "Meera Kapoor",
    phone: "+91 98110 88234",
    location: "Assagao, Goa",
    bio: "Hospitality curator & interior designer restoring Portuguese villas in Goa and boutique havelis in Rajasthan.",
    role: "HOST",
    isSuperhost: true,
    isVerified: true,
    createdAt: "2025-06-10T00:00:00.000Z",
    _count: { listings: 6, bookings: 4, wishlists: 1, reviews: 8 },
  },
};

const makeOwner = (id: number, fullName: string, isSuperhost: boolean, location: string) => ({
  id,
  fullName,
  avatarUrl: null,
  isSuperhost,
  location,
  bio: `Hi, I'm ${fullName}! I love hosting guests and sharing curated local experiences across India.`,
  isVerified: true,
  _count: { listings: 4 },
});

const SAMPLE_REVIEWS: Review[] = [
  {
    id: 101,
    bookingId: 1,
    listingId: 1,
    authorId: 1,
    ratingOverall: 5,
    ratingCleanliness: 5,
    ratingAccuracy: 5,
    ratingCheckin: 5,
    ratingCommunication: 5,
    ratingLocation: 5,
    ratingValue: 5,
    comment:
      "Absolutely breathtaking home! Every single corner felt curated out of a design magazine, spotless linens, and our host made us feel right at home.",
    hostReply: "Thank you so much for being wonderful guests, Arjun! You're always welcome back anytime.",
    createdAt: "2026-10-12T00:00:00.000Z",
    author: { id: 1, fullName: "Arjun Mehta", location: "Mumbai, Maharashtra" },
  },
  {
    id: 102,
    bookingId: 2,
    listingId: 1,
    authorId: 3,
    ratingOverall: 5,
    ratingCleanliness: 5,
    ratingAccuracy: 5,
    ratingCheckin: 5,
    ratingCommunication: 5,
    ratingLocation: 5,
    ratingValue: 5,
    comment:
      "One of our favourite weekend trips in India this year. Morning coffee on the deck alone was worth every rupee — already planning our return!",
    createdAt: "2026-11-04T00:00:00.000Z",
    author: { id: 3, fullName: "Ananya Sharma", location: "Bengaluru, Karnataka" },
  },
];

const RAW_LISTINGS: Array<{
  id: number;
  title: string;
  headline: string;
  description: string;
  propertyType: string;
  roomType: string;
  category: string;
  pricePerNight: number;
  cleaningFee: number;
  city: string;
  state: string;
  neighborhood: string;
  latitude: number;
  longitude: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  isGuestFavourite: boolean;
  avgRating: number;
  images: string[];
  owner: ReturnType<typeof makeOwner>;
}> = [
  {
    id: 1,
    title: "Casa Sol · Portuguese Villa with Infinity Pool",
    headline: "Entire villa in Assagao, Goa",
    description:
      "Tucked beneath towering coconut palms in the leafy lanes of Assagao, Casa Sol is a lovingly restored 1920s Indo-Portuguese villa blended with modern resort comforts.\n\nUnwind by the private turquoise infinity pool surrounded by magenta bougainvillea, enjoy artisanal Goan breakfasts prepared on request, and reach Vagator and Anjuna beaches in just 10 minutes.",
    propertyType: "VILLA",
    roomType: "Entire home",
    category: "Pools",
    pricePerNight: 14500,
    cleaningFee: 1800,
    city: "Goa",
    state: "Goa",
    neighborhood: "Assagao",
    latitude: 15.5955,
    longitude: 73.7678,
    maxGuests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 3.5,
    amenities: ["wifi", "pool", "ac", "kitchen", "breakfast", "parking", "caretaker", "chef", "balcony", "tv", "self_checkin"],
    isGuestFavourite: true,
    avgRating: 4.96,
    images: ["/images/goa_villa.jpg", "/images/luxury_bedroom.jpg", "/images/udaipur_lake.jpg", "/images/mumbai_loft.jpg"],
    owner: makeOwner(2, "Meera Kapoor", true, "Assagao, Goa"),
  },
  {
    id: 2,
    title: "Darbar Courtyard · Royal Sandstone Haveli",
    headline: "Entire haveli suite in C-Scheme, Jaipur",
    description:
      "Step into a serene oasis inside Jaipur's Pink City heritage quarter. Hand-carved Jharokha arches frame a private turquoise plunge pool illuminated by brass lanterns at dusk.",
    propertyType: "HAVELI",
    roomType: "Entire home",
    category: "Heritage",
    pricePerNight: 9800,
    cleaningFee: 1200,
    city: "Jaipur",
    state: "Rajasthan",
    neighborhood: "C-Scheme",
    latitude: 26.9124,
    longitude: 75.7873,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenities: ["wifi", "pool", "ac", "breakfast", "caretaker", "parking", "balcony", "self_checkin", "tv"],
    isGuestFavourite: true,
    avgRating: 4.93,
    images: ["/images/jaipur_haveli.jpg", "/images/jaipur_studio.jpg", "/images/luxury_bedroom.jpg", "/images/udaipur_lake.jpg"],
    owner: makeOwner(4, "Vikram Singh Rathore", false, "Jaipur, Rajasthan"),
  },
  {
    id: 3,
    title: "Pinecrest A-Frame · Snow-View Cedar Cabin",
    headline: "Entire cabin in Old Manali, Himachal Pradesh",
    description:
      "Wake up to unobstructed views of snow-dusted Himalayan peaks right through floor-to-ceiling cedar-framed glass. Features a crackling stone fireplace, fiber Wi-Fi, and a private timber deck.",
    propertyType: "CABIN",
    roomType: "Entire home",
    category: "Cabins",
    pricePerNight: 7200,
    cleaningFee: 900,
    city: "Manali",
    state: "Himachal Pradesh",
    neighborhood: "Old Manali",
    latitude: 32.2573,
    longitude: 77.1753,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenities: ["wifi", "workspace", "fireplace", "kitchen", "parking", "balcony", "bbq", "pet_friendly", "hot_tub"],
    isGuestFavourite: true,
    avgRating: 4.95,
    images: ["/images/manali_cabin.jpg", "/images/luxury_bedroom.jpg", "/images/coorg_coffee.jpg", "/images/rishikesh_retreat.jpg"],
    owner: makeOwner(2, "Meera Kapoor", true, "Assagao, Goa"),
  },
  {
    id: 4,
    title: "Emerald Kettuvallam · Private Backwater Boat",
    headline: "Entire houseboat in Alappuzha, Kerala",
    description:
      "Glide softly across mirror-calm emerald backwaters aboard a handcrafted teakwood luxury houseboat with your own onboard chef serving fresh Karimeen pollichathu.",
    propertyType: "HOUSEBOAT",
    roomType: "Entire home",
    category: "Boats",
    pricePerNight: 16500,
    cleaningFee: 0,
    city: "Alleppey",
    state: "Kerala",
    neighborhood: "Punnamada",
    latitude: 9.5008,
    longitude: 76.3484,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenities: ["ac", "breakfast", "chef", "caretaker", "balcony", "tv"],
    isGuestFavourite: true,
    avgRating: 4.98,
    images: ["/images/kerala_houseboat.jpg", "/images/luxury_bedroom.jpg", "/images/goa_villa.jpg", "/images/coorg_coffee.jpg"],
    owner: makeOwner(3, "Rohan Nair", true, "Kochi, Kerala"),
  },
  {
    id: 5,
    title: "Pichola Marble Terrace · Lakefront Palace Suite",
    headline: "Entire suite in Lal Ghat, Udaipur",
    description:
      "Draped in sheer linen and carved white marble, this rooftop terrace suite looks straight across Lake Pichola toward illuminated island palaces at sunset.",
    propertyType: "HAVELI",
    roomType: "Entire home",
    category: "Lakefront",
    pricePerNight: 12400,
    cleaningFee: 1100,
    city: "Udaipur",
    state: "Rajasthan",
    neighborhood: "Lal Ghat",
    latitude: 24.5786,
    longitude: 73.6811,
    maxGuests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1.5,
    amenities: ["wifi", "ac", "breakfast", "balcony", "hot_tub", "caretaker", "self_checkin"],
    isGuestFavourite: true,
    avgRating: 4.94,
    images: ["/images/udaipur_lake.jpg", "/images/jaipur_haveli.jpg", "/images/luxury_bedroom.jpg", "/images/mumbai_loft.jpg"],
    owner: makeOwner(4, "Vikram Singh Rathore", false, "Jaipur, Rajasthan"),
  },
  {
    id: 6,
    title: "Pali Hill Sky Loft · Arabian Sea Penthouse",
    headline: "Entire penthouse in Bandra West, Mumbai",
    description:
      "A sunlit architectural sanctuary soaring above the treetops of Pali Hill with sweeping sunset vistas over the Arabian Sea skyline.",
    propertyType: "APARTMENT",
    roomType: "Entire home",
    category: "Design",
    pricePerNight: 18500,
    cleaningFee: 1500,
    city: "Mumbai",
    state: "Maharashtra",
    neighborhood: "Bandra West",
    latitude: 19.0607,
    longitude: 72.8295,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2.5,
    amenities: ["wifi", "workspace", "ac", "kitchen", "washer", "tv", "gym", "parking", "ev_charger", "self_checkin"],
    isGuestFavourite: true,
    avgRating: 4.91,
    images: ["/images/mumbai_loft.jpg", "/images/luxury_bedroom.jpg", "/images/goa_villa.jpg", "/images/udaipur_lake.jpg"],
    owner: makeOwner(2, "Meera Kapoor", true, "Assagao, Goa"),
  },
  {
    id: 7,
    title: "Estate Mist Glasshouse · 12-Acre Coffee Retreat",
    headline: "Entire bungalow in Madikeri, Coorg",
    description:
      "Surrounded by private arabica coffee slopes and silver oaks, this glass-walled bungalow brings the Western Ghats mist right into your living room.",
    propertyType: "COTTAGE",
    roomType: "Entire home",
    category: "Hill stations",
    pricePerNight: 8600,
    cleaningFee: 900,
    city: "Coorg",
    state: "Karnataka",
    neighborhood: "Madikeri",
    latitude: 12.4244,
    longitude: 75.7382,
    maxGuests: 5,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
    amenities: ["wifi", "breakfast", "kitchen", "fireplace", "parking", "pet_friendly", "balcony", "bbq", "caretaker"],
    isGuestFavourite: true,
    avgRating: 4.92,
    images: ["/images/coorg_coffee.jpg", "/images/luxury_bedroom.jpg", "/images/manali_cabin.jpg", "/images/rishikesh_retreat.jpg"],
    owner: makeOwner(3, "Rohan Nair", true, "Kochi, Kerala"),
  },
  {
    id: 8,
    title: "Ganga Sanctuary · Bamboo Riverside Cottage",
    headline: "Entire cottage in Tapovan, Rishikesh",
    description:
      "Find effortless stillness at this handcrafted bamboo and river-stone sanctuary perched quietly above the emerald Ganges.",
    propertyType: "COTTAGE",
    roomType: "Entire home",
    category: "Amazing views",
    pricePerNight: 5900,
    cleaningFee: 600,
    city: "Rishikesh",
    state: "Uttarakhand",
    neighborhood: "Tapovan",
    latitude: 30.1292,
    longitude: 78.3215,
    maxGuests: 3,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    amenities: ["wifi", "workspace", "breakfast", "balcony", "parking", "ac", "self_checkin"],
    isGuestFavourite: true,
    avgRating: 4.89,
    images: ["/images/rishikesh_retreat.jpg", "/images/coorg_coffee.jpg", "/images/luxury_bedroom.jpg", "/images/manali_cabin.jpg"],
    owner: makeOwner(2, "Meera Kapoor", true, "Assagao, Goa"),
  },
  {
    id: 9,
    title: "Anjuna Palms · Minimalist Courtyard Villa",
    headline: "Entire villa in Vagator, Goa",
    description:
      "Minimalist lime-plastered Goan luxury featuring arched garden doorways, crisp ivory linens, and a sunlit lap pool minutes from Chapora Fort.",
    propertyType: "VILLA",
    roomType: "Entire home",
    category: "Beachfront",
    pricePerNight: 11200,
    cleaningFee: 1500,
    city: "Goa",
    state: "Goa",
    neighborhood: "Vagator",
    latitude: 15.5988,
    longitude: 73.7399,
    maxGuests: 6,
    bedrooms: 3,
    beds: 3,
    bathrooms: 3,
    amenities: ["wifi", "pool", "ac", "kitchen", "parking", "washer", "tv", "self_checkin"],
    isGuestFavourite: false,
    avgRating: 4.87,
    images: ["/images/luxury_bedroom.jpg", "/images/goa_villa.jpg", "/images/mumbai_loft.jpg", "/images/udaipur_lake.jpg"],
    owner: makeOwner(2, "Meera Kapoor", true, "Assagao, Goa"),
  },
  {
    id: 10,
    title: "Cloud Valley Tea Bungalow · Private Estate",
    headline: "Entire bungalow in Devikulam, Munnar",
    description:
      "A serene colonial-era plantation bungalow framed by endless emerald tea terraces at 6,000 feet elevation.",
    propertyType: "COTTAGE",
    roomType: "Entire home",
    category: "Countryside",
    pricePerNight: 6800,
    cleaningFee: 800,
    city: "Munnar",
    state: "Kerala",
    neighborhood: "Devikulam",
    latitude: 10.0566,
    longitude: 77.1052,
    maxGuests: 6,
    bedrooms: 3,
    beds: 3,
    bathrooms: 3,
    amenities: ["wifi", "breakfast", "fireplace", "parking", "caretaker", "balcony", "kitchen"],
    isGuestFavourite: false,
    avgRating: 4.86,
    images: ["/images/coorg_coffee.jpg", "/images/manali_cabin.jpg", "/images/luxury_bedroom.jpg", "/images/kerala_houseboat.jpg"],
    owner: makeOwner(3, "Rohan Nair", true, "Kochi, Kerala"),
  },
  {
    id: 11,
    title: "Villa Veranda · Cliffside Pool Escape",
    headline: "Entire villa in Pawna Lake, Lonavala",
    description:
      "A quick 2-hour drive from Mumbai and Pune overlooking the Sahyadri hills with a heated infinity pool and private lawn.",
    propertyType: "VILLA",
    roomType: "Entire home",
    category: "Luxe",
    pricePerNight: 21500,
    cleaningFee: 2500,
    city: "Lonavala",
    state: "Maharashtra",
    neighborhood: "Tungarli",
    latitude: 18.7557,
    longitude: 73.4091,
    maxGuests: 8,
    bedrooms: 4,
    beds: 5,
    bathrooms: 4.5,
    amenities: ["wifi", "pool", "ac", "kitchen", "bbq", "parking", "ev_charger", "chef", "caretaker", "tv", "pet_friendly"],
    isGuestFavourite: true,
    avgRating: 4.91,
    images: ["/images/goa_villa.jpg", "/images/mumbai_loft.jpg", "/images/luxury_bedroom.jpg", "/images/coorg_coffee.jpg"],
    owner: makeOwner(4, "Vikram Singh Rathore", false, "Jaipur, Rajasthan"),
  },
  {
    id: 12,
    title: "Coconut Grove Lagoon Suite · Fort Kochi",
    headline: "Private boutique suite in Fort Kochi, Kerala",
    description:
      "Art-filled tropical sanctuary in historic Fort Kochi steps from Chinese fishing nets and spice warehouses.",
    propertyType: "APARTMENT",
    roomType: "Private room",
    category: "Tropical",
    pricePerNight: 4600,
    cleaningFee: 500,
    city: "Kochi",
    state: "Kerala",
    neighborhood: "Fort Kochi",
    latitude: 9.9658,
    longitude: 76.2421,
    maxGuests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ["wifi", "ac", "breakfast", "workspace", "balcony", "self_checkin"],
    isGuestFavourite: false,
    avgRating: 4.84,
    images: ["/images/kerala_houseboat.jpg", "/images/luxury_bedroom.jpg", "/images/rishikesh_retreat.jpg", "/images/goa_villa.jpg"],
    owner: makeOwner(3, "Rohan Nair", true, "Kochi, Kerala"),
  },
  {
    id: 13,
    title: "Amber Horizon · Boutique Heritage Studio",
    headline: "Entire studio in Amer Road, Jaipur",
    description:
      "Intimate designer studio blending handcrafted Rajasthani lime-plaster interiors with rooftop views of illuminated Nahargarh Fort.",
    propertyType: "STUDIO",
    roomType: "Entire home",
    category: "Heritage",
    pricePerNight: 3900,
    cleaningFee: 450,
    city: "Jaipur",
    state: "Rajasthan",
    neighborhood: "Amer Road",
    latitude: 26.9535,
    longitude: 75.8462,
    maxGuests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ["wifi", "ac", "workspace", "kitchen", "self_checkin", "tv"],
    isGuestFavourite: false,
    avgRating: 4.82,
    images: ["/images/jaipur_studio.jpg", "/images/jaipur_haveli.jpg", "/images/udaipur_lake.jpg", "/images/luxury_bedroom.jpg"],
    owner: makeOwner(4, "Vikram Singh Rathore", false, "Jaipur, Rajasthan"),
  },
  {
    id: 14,
    title: "Cedar Ridge Lodge · Panoramic Mountain Suite",
    headline: "Entire cabin in Kasol & Parvati Valley",
    description:
      "Off-the-grid luxury timber retreat tucked high above the Parvati River with wood-fired heating and organic orchard farm meals.",
    propertyType: "CABIN",
    roomType: "Entire home",
    category: "Farms",
    pricePerNight: 5400,
    cleaningFee: 600,
    city: "Manali",
    state: "Himachal Pradesh",
    neighborhood: "Parvati Valley",
    latitude: 32.01,
    longitude: 77.3149,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 1.5,
    amenities: ["wifi", "fireplace", "breakfast", "kitchen", "pet_friendly", "balcony", "bbq"],
    isGuestFavourite: false,
    avgRating: 4.88,
    images: ["/images/manali_cabin.jpg", "/images/rishikesh_retreat.jpg", "/images/coorg_coffee.jpg", "/images/luxury_bedroom.jpg"],
    owner: makeOwner(2, "Meera Kapoor", true, "Assagao, Goa"),
  },
  {
    id: 15,
    title: "South Mumbai Art Deco Residence",
    headline: "Entire flat in Colaba, Mumbai",
    description:
      "High-ceilinged 1930s Art Deco apartment lovingly restored with terrazzo floors and sunlit balconies near the Gateway of India.",
    propertyType: "APARTMENT",
    roomType: "Entire home",
    category: "Design",
    pricePerNight: 9500,
    cleaningFee: 1000,
    city: "Mumbai",
    state: "Maharashtra",
    neighborhood: "Colaba",
    latitude: 18.9218,
    longitude: 72.8304,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenities: ["wifi", "ac", "workspace", "kitchen", "washer", "tv", "self_checkin"],
    isGuestFavourite: false,
    avgRating: 4.85,
    images: ["/images/mumbai_loft.jpg", "/images/luxury_bedroom.jpg", "/images/udaipur_lake.jpg"],
    owner: makeOwner(2, "Meera Kapoor", true, "Assagao, Goa"),
  },
  {
    id: 16,
    title: "Misty Nilgiris Glass Deck · Ooty Hills",
    headline: "Entire cottage in Coonoor, Ooty",
    description:
      "Peaceful Scandinavian-meets-Nilgiris hilltop cottage overlooking eucalyptus valleys and historic toy-train ridges.",
    propertyType: "COTTAGE",
    roomType: "Entire home",
    category: "Amazing views",
    pricePerNight: 6200,
    cleaningFee: 700,
    city: "Ooty",
    state: "Tamil Nadu",
    neighborhood: "Coonoor",
    latitude: 11.353,
    longitude: 76.7959,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenities: ["wifi", "fireplace", "parking", "kitchen", "breakfast", "balcony", "workspace"],
    isGuestFavourite: false,
    avgRating: 4.9,
    images: ["/images/rishikesh_retreat.jpg", "/images/coorg_coffee.jpg", "/images/manali_cabin.jpg", "/images/luxury_bedroom.jpg"],
    owner: makeOwner(3, "Rohan Nair", true, "Kochi, Kerala"),
  },
];

export const FALLBACK_LISTINGS: Listing[] = RAW_LISTINGS.map((l) => ({
  id: l.id,
  ownerId: l.owner.id,
  title: l.title,
  headline: l.headline,
  description: l.description,
  propertyType: l.propertyType,
  roomType: l.roomType,
  category: l.category,
  pricePerNight: l.pricePerNight,
  cleaningFee: l.cleaningFee,
  currency: "INR",
  address: `${l.neighborhood}, ${l.city}`,
  neighborhood: l.neighborhood,
  city: l.city,
  state: l.state,
  country: "India",
  latitude: l.latitude,
  longitude: l.longitude,
  maxGuests: l.maxGuests,
  bedrooms: l.bedrooms,
  beds: l.beds,
  bathrooms: l.bathrooms,
  amenities: l.amenities,
  highlights: [
    { title: "Self check-in", subtitle: "Check yourself in effortlessly with the smart lockbox.", icon: "key" },
    { title: "Great location", subtitle: `Recent guests gave ${l.city} a 5-star location rating.`, icon: "map-pin" },
    { title: "Free cancellation for 5 days", subtitle: "Plan flexibly with peace of mind.", icon: "calendar" },
  ],
  houseRules: ["No smoking indoors", "No loud parties after 10:00 PM", "Respect the neighbourhood"],
  checkInTime: "2:00 PM",
  checkOutTime: "11:00 AM",
  cancellationPolicy: "MODERATE",
  instantBook: true,
  isGuestFavourite: l.isGuestFavourite,
  status: "PUBLISHED",
  avgRating: l.avgRating,
  reviewCount: 2,
  createdAt: "2026-08-01T00:00:00.000Z",
  images: l.images.map((url, idx) => ({
    id: l.id * 10 + idx,
    listingId: l.id,
    imageUrl: url,
    orderIndex: idx,
    isCover: idx === 0,
  })),
  owner: l.owner,
  reviews: SAMPLE_REVIEWS,
  ratingBreakdown: {
    cleanliness: 4.9,
    accuracy: 4.9,
    checkin: 5.0,
    communication: 5.0,
    location: 4.9,
    value: 4.8,
  },
  unavailableRanges: [],
}));

function readWishlistIds(): number[] {
  if (typeof window === "undefined") return [1, 3, 5];
  try {
    const raw = localStorage.getItem("airbnb_demo_wishlists");
    return raw ? (JSON.parse(raw) as number[]) : [1, 3, 5];
  } catch {
    return [1, 3, 5];
  }
}

function saveWishlistIds(ids: number[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem("airbnb_demo_wishlists", JSON.stringify(ids));
  }
}

function computeQuote(listing: Listing, checkIn: string, checkOut: string): Quote {
  const s = new Date(checkIn).getTime();
  const e = new Date(checkOut).getTime();
  const nights = Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
  const baseAmount = Math.round(listing.pricePerNight * nights);
  const cleaningFee = Math.round(listing.cleaningFee);
  const serviceFee = Math.round((baseAmount + cleaningFee) * 0.12);
  const taxRate = listing.pricePerNight > 7500 ? 0.18 : 0.12;
  const taxAmount = Math.round(baseAmount * taxRate);
  return {
    nights,
    pricePerNight: listing.pricePerNight,
    baseAmount,
    cleaningFee,
    serviceFee,
    taxRate,
    taxAmount,
    totalAmount: baseAmount + cleaningFee + serviceFee + taxAmount,
    currency: "INR",
    available: true,
  };
}

export function handleFallbackRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): { data: T; meta?: Record<string, unknown> } | null {
  const [path, queryStr = ""] = endpoint.split("?");
  const params = new URLSearchParams(queryStr);
  const method = (options.method || "GET").toUpperCase();
  const body =
    typeof options.body === "string"
      ? (JSON.parse(options.body || "{}") as Record<string, unknown>)
      : {};

  // Listings Search / Grid
  if (path === "/listings" && method === "GET") {
    let items = [...FALLBACK_LISTINGS];
    const cat = params.get("category");
    const loc = params.get("location")?.toLowerCase().trim();
    const minP = Number(params.get("minPrice"));
    const maxP = Number(params.get("maxPrice"));
    const guests = Number(params.get("guests")) || 0;
    const roomType = params.get("roomType");
    const propType = params.get("propertyType");
    const sort = params.get("sort");
    const fav = params.get("guestFavourite") === "true";
    const amenities = (params.get("amenities") || "").split(",").filter(Boolean);

    if (cat && cat !== "Icons" && cat !== "All") items = items.filter((l) => l.category === cat);
    if (loc) {
      items = items.filter(
        (l) =>
          l.city.toLowerCase().includes(loc) ||
          l.state.toLowerCase().includes(loc) ||
          l.title.toLowerCase().includes(loc)
      );
    }
    if (guests > 0) items = items.filter((l) => l.maxGuests >= guests);
    if (params.get("minPrice") && Number.isFinite(minP)) items = items.filter((l) => l.pricePerNight >= minP);
    if (params.get("maxPrice") && Number.isFinite(maxP)) items = items.filter((l) => l.pricePerNight <= maxP);
    if (roomType && roomType !== "Any type") items = items.filter((l) => l.roomType === roomType);
    if (propType && propType !== "ANY") items = items.filter((l) => l.propertyType === propType);
    if (fav) items = items.filter((l) => l.isGuestFavourite);
    if (amenities.length) items = items.filter((l) => amenities.every((a) => l.amenities.includes(a)));

    if (sort === "price_asc") items.sort((a, b) => a.pricePerNight - b.pricePerNight);
    else if (sort === "price_desc") items.sort((a, b) => b.pricePerNight - a.pricePerNight);
    else if (sort === "rating") items.sort((a, b) => b.avgRating - a.avgRating);

    const saved = new Set(readWishlistIds());
    return {
      data: items.map((l) => ({ ...l, isSaved: saved.has(l.id) })) as unknown as T,
      meta: { page: 1, limit: 24, total: items.length, totalPages: 1, mode: "standalone_demo" },
    };
  }

  // Listing Detail
  const listingMatch = path.match(/^\/listings\/(\d+)$/);
  if (listingMatch && method === "GET") {
    const id = Number(listingMatch[1]);
    const found = FALLBACK_LISTINGS.find((l) => l.id === id);
    if (found) {
      return { data: { ...found, isSaved: readWishlistIds().includes(id) } as unknown as T };
    }
  }

  // Host My Listings
  if (path === "/listings/host/mine" && method === "GET") {
    return { data: FALLBACK_LISTINGS.slice(0, 4) as unknown as T };
  }

  // Quote Calculation
  if (path === "/bookings/quote" && method === "POST") {
    const found = FALLBACK_LISTINGS.find((l) => l.id === Number(body.listingId)) || FALLBACK_LISTINGS[0];
    return {
      data: computeQuote(found, String(body.checkIn), String(body.checkOut)) as unknown as T,
    };
  }

  // Demo Auth
  if (path === "/auth/login" && method === "POST") {
    const email = String(body.email || "").toLowerCase();
    const user = DEMO_USERS[email] || {
      id: 99,
      email,
      fullName: email.split("@")[0] || "Demo Traveler",
      role: "GUEST",
      isSuperhost: false,
      isVerified: true,
      createdAt: new Date().toISOString(),
    };
    return { data: { accessToken: "demo_standalone_token", user } as unknown as T };
  }

  if (path === "/auth/me" && method === "GET") {
    return { data: DEMO_USERS["arjun.mehta@example.com"] as unknown as T };
  }

  if (path === "/auth/logout" && method === "POST") {
    return { data: { loggedOut: true } as unknown as T };
  }

  // Wishlists
  if (path === "/wishlists" && method === "GET") {
    const ids = readWishlistIds();
    const items = FALLBACK_LISTINGS.filter((l) => ids.includes(l.id)).map((listing) => ({
      folder: "Saved stays",
      savedAt: new Date().toISOString(),
      listing: { ...listing, isSaved: true },
    }));
    return { data: items as unknown as T };
  }

  const wishToggle = path.match(/^\/wishlists\/(\d+)$/);
  if (wishToggle && method === "POST") {
    const id = Number(wishToggle[1]);
    const current = readWishlistIds();
    const exists = current.includes(id);
    const next = exists ? current.filter((x) => x !== id) : [...current, id];
    saveWishlistIds(next);
    return { data: { saved: !exists, listingId: id } as unknown as T };
  }

  // Demo Booking Hold & Payment Verify
  if (path === "/bookings" && method === "POST") {
    const listing = FALLBACK_LISTINGS.find((l) => l.id === Number(body.listingId)) || FALLBACK_LISTINGS[0];
    const q = computeQuote(listing, String(body.checkIn), String(body.checkOut));
    const bk: Booking = {
      id: Date.now(),
      confirmationCode: `HMDEMO${Math.floor(1000 + Math.random() * 9000)}`,
      listingId: listing.id,
      guestId: 1,
      checkIn: String(body.checkIn),
      checkOut: String(body.checkOut),
      adults: Number(body.adults) || 2,
      children: Number(body.children) || 0,
      infants: Number(body.infants) || 0,
      pets: 0,
      guestsCount: (Number(body.adults) || 2) + (Number(body.children) || 0),
      ...q,
      status: "PENDING_PAYMENT",
      refundAmount: 0,
      createdAt: new Date().toISOString(),
      listing,
    };
    return { data: bk as unknown as T };
  }

  if (path === "/payments/orders" && method === "POST") {
    return {
      data: {
        orderId: `order_demo_${Date.now()}`,
        amount: 25000,
        currency: "INR",
        provider: "RAZORPAY",
        mode: "standalone_demo",
      } as unknown as T,
    };
  }

  if (path === "/payments/verify" && method === "POST") {
    const listing = FALLBACK_LISTINGS[0];
    return {
      data: {
        confirmed: true,
        booking: {
          id: Number(body.bookingId) || Date.now(),
          confirmationCode: "HMDEMO26",
          listingId: listing.id,
          guestId: 1,
          checkIn: new Date(Date.now() + 14 * 86400000).toISOString(),
          checkOut: new Date(Date.now() + 17 * 86400000).toISOString(),
          adults: 2,
          children: 0,
          infants: 0,
          pets: 0,
          guestsCount: 2,
          nights: 3,
          pricePerNight: listing.pricePerNight,
          baseAmount: listing.pricePerNight * 3,
          cleaningFee: listing.cleaningFee,
          serviceFee: 5400,
          taxAmount: 7800,
          totalAmount: listing.pricePerNight * 3 + listing.cleaningFee + 5400 + 7800,
          currency: "INR",
          status: "CONFIRMED",
          refundAmount: 0,
          createdAt: new Date().toISOString(),
          listing,
        },
      } as unknown as T,
    };
  }

  if (path === "/bookings/me" && method === "GET") {
    return { data: [] as unknown as T };
  }

  if (path === "/bookings/host" && method === "GET") {
    return {
      data: {
        bookings: [],
        stats: { totalEarnings: 248500, activeBookings: 4, totalBookings: 12, totalNightsBooked: 36 },
      } as unknown as T,
    };
  }

  if (path === "/messages/threads" && method === "GET") {
    return { data: [] as unknown as T };
  }

  return null;
}
