import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { AppError, asyncHandler, sendSuccess } from "../../utils/errors.js";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";

const router = Router();

const createReviewSchema = z.object({
  bookingId: z.coerce.number().int().positive(),
  ratingOverall: z.coerce.number().int().min(1).max(5),
  ratingCleanliness: z.coerce.number().int().min(1).max(5).default(5),
  ratingAccuracy: z.coerce.number().int().min(1).max(5).default(5),
  ratingCheckin: z.coerce.number().int().min(1).max(5).default(5),
  ratingCommunication: z.coerce.number().int().min(1).max(5).default(5),
  ratingLocation: z.coerce.number().int().min(1).max(5).default(5),
  ratingValue: z.coerce.number().int().min(1).max(5).default(5),
  comment: z.string().min(10, "Please write at least 10 characters").max(1500),
});

const hostReplySchema = z.object({
  hostReply: z.string().min(3).max(1000),
});

router.get(
  "/listing/:listingId",
  asyncHandler(async (req, res) => {
    const listingId = Number(req.params.listingId);
    const reviews = await prisma.review.findMany({
      where: { listingId },
      include: {
        author: { select: { id: true, fullName: true, avatarUrl: true, location: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return sendSuccess(res, reviews);
  })
);

router.post(
  "/",
  requireAuth,
  validateBody(createReviewSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof createReviewSchema>;
    const booking = await prisma.booking.findUnique({
      where: { id: body.bookingId },
      include: { review: true },
    });

    if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found.");
    if (booking.guestId !== req.user!.sub) {
      throw new AppError(403, "FORBIDDEN", "Only the guest who stayed can review this booking.");
    }
    if (!["CONFIRMED", "COMPLETED"].includes(booking.status)) {
      throw new AppError(400, "STAY_NOT_ELIGIBLE", "Only confirmed or completed stays can be reviewed.");
    }
    if (booking.review) {
      throw new AppError(409, "ALREADY_REVIEWED", "You have already submitted a review for this stay.");
    }

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          bookingId: booking.id,
          listingId: booking.listingId,
          authorId: req.user!.sub,
          ratingOverall: body.ratingOverall,
          ratingCleanliness: body.ratingCleanliness,
          ratingAccuracy: body.ratingAccuracy,
          ratingCheckin: body.ratingCheckin,
          ratingCommunication: body.ratingCommunication,
          ratingLocation: body.ratingLocation,
          ratingValue: body.ratingValue,
          comment: body.comment,
        },
        include: {
          author: { select: { id: true, fullName: true, avatarUrl: true, location: true } },
        },
      });

      const agg = await tx.review.aggregate({
        where: { listingId: booking.listingId },
        _avg: { ratingOverall: true },
        _count: { id: true },
      });

      const avgRating = Number((agg._avg.ratingOverall ?? 0).toFixed(2));
      const reviewCount = agg._count.id;

      await tx.listing.update({
        where: { id: booking.listingId },
        data: {
          avgRating,
          reviewCount,
          isGuestFavourite: avgRating >= 4.8 && reviewCount >= 2,
        },
      });

      return created;
    });

    return sendSuccess(res, review, 201);
  })
);

router.post(
  "/:id/reply",
  requireAuth,
  validateBody(hostReplySchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const review = await prisma.review.findUnique({
      where: { id },
      include: { listing: true },
    });
    if (!review) throw new AppError(404, "REVIEW_NOT_FOUND", "Review not found.");
    if (review.listing.ownerId !== req.user!.sub) {
      throw new AppError(403, "FORBIDDEN", "Only the host can reply to this review.");
    }

    const updated = await prisma.review.update({
      where: { id },
      data: {
        hostReply: req.body.hostReply,
        hostRepliedAt: new Date(),
      },
    });
    return sendSuccess(res, updated);
  })
);

export default router;
