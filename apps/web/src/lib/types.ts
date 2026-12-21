export interface User {
  id: number;
  email: string;
  fullName: string;
  phone?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  location?: string | null;
  languages?: string | null;
  role: "GUEST" | "HOST" | "ADMIN" | string;
  isSuperhost: boolean;
  isVerified: boolean;
  createdAt: string;
  _count?: {
    listings?: number;
    bookings?: number;
    wishlists?: number;
    reviews?: number;
  };
}

export interface ListingImage {
  id: number;
  listingId?: number;
  imageUrl: string;
  storageKey?: string;
  caption?: string | null;
  roomLabel?: string | null;
  orderIndex: number;
  isCover: boolean;
}

export interface ListingHighlight {
  title: string;
  subtitle: string;
  icon: string;
}

export interface Listing {
  id: number;
  ownerId: number;
  title: string;
  headline: string;
  description: string;
  propertyType: string;
  roomType: string;
  category: string;
  pricePerNight: number;
  cleaningFee: number;
  currency: string;
  address: string;
  neighborhood?: string | null;
  city: string;
  state: string;
  country: string;
  postalCode?: string | null;
  latitude: number;
  longitude: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  highlights: ListingHighlight[];
  houseRules: string[];
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: "FLEXIBLE" | "MODERATE" | "STRICT" | string;
  instantBook: boolean;
  isGuestFavourite: boolean;
  status: string;
  avgRating: number;
  reviewCount: number;
  createdAt: string;
  images: ListingImage[];
  owner?: Pick<User, "id" | "fullName" | "avatarUrl" | "isSuperhost"> & {
    bio?: string | null;
    location?: string | null;
    languages?: string | null;
    isVerified?: boolean;
    createdAt?: string;
    _count?: { listings: number };
  };
  isSaved?: boolean;
  reviews?: Review[];
  ratingBreakdown?: {
    cleanliness: number;
    accuracy: number;
    checkin: number;
    communication: number;
    location: number;
    value: number;
  };
  unavailableRanges?: Array<{
    id?: number;
    start: string;
    end: string;
    type: "BOOKED" | "BLOCKED";
    reason?: string | null;
  }>;
  _count?: { bookings?: number; reviews?: number; wishlists?: number };
}

export interface Review {
  id: number;
  bookingId: number;
  listingId: number;
  authorId: number;
  ratingOverall: number;
  ratingCleanliness: number;
  ratingAccuracy: number;
  ratingCheckin: number;
  ratingCommunication: number;
  ratingLocation: number;
  ratingValue: number;
  comment: string;
  hostReply?: string | null;
  hostRepliedAt?: string | null;
  createdAt: string;
  author: {
    id: number;
    fullName: string;
    avatarUrl?: string | null;
    location?: string | null;
  };
}

export interface Payment {
  id: number;
  bookingId: number;
  provider: string;
  method?: string | null;
  providerOrderId: string;
  providerPaymentId?: string | null;
  amount: number;
  refundedAmount: number;
  currency: string;
  status: string;
}

export interface Booking {
  id: number;
  confirmationCode: string;
  listingId: number;
  guestId: number;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  infants: number;
  pets: number;
  guestsCount: number;
  nights: number;
  pricePerNight: number;
  baseAmount: number;
  cleaningFee: number;
  serviceFee: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  specialRequest?: string | null;
  status: "PENDING_PAYMENT" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "EXPIRED" | string;
  refundAmount: number;
  createdAt: string;
  listing: Listing;
  guest?: Pick<User, "id" | "fullName" | "email" | "avatarUrl" | "phone">;
  payment?: Payment | null;
  review?: Review | null;
}

export interface MessageThread {
  threadKey: string;
  listing: { id: number; title: string; city: string; images: ListingImage[] };
  otherUser: { id: number; fullName: string; avatarUrl?: string | null; isSuperhost?: boolean };
  lastMessage: { id: number; body: string; createdAt: string; senderId: number };
  unreadCount: number;
}

export interface ChatMessage {
  id: number;
  threadKey: string;
  listingId: number;
  senderId: number;
  receiverId: number;
  body: string;
  createdAt: string;
  sender: { id: number; fullName: string; avatarUrl?: string | null };
}

export interface Quote {
  nights: number;
  pricePerNight: number;
  baseAmount: number;
  cleaningFee: number;
  serviceFee: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  available: boolean;
}
