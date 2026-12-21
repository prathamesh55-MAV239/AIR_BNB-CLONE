import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { AppError, asyncHandler, sendSuccess } from "../../utils/errors.js";
import {
  generateRefreshToken,
  hashToken,
  sanitizeUser,
  signAccessToken,
} from "../../utils/jwt.js";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";

const router = Router();

const registerSchema = z.object({
  email: z.string().email("Please enter a valid email address").transform((v) => v.toLowerCase().trim()),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Full name is required").max(120).trim(),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email().transform((v) => v.toLowerCase().trim()),
  password: z.string().min(1, "Password is required"),
});

const googleDemoSchema = z.object({
  email: z.string().email().transform((v) => v.toLowerCase().trim()),
  fullName: z.string().min(2).max(120),
});

function setRefreshCookie(res: import("express").Response, rawToken: string, expiresAt: Date) {
  res.cookie("refreshToken", rawToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/api/v1/auth",
  });
}

async function issueSession(res: import("express").Response, user: { id: number; email: string; role: string }) {
  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role });
  const refresh = generateRefreshToken();
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: refresh.hash,
      expiresAt: refresh.expiresAt,
    },
  });
  setRefreshCookie(res, refresh.raw, refresh.expiresAt);
  return accessToken;
}

router.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { email, password, fullName, phone } = req.body as z.infer<typeof registerSchema>;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(409, "EMAIL_EXISTS", "An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        phone,
        authProvider: "LOCAL",
        role: "GUEST",
        isVerified: true,
        languages: JSON.stringify(["English", "Hindi"]),
      },
    });

    const accessToken = await issueSession(res, user);
    return sendSuccess(res, { accessToken, user: sanitizeUser(user) }, 201);
  })
);

router.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as z.infer<typeof loginSchema>;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.passwordHash) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    const accessToken = await issueSession(res, user);
    return sendSuccess(res, { accessToken, user: sanitizeUser(user) });
  })
);

// OAuth2 demo handler (production swaps in google-auth-library ID token verification)
router.post(
  "/google",
  validateBody(googleDemoSchema),
  asyncHandler(async (req, res) => {
    const { email, fullName } = req.body as z.infer<typeof googleDemoSchema>;
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          fullName,
          authProvider: "GOOGLE",
          role: "GUEST",
          isVerified: true,
          languages: JSON.stringify(["English"]),
        },
      });
    }
    const accessToken = await issueSession(res, user);
    return sendSuccess(res, { accessToken, user: sanitizeUser(user) });
  })
);

router.post(
  "/refresh",
  asyncHandler(async (req, res) => {
    const rawToken = req.cookies?.refreshToken as string | undefined;
    if (!rawToken) {
      throw new AppError(401, "NO_REFRESH_TOKEN", "Refresh token missing.");
    }

    const tokenHash = hashToken(rawToken);
    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      res.clearCookie("refreshToken", { path: "/api/v1/auth" });
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "Session expired. Please log in again.");
    }

    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revoked: true },
    });

    const accessToken = await issueSession(res, stored.user);
    return sendSuccess(res, { accessToken, user: sanitizeUser(stored.user) });
  })
);

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    const rawToken = req.cookies?.refreshToken as string | undefined;
    if (rawToken) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(rawToken) },
        data: { revoked: true },
      });
    }
    res.clearCookie("refreshToken", { path: "/api/v1/auth" });
    return sendSuccess(res, { loggedOut: true });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      include: {
        _count: {
          select: { listings: true, bookings: true, wishlists: true, reviews: true },
        },
      },
    });
    if (!user) throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    return sendSuccess(res, sanitizeUser(user));
  })
);

export default router;
