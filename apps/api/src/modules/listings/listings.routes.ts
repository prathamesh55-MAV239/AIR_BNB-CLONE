import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { AppError, asyncHandler, sendSuccess } from "../../utils/errors.js";
import { optionalAuth, requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { normalizeUtcDate } from "../../utils/pricing.js";

const router = Router();

const createListingSchema = z.object({
  title: z.string().min(5).max(160),
  headline: z.string().max(180).optional().default(""),
  description: z.string().min(20).max(4000),
  propertyType: z.string().default("VILLA"),
  roomType: z.string().default("Entire home"),
  category: z.string().default("Amazing views"),
  pricePerNight: z.coerce.number().positive(),
  cleaningFee: z.coerce.number().min(0).default(0),
  currency: z.string().default("INR"),
  address: z.string().min(4),
  neighborhood: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().default("India"),
  postalCode: z.string().optional(),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  maxGuests: z.coerce.number().int().min(1).max(20),
  bedrooms: z.coerce.number().int().min(0).max(20).default(1),
  beds: z.coerce.number().int().min(1).max(30).default(1),
  bathrooms: z.coerce.number().min(0.5).max(20).default(1),
  amenities: z.array(z.string()).default([]),
  highlights: z
    .array(z.object({ title: z.string(), subtitle: z.string(), icon: z.string() }))
    .default([]),
  houseRules: z.array(z.string()).default([]),
  checkInTime: z.string().default("2:00 PM"),
  checkOutTime: z.string().default("11:00 AM"),
  cancellationPolicy: z.enum(["FLEXIBLE", "MODERATE", "STRICT"]).default("MODERATE"),
  instantBook: z.boolean().default(true),
  status: z.enum(["DRAFT", "PUBLISHED", "UNLISTED"]).default("PUBLISHED"),
  images: z
    .array(
      z.object({
        imageUrl: z.string().min(1),
        storageKey: z.string().optional(),
        caption: z.string().optional(),
        roomLabel: z.string().optional(),
        orderIndex: z.number().int().optional(),
        isCover: z.boolean().optional(),
      })
    )
    .min(1, "Please add at least one photo"),
});

const updateListingSchema = createListingSchema.partial().extend({
  images: createListingSchema.shape.images.optional(),
});

const blockDateSchema = z.object({
  startDate: z.string().min(8),
  endDate: z.string().min(8),
  reason: z.string().max(120).optional(),
});

function parseListingJson<T extends { amenities: string; highlights: string; houseRules: string }>(
  listing: T
) {
  const safeParse = (val: string) => {
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  };
  return {
    ...listing,
    amenities: safeParse(listing.amenities) as string[],
    highlights: safeParse(listing.highlights) as Array<{ title: string; subtitle: string; icon: string }>,
    houseRules: safeParse(listing.houseRules) as string[],
  };
}

// GET /api/v1/listings — Rich search, category, filter, date availability, geo bounds
router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const q = req.query;
    const page = Math.max(1, Number(q.page) || 1);
    const limit = Math.min(48, Math.max(1, Number(q.limit) || 20));
    const category = typeof q.category === "string" && q.category !== "All" && q.category !== "Icons" ? q.category : undefined;
    const location = typeof q.location === "string" ? q.location.trim() : "";
    const guests = Number(q.guests) || 0;
    const minPrice = q.minPrice !== undefined && q.minPrice !== "" ? Number(q.minPrice) : undefined;
    const maxPrice = q.maxPrice !== undefined && q.maxPrice !== "" ? Number(q.maxPrice) : undefined;
    const bedrooms = Number(q.bedrooms) || 0;
    const beds = Number(q.beds) || 0;
    const bathrooms = Number(q.bathrooms) || 0;
    const propertyType = typeof q.propertyType === "string" && q.propertyType !== "ANY" ? q.propertyType : undefined;
    const roomType = typeof q.roomType === "string" && q.roomType !== "Any type" ? q.roomType : undefined;
    const instantBook = q.instantBook === "true";
    const guestFavourite = q.guestFavourite === "true";
    const amenitiesParam =
      typeof q.amenities === "string" && q.amenities.trim()
        ? q.amenities.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
    const sort = typeof q.sort === "string" ? q.sort : "recommended";

    const neLat = q.neLat !== undefined && q.neLat !== "" ? Number(q.neLat) : undefined;
    const swLat = q.swLat !== undefined && q.swLat !== "" ? Number(q.swLat) : undefined;
    const neLng = q.neLng !== undefined && q.neLng !== "" ? Number(q.neLng) : undefined;
    const swLng = q.swLng !== undefined && q.swLng !== "" ? Number(q.swLng) : undefined;

    const checkIn = typeof q.checkIn === "string" && q.checkIn ? normalizeUtcDate(q.checkIn) : undefined;
    const checkOut = typeof q.checkOut === "string" && q.checkOut ? normalizeUtcDate(q.checkOut) : undefined;

    const where: Record<string, unknown> = {
      status: "PUBLISHED",
      deletedAt: null,
    };

    if (category) where.category = category;
    if (guests > 0) where.maxGuests = { gte: guests };
    if (bedrooms > 0) where.bedrooms = { gte: bedrooms };
    if (beds > 0) where.beds = { gte: beds };
    if (bathrooms > 0) where.bathrooms = { gte: bathrooms };
    if (propertyType) where.propertyType = propertyType;
    if (roomType) where.roomType = roomType;
    if (instantBook) where.instantBook = true;
    if (guestFavourite) where.isGuestFavourite = true;

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.pricePerNight = {
        ...(minPrice !== undefined && Number.isFinite(minPrice) ? { gte: minPrice } : {}),
        ...(maxPrice !== undefined && Number.isFinite(maxPrice) ? { lte: maxPrice } : {}),
      };
    }

    if (
      neLat !== undefined &&
      swLat !== undefined &&
      neLng !== undefined &&
      swLng !== undefined &&
      [neLat, swLat, neLng, swLng].every(Number.isFinite)
    ) {
      where.latitude = { gte: Math.min(swLat, neLat), lte: Math.max(swLat, neLat) };
      where.longitude = { gte: Math.min(swLng, neLng), lte: Math.max(swLng, neLng) };
    }

    if (location) {
      where.OR = [
        { city: { contains: location } },
        { state: { contains: location } },
        { title: { contains: location } },
        { neighborhood: { contains: location } },
        { country: { contains: location } },
      ];
    }

    if (checkIn && checkOut && checkOut > checkIn) {
      where.bookings = {
        none: {
          status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
          AND: [{ checkIn: { lt: checkOut } }, { checkOut: { gt: checkIn } }],
        },
      };
      where.blocks = {
        none: {
          AND: [{ startDate: { lt: checkOut } }, { endDate: { gt: checkIn } }],
        },
      };
    }

    const orderBy =
      sort === "price_asc"
        ? { pricePerNight: "asc" as const }
        : sort === "price_desc"
        ? { pricePerNight: "desc" as const }
        : sort === "rating"
        ? { avgRating: "desc" as const }
        : sort === "newest"
        ? { createdAt: "desc" as const }
        : [{ isGuestFavourite: "desc" as const }, { avgRating: "desc" as const }];

    let listings = await prisma.listing.findMany({
      where,
      include: {
        images: { orderBy: { orderIndex: "asc" } },
        owner: {
          select: { id: true, fullName: true, avatarUrl: true, isSuperhost: true },
        },
      },
      orderBy,
    });

    if (amenitiesParam.length > 0) {
      listings = listings.filter((item) => {
        try {
          const parsed = JSON.parse(item.amenities) as string[];
          return amenitiesParam.every((reqAm) => parsed.includes(reqAm));
        } catch {
          return false;
        }
      });
    }

    let wishlistSet = new Set<number>();
    if (req.user) {
      const saved = await prisma.wishlist.findMany({
        where: { userId: req.user.sub },
        select: { listingId: true },
      });
      wishlistSet = new Set(saved.map((w) => w.listingId));
    }

    const total = listings.length;
    const paged = listings.slice((page - 1) * limit, page * limit).map((l) => ({
      ...parseListingJson(l),
      isSaved: wishlistSet.has(l.id),
    }));

    return sendSuccess(res, paged, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  })
);

// GET /api/v1/listings/host/mine — Current host's listings
router.get(
  "/host/mine",
  requireAuth,
  asyncHandler(async (req, res) => {
    const listings = await prisma.listing.findMany({
      where: { ownerId: req.user!.sub, deletedAt: null },
      include: {
        images: { orderBy: { orderIndex: "asc" } },
        blocks: { orderBy: { startDate: "asc" } },
        _count: { select: { bookings: true, reviews: true, wishlists: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return sendSuccess(res, listings.map(parseListingJson));
  })
);

// GET /api/v1/listings/:id — Full listing detail with booked/blocked dates & rating stats
router.get(
  "/:id",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) throw new AppError(400, "INVALID_ID", "Invalid listing id.");

    const listing = await prisma.listing.findFirst({
      where: { id, deletedAt: null },
      include: {
        images: { orderBy: { orderIndex: "asc" } },
        owner: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
            bio: true,
            location: true,
            languages: true,
            isSuperhost: true,
            isVerified: true,
            createdAt: true,
            _count: { select: { listings: true } },
          },
        },
        reviews: {
          include: {
            author: { select: { id: true, fullName: true, avatarUrl: true, location: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 24,
        },
        bookings: {
          where: {
            status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
            checkOut: { gte: new Date() },
          },
          select: { checkIn: true, checkOut: true, status: true },
        },
        blocks: {
          where: { endDate: { gte: new Date() } },
          select: { id: true, startDate: true, endDate: true, reason: true },
        },
      },
    });

    if (!listing) throw new AppError(404, "LISTING_NOT_FOUND", "Listing not found.");

    const isSaved = req.user
      ? Boolean(
          await prisma.wishlist.findUnique({
            where: { userId_listingId: { userId: req.user.sub, listingId: id } },
          })
        )
      : false;

    const rCount = listing.reviews.length;
    const ratingBreakdown = rCount
      ? {
          cleanliness: Number((listing.reviews.reduce((a, r) => a + r.ratingCleanliness, 0) / rCount).toFixed(2)),
          accuracy: Number((listing.reviews.reduce((a, r) => a + r.ratingAccuracy, 0) / rCount).toFixed(2)),
          checkin: Number((listing.reviews.reduce((a, r) => a + r.ratingCheckin, 0) / rCount).toFixed(2)),
          communication: Number((listing.reviews.reduce((a, r) => a + r.ratingCommunication, 0) / rCount).toFixed(2)),
          location: Number((listing.reviews.reduce((a, r) => a + r.ratingLocation, 0) / rCount).toFixed(2)),
          value: Number((listing.reviews.reduce((a, r) => a + r.ratingValue, 0) / rCount).toFixed(2)),
        }
      : {
          cleanliness: 0,
          accuracy: 0,
          checkin: 0,
          communication: 0,
          location: 0,
          value: 0,
        };

    const unavailableRanges = [
      ...listing.bookings.map((b) => ({ start: b.checkIn, end: b.checkOut, type: "BOOKED" })),
      ...listing.blocks.map((bl) => ({ id: bl.id, start: bl.startDate, end: bl.endDate, type: "BLOCKED", reason: bl.reason })),
    ];

    const { bookings: _b, ...rest } = listing;

    return sendSuccess(res, {
      ...parseListingJson(rest),
      isSaved,
      ratingBreakdown,
      unavailableRanges,
    });
  })
);

// POST /api/v1/listings — Create new listing (auto-upgrades user to HOST)
router.post(
  "/",
  requireAuth,
  validateBody(createListingSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof createListingSchema>;

    await prisma.user.update({
      where: { id: req.user!.sub },
      data: { role: req.user!.role === "ADMIN" ? "ADMIN" : "HOST" },
    });

    const created = await prisma.listing.create({
      data: {
        ownerId: req.user!.sub,
        title: body.title,
        headline: body.headline || `${body.roomType} in ${body.city}, ${body.state}`,
        description: body.description,
        propertyType: body.propertyType,
        roomType: body.roomType,
        category: body.category,
        pricePerNight: body.pricePerNight,
        cleaningFee: body.cleaningFee,
        currency: body.currency,
        address: body.address,
        neighborhood: body.neighborhood,
        city: body.city,
        state: body.state,
        country: body.country,
        postalCode: body.postalCode,
        latitude: body.latitude,
        longitude: body.longitude,
        maxGuests: body.maxGuests,
        bedrooms: body.bedrooms,
        beds: body.beds,
        bathrooms: body.bathrooms,
        amenities: JSON.stringify(body.amenities),
        highlights: JSON.stringify(
          body.highlights.length > 0
            ? body.highlights
            : [
                { title: "Self check-in", subtitle: "Check yourself in with the smart lockbox.", icon: "key" },
                { title: "Great location", subtitle: `Rated highly by recent guests in ${body.city}.`, icon: "map-pin" },
              ]
        ),
        houseRules: JSON.stringify(body.houseRules),
        checkInTime: body.checkInTime,
        checkOutTime: body.checkOutTime,
        cancellationPolicy: body.cancellationPolicy,
        instantBook: body.instantBook,
        status: body.status,
        images: {
          create: body.images.map((img, idx) => ({
            imageUrl: img.imageUrl,
            storageKey: img.storageKey ?? `img_${Date.now()}_${idx}`,
            caption: img.caption,
            roomLabel: img.roomLabel,
            orderIndex: img.orderIndex ?? idx,
            isCover: img.isCover ?? idx === 0,
          })),
        },
      },
      include: { images: { orderBy: { orderIndex: "asc" } } },
    });

    return sendSuccess(res, parseListingJson(created), 201);
  })
);

// PATCH /api/v1/listings/:id — Owner updates listing
router.patch(
  "/:id",
  requireAuth,
  validateBody(updateListingSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await prisma.listing.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new AppError(404, "LISTING_NOT_FOUND", "Listing not found.");
    if (existing.ownerId !== req.user!.sub && req.user!.role !== "ADMIN") {
      throw new AppError(403, "FORBIDDEN", "You can only edit your own listings.");
    }

    const body = req.body as z.infer<typeof updateListingSchema>;
    const updated = await prisma.$transaction(async (tx) => {
      if (body.images) {
        await tx.listingImage.deleteMany({ where: { listingId: id } });
        await tx.listingImage.createMany({
          data: body.images.map((img, idx) => ({
            listingId: id,
            imageUrl: img.imageUrl,
            storageKey: img.storageKey ?? `img_${Date.now()}_${idx}`,
            caption: img.caption,
            roomLabel: img.roomLabel,
            orderIndex: img.orderIndex ?? idx,
            isCover: img.isCover ?? idx === 0,
          })),
        });
      }

      return tx.listing.update({
        where: { id },
        data: {
          ...(body.title !== undefined ? { title: body.title } : {}),
          ...(body.headline !== undefined ? { headline: body.headline } : {}),
          ...(body.description !== undefined ? { description: body.description } : {}),
          ...(body.propertyType !== undefined ? { propertyType: body.propertyType } : {}),
          ...(body.roomType !== undefined ? { roomType: body.roomType } : {}),
          ...(body.category !== undefined ? { category: body.category } : {}),
          ...(body.pricePerNight !== undefined ? { pricePerNight: body.pricePerNight } : {}),
          ...(body.cleaningFee !== undefined ? { cleaningFee: body.cleaningFee } : {}),
          ...(body.address !== undefined ? { address: body.address } : {}),
          ...(body.city !== undefined ? { city: body.city } : {}),
          ...(body.state !== undefined ? { state: body.state } : {}),
          ...(body.latitude !== undefined ? { latitude: body.latitude } : {}),
          ...(body.longitude !== undefined ? { longitude: body.longitude } : {}),
          ...(body.maxGuests !== undefined ? { maxGuests: body.maxGuests } : {}),
          ...(body.bedrooms !== undefined ? { bedrooms: body.bedrooms } : {}),
          ...(body.beds !== undefined ? { beds: body.beds } : {}),
          ...(body.bathrooms !== undefined ? { bathrooms: body.bathrooms } : {}),
          ...(body.amenities !== undefined ? { amenities: JSON.stringify(body.amenities) } : {}),
          ...(body.houseRules !== undefined ? { houseRules: JSON.stringify(body.houseRules) } : {}),
          ...(body.cancellationPolicy !== undefined ? { cancellationPolicy: body.cancellationPolicy } : {}),
          ...(body.instantBook !== undefined ? { instantBook: body.instantBook } : {}),
          ...(body.status !== undefined ? { status: body.status } : {}),
        },
        include: { images: { orderBy: { orderIndex: "asc" } } },
      });
    });

    return sendSuccess(res, parseListingJson(updated));
  })
);

// DELETE /api/v1/listings/:id — Soft delete
router.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await prisma.listing.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new AppError(404, "LISTING_NOT_FOUND", "Listing not found.");
    if (existing.ownerId !== req.user!.sub && req.user!.role !== "ADMIN") {
      throw new AppError(403, "FORBIDDEN", "You can only delete your own listings.");
    }
    await prisma.listing.update({
      where: { id },
      data: { deletedAt: new Date(), status: "UNLISTED" },
    });
    return sendSuccess(res, { deleted: true });
  })
);

// POST /api/v1/listings/:id/blocked-dates — Host blocks dates
router.post(
  "/:id/blocked-dates",
  requireAuth,
  validateBody(blockDateSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const listing = await prisma.listing.findFirst({ where: { id, deletedAt: null } });
    if (!listing) throw new AppError(404, "LISTING_NOT_FOUND", "Listing not found.");
    if (listing.ownerId !== req.user!.sub && req.user!.role !== "ADMIN") {
      throw new AppError(403, "FORBIDDEN", "Only the host can block dates.");
    }

    const { startDate, endDate, reason } = req.body as z.infer<typeof blockDateSchema>;
    const start = normalizeUtcDate(startDate);
    const end = normalizeUtcDate(endDate);
    if (end <= start) throw new AppError(400, "INVALID_DATES", "End date must be after start date.");

    const block = await prisma.availabilityBlock.create({
      data: { listingId: id, startDate: start, endDate: end, reason: reason || "Host blocked" },
    });
    return sendSuccess(res, block, 201);
  })
);

router.delete(
  "/:id/blocked-dates/:blockId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const blockId = Number(req.params.blockId);
    const listing = await prisma.listing.findFirst({ where: { id, deletedAt: null } });
    if (!listing || listing.ownerId !== req.user!.sub) {
      throw new AppError(403, "FORBIDDEN", "Not allowed.");
    }
    await prisma.availabilityBlock.deleteMany({ where: { id: blockId, listingId: id } });
    return sendSuccess(res, { removed: true });
  })
);

export default router;
