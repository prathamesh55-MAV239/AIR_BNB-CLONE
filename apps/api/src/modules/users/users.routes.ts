import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { AppError, asyncHandler, sendSuccess } from "../../utils/errors.js";
import { sanitizeUser, signAccessToken } from "../../utils/jwt.js";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";

const router = Router();

const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phone: z.string().max(25).optional().nullable(),
  bio: z.string().max(800).optional().nullable(),
  location: z.string().max(120).optional().nullable(),
  avatarUrl: z.string().max(500).optional().nullable(),
  languages: z.array(z.string()).optional(),
});

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      include: {
        _count: { select: { listings: true, bookings: true, wishlists: true } },
      },
    });
    if (!user) throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    return sendSuccess(res, sanitizeUser(user));
  })
);

router.patch(
  "/me",
  requireAuth,
  validateBody(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof updateProfileSchema>;
    const updated = await prisma.user.update({
      where: { id: req.user!.sub },
      data: {
        ...(body.fullName !== undefined ? { fullName: body.fullName } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        ...(body.bio !== undefined ? { bio: body.bio } : {}),
        ...(body.location !== undefined ? { location: body.location } : {}),
        ...(body.avatarUrl !== undefined ? { avatarUrl: body.avatarUrl } : {}),
        ...(body.languages !== undefined ? { languages: JSON.stringify(body.languages) } : {}),
      },
    });
    return sendSuccess(res, sanitizeUser(updated));
  })
);

router.post(
  "/me/become-host",
  requireAuth,
  asyncHandler(async (req, res) => {
    const updated = await prisma.user.update({
      where: { id: req.user!.sub },
      data: { role: "HOST" },
    });
    const accessToken = signAccessToken({
      sub: updated.id,
      email: updated.email,
      role: updated.role,
    });
    return sendSuccess(res, { accessToken, user: sanitizeUser(updated) });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) throw new AppError(400, "INVALID_ID", "Invalid user id.");

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        bio: true,
        location: true,
        languages: true,
        role: true,
        isSuperhost: true,
        isVerified: true,
        createdAt: true,
        listings: {
          where: { status: "PUBLISHED", deletedAt: null },
          include: { images: { orderBy: { orderIndex: "asc" }, take: 3 } },
          take: 12,
        },
        _count: { select: { listings: true, reviews: true } },
      },
    });

    if (!user) throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    return sendSuccess(res, user);
  })
);

export default router;
