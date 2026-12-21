import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { AppError, asyncHandler, sendSuccess } from "../../utils/errors.js";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  calculateBookingPrice,
  calculateRefundAmount,
  generateConfirmationCode,
  normalizeUtcDate,
} from "../../utils/pricing.js";

const router = Router();

const quoteSchema = z.object({
  listingId: z.coerce.number().int().positive(),
  checkIn: z.string().min(8),
  checkOut: z.string().min(8),
  adults: z.coerce.number().int().min(1).default(1),
  children: z.coerce.number().int().min(0).default(0),
});

const createBookingSchema = z.object({
  listingId: z.coerce.number().int().positive(),
  checkIn: z.string().min(8),
  checkOut: z.string().min(8),
  adults: z.coerce.number().int().min(1).default(1),
  children: z.coerce.number().int().min(0).default(0),
  infants: z.coerce.number().int().min(0).default(0),
  pets: z.coerce.number().int().min(0).default(0),
  specialRequest: z.string().max(600).optional(),
  idempotencyKey: z.string().max(120).optional(),
});

// Server-authoritative quote calculation
router.post(
  "/quote",
  validateBody(quoteSchema),
  asyncHandler(async (req, res) => {
    const { listingId, checkIn, checkOut, adults, children } = req.body as z.infer<typeof quoteSchema>;
    const listing = await prisma.listing.findFirst({ where: { id: listingId, deletedAt: null } });
    if (!listing) throw new AppError(404, "LISTING_NOT_FOUND", "Listing not found.");

    const start = normalizeUtcDate(checkIn);
    const end = normalizeUtcDate(checkOut);
    if (end <= start) throw new AppError(400, "INVALID_DATES", "Check-out must be after check-in.");

    const guestsCount = adults + children;
    if (guestsCount > listing.maxGuests) {
      throw new AppError(400, "MAX_GUESTS_EXCEEDED", `Maximum ${listing.maxGuests} guests allowed.`);
    }

    const breakdown = calculateBookingPrice({
      pricePerNight: listing.pricePerNight,
      cleaningFee: listing.cleaningFee,
      checkIn: start,
      checkOut: end,
      currency: listing.currency,
    });

    const overlapBooking = await prisma.booking.findFirst({
      where: {
        listingId,
        status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
        AND: [{ checkIn: { lt: end } }, { checkOut: { gt: start } }],
      },
    });
    const overlapBlock = await prisma.availabilityBlock.findFirst({
      where: {
        listingId,
        AND: [{ startDate: { lt: end } }, { endDate: { gt: start } }],
      },
    });

    return sendSuccess(res, {
      ...breakdown,
      available: !overlapBooking && !overlapBlock,
    });
  })
);

// Create PENDING_PAYMENT booking hold with atomic overlap check & idempotency
router.post(
  "/",
  requireAuth,
  validateBody(createBookingSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof createBookingSchema>;
    const headerKey = req.headers["idempotency-key"];
    const idempotencyKey =
      body.idempotencyKey || (typeof headerKey === "string" ? headerKey : undefined);

    if (idempotencyKey) {
      const existing = await prisma.booking.findUnique({
        where: { idempotencyKey },
        include: { listing: { include: { images: { take: 1 } } }, payment: true },
      });
      if (existing) {
        return sendSuccess(res, existing);
      }
    }

    const start = normalizeUtcDate(body.checkIn);
    const end = normalizeUtcDate(body.checkOut);
    const today = normalizeUtcDate(new Date());
    if (start < today) {
      throw new AppError(400, "PAST_DATE", "Check-in date cannot be in the past.");
    }
    if (end <= start) {
      throw new AppError(400, "INVALID_DATES", "Check-out date must be after check-in date.");
    }

    const booking = await prisma.$transaction(async (tx) => {
      const listing = await tx.listing.findFirst({
        where: { id: body.listingId, status: "PUBLISHED", deletedAt: null },
      });
      if (!listing) throw new AppError(404, "LISTING_NOT_FOUND", "Listing is unavailable.");
      if (listing.ownerId === req.user!.sub) {
        throw new AppError(400, "SELF_BOOKING", "You cannot book your own listing.");
      }

      const guestsCount = body.adults + body.children;
      if (guestsCount > listing.maxGuests) {
        throw new AppError(400, "MAX_GUESTS_EXCEEDED", `This stay accommodates up to ${listing.maxGuests} guests.`);
      }

      const conflictBooking = await tx.booking.findFirst({
        where: {
          listingId: listing.id,
          status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
          AND: [{ checkIn: { lt: end } }, { checkOut: { gt: start } }],
        },
      });
      if (conflictBooking) {
        throw new AppError(409, "BOOKING_DATE_CONFLICT", "Those dates are already reserved. Please pick different dates.");
      }

      const conflictBlock = await tx.availabilityBlock.findFirst({
        where: {
          listingId: listing.id,
          AND: [{ startDate: { lt: end } }, { endDate: { gt: start } }],
        },
      });
      if (conflictBlock) {
        throw new AppError(409, "DATE_BLOCKED", "The host has blocked one or more selected dates.");
      }

      const price = calculateBookingPrice({
        pricePerNight: listing.pricePerNight,
        cleaningFee: listing.cleaningFee,
        checkIn: start,
        checkOut: end,
        currency: listing.currency,
      });

      const holdExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

      return tx.booking.create({
        data: {
          confirmationCode: generateConfirmationCode(),
          listingId: listing.id,
          guestId: req.user!.sub,
          checkIn: start,
          checkOut: end,
          adults: body.adults,
          children: body.children,
          infants: body.infants,
          pets: body.pets,
          guestsCount,
          nights: price.nights,
          pricePerNight: price.pricePerNight,
          baseAmount: price.baseAmount,
          cleaningFee: price.cleaningFee,
          serviceFee: price.serviceFee,
          taxAmount: price.taxAmount,
          totalAmount: price.totalAmount,
          currency: price.currency,
          specialRequest: body.specialRequest,
          status: "PENDING_PAYMENT",
          holdExpiresAt,
          idempotencyKey,
        },
        include: {
          listing: {
            include: {
              images: { orderBy: { orderIndex: "asc" }, take: 2 },
              owner: { select: { id: true, fullName: true, avatarUrl: true, isSuperhost: true } },
            },
          },
        },
      });
    });

    return sendSuccess(res, booking, 201);
  })
);

// Guest trips
router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const bookings = await prisma.booking.findMany({
      where: { guestId: req.user!.sub },
      include: {
        listing: {
          include: {
            images: { orderBy: { orderIndex: "asc" }, take: 1 },
            owner: { select: { id: true, fullName: true, avatarUrl: true, isSuperhost: true } },
          },
        },
        payment: true,
        review: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return sendSuccess(res, bookings);
  })
);

// Host incoming reservations + analytics
router.get(
  "/host",
  requireAuth,
  asyncHandler(async (req, res) => {
    const bookings = await prisma.booking.findMany({
      where: { listing: { ownerId: req.user!.sub } },
      include: {
        listing: {
          select: { id: true, title: true, city: true, pricePerNight: true, images: { take: 1 } },
        },
        guest: { select: { id: true, fullName: true, email: true, avatarUrl: true, phone: true } },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const totalEarnings = bookings
      .filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED")
      .reduce((sum, b) => sum + b.baseAmount + b.cleaningFee, 0);

    const activeCount = bookings.filter((b) => b.status === "CONFIRMED").length;
    const totalNightsBooked = bookings
      .filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED")
      .reduce((sum, b) => sum + b.nights, 0);

    return sendSuccess(res, {
      bookings,
      stats: {
        totalEarnings: Math.round(totalEarnings),
        activeBookings: activeCount,
        totalBookings: bookings.length,
        totalNightsBooked,
      },
    });
  })
);

// Single booking detail
router.get(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        listing: {
          include: {
            images: { orderBy: { orderIndex: "asc" }, take: 3 },
            owner: { select: { id: true, fullName: true, avatarUrl: true, phone: true, isSuperhost: true } },
          },
        },
        payment: true,
        review: true,
      },
    });
    if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found.");
    if (booking.guestId !== req.user!.sub && booking.listing.ownerId !== req.user!.sub && req.user!.role !== "ADMIN") {
      throw new AppError(403, "FORBIDDEN", "Access denied.");
    }
    return sendSuccess(res, booking);
  })
);

// Cancel booking with policy-based refund calculation
router.post(
  "/:id/cancel",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { listing: true, payment: true },
    });
    if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found.");

    const isGuest = booking.guestId === req.user!.sub;
    const isHost = booking.listing.ownerId === req.user!.sub;
    if (!isGuest && !isHost && req.user!.role !== "ADMIN") {
      throw new AppError(403, "FORBIDDEN", "You cannot cancel this booking.");
    }
    if (booking.status === "CANCELLED" || booking.status === "EXPIRED") {
      throw new AppError(400, "ALREADY_CANCELLED", "Booking is already cancelled.");
    }

    const paid = booking.payment?.status === "PAID";
    const { refundAmount, refundPercent } = paid
      ? calculateRefundAmount({
          totalAmount: booking.totalAmount,
          checkIn: booking.checkIn,
          policy: booking.listing.cancellationPolicy,
          cancelledByHost: isHost,
        })
      : { refundAmount: 0, refundPercent: 0 };

    const updated = await prisma.$transaction(async (tx) => {
      if (booking.payment && paid && refundAmount > 0) {
        await tx.payment.update({
          where: { id: booking.payment.id },
          data: {
            refundedAmount: refundAmount,
            status: refundAmount >= booking.totalAmount ? "REFUNDED" : "PARTIALLY_REFUNDED",
          },
        });
      }
      return tx.booking.update({
        where: { id },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          refundAmount,
        },
        include: { payment: true },
      });
    });

    return sendSuccess(res, { ...updated, refundPercent });
  })
);

export default router;
