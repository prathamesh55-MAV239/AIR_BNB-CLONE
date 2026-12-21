export const CATEGORIES = [
  { id: "Icons", label: "Icons", icon: "sparkles" },
  { id: "Amazing views", label: "Amazing views", icon: "mountain" },
  { id: "Beachfront", label: "Beachfront", icon: "umbrella" },
  { id: "Pools", label: "Amazing pools", icon: "waves" },
  { id: "Heritage", label: "Heritage", icon: "landmark" },
  { id: "Cabins", label: "Cabins", icon: "trees" },
  { id: "Hill stations", label: "Hill stations", icon: "cloud-sun" },
  { id: "Lakefront", label: "Lakefront", icon: "sail-boat" },
  { id: "Luxe", label: "Luxe", icon: "gem" },
  { id: "Tropical", label: "Tropical", icon: "palmtree" },
  { id: "Countryside", label: "Countryside", icon: "wheat" },
  { id: "Design", label: "Design", icon: "armchair" },
  { id: "Boats", label: "Boats", icon: "ship" },
  { id: "Farms", label: "Farms", icon: "tractor" },
] as const;

export const AMENITIES_CATALOG = [
  { id: "wifi", label: "Fast Wi-Fi", category: "Internet & office", icon: "wifi" },
  { id: "workspace", label: "Dedicated workspace", category: "Internet & office", icon: "laptop" },
  { id: "pool", label: "Private pool", category: "Outdoor", icon: "waves" },
  { id: "ac", label: "Air conditioning", category: "Heating & cooling", icon: "snowflake" },
  { id: "fireplace", label: "Indoor fireplace", category: "Heating & cooling", icon: "flame" },
  { id: "kitchen", label: "Full kitchen", category: "Kitchen & dining", icon: "utensils" },
  { id: "breakfast", label: "Breakfast included", category: "Kitchen & dining", icon: "coffee" },
  { id: "parking", label: "Free parking on premises", category: "Parking & facilities", icon: "car" },
  { id: "ev_charger", label: "EV charger", category: "Parking & facilities", icon: "zap" },
  { id: "tv", label: "Smart TV with Netflix", category: "Entertainment", icon: "tv" },
  { id: "balcony", label: "Private balcony / patio", category: "Outdoor", icon: "sun" },
  { id: "bbq", label: "BBQ grill", category: "Outdoor", icon: "flame" },
  { id: "washer", label: "Washing machine", category: "Laundry", icon: "shirt" },
  { id: "caretaker", label: "On-site caretaker", category: "Services", icon: "user-check" },
  { id: "chef", label: "Private chef on request", category: "Services", icon: "chef-hat" },
  { id: "pet_friendly", label: "Pets allowed", category: "Policies", icon: "paw-print" },
  { id: "self_checkin", label: "Self check-in", category: "Check-in", icon: "key" },
  { id: "cctv", label: "Exterior security cameras", category: "Safety", icon: "shield-check" },
  { id: "hot_tub", label: "Hot tub / jacuzzi", category: "Outdoor", icon: "bath" },
  { id: "gym", label: "Private gym", category: "Wellness", icon: "dumbbell" },
] as const;

export const POPULAR_DESTINATIONS = [
  { city: "Goa", subtitle: "For beachside villas & nightlife", emoji: "🏖️" },
  { city: "Jaipur", subtitle: "For heritage havelis & palaces", emoji: "🏰" },
  { city: "Manali", subtitle: "For snow-capped mountain cabins", emoji: "🏔️" },
  { city: "Udaipur", subtitle: "For romantic lakefront suites", emoji: "🌅" },
  { city: "Alleppey", subtitle: "For serene Kerala backwaters", emoji: "🛶" },
  { city: "Mumbai", subtitle: "For sea-facing city penthouses", emoji: "🌆" },
  { city: "Coorg", subtitle: "For misty coffee estate retreats", emoji: "☕" },
  { city: "Rishikesh", subtitle: "For riverside wellness escapes", emoji: "🧘" },
  { city: "Lonavala", subtitle: "Popular weekend getaway from Mumbai", emoji: "🌿" },
  { city: "Munnar", subtitle: "For rolling tea garden bungalows", emoji: "🍃" },
];

export const PROPERTY_TYPES = [
  { id: "VILLA", label: "Villa" },
  { id: "APARTMENT", label: "Flat / Apartment" },
  { id: "HAVELI", label: "Heritage Haveli" },
  { id: "CABIN", label: "Cabin" },
  { id: "COTTAGE", label: "Cottage" },
  { id: "HOUSEBOAT", label: "Houseboat" },
  { id: "STUDIO", label: "Studio" },
] as const;

export const CANCELLATION_DESCRIPTIONS: Record<string, string> = {
  FLEXIBLE: "Free cancellation for a full refund up to 24 hours before check-in.",
  MODERATE: "Full refund up to 5 days before check-in. 50% refund between 1 and 5 days prior.",
  STRICT: "50% refund for cancellations made at least 7 days before check-in.",
};

export const DEMO_ACCOUNTS = {
  guest: { email: "arjun.mehta@example.com", password: "Password@123", name: "Arjun Mehta" },
  host: { email: "meera.kapoor@example.com", password: "Password@123", name: "Meera Kapoor (Superhost)" },
};
