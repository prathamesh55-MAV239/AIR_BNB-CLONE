import { Router } from "express";
import { prisma } from "../../config/db.js";
import { AppError, asyncHandler, sendSuccess } from "../../utils/errors.js";
import { requireAuth } from "../../middleware/auth.js";

const router = Router();

router.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const items = await prisma.wishlist.findMany({
      where: { userId: req.user!.sub },
      include: {
        listing: {
          include: {
            images: { orderBy: { orderIndex: "asc" } },
            owner: { select: { id: true, fullName: true, avatarUrl: true, isSuperhost: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = items.map((w) => ({
      folder: w.folder,
      savedAt: w.createdAt,
      listing: {
        ...w.listing,
        amenities: JSON.parse(w.listing.amenities || "[]"),
        isSaved: true,
      },
    }));
    return sendSuccess(res, formatted);
  })
);

router.post(
  "/:listingId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const listingId = Number(req.params.listingId);
    if (!Number.isFinite(listingId)) throw new AppError(400, "INVALID_ID", "Invalid listing id.");

    const existing = await prisma.wishlist.findUnique({
      where: { userId_listingId: { userId: req.user!.sub, listingId } },
    });

    if (existing) {
      await prisma.wishlist.delete({
        where: { userId_listingId: { userId: req.user!.sub, listingId } },
      });
      return sendSuccess(res, { saved: false, listingId });
    }

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) throw new AppError(404, "LISTING_NOT_FOUND", "Listing not found.");

    await prisma.wishlist.create({
      data: {
        userId: req.user!.sub,
        listingId,
        folder: (req.body?.folder as string) || "Saved stays",
      },
    });
    return sendSuccess(res, { saved: true, listingId }, 201);
  })
);

export default router;
