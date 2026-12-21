import path from "node:path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { prisma } from "./config/db.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import listingsRoutes from "./modules/listings/listings.routes.js";
import bookingsRoutes from "./modules/bookings/bookings.routes.js";
import paymentsRoutes from "./modules/payments/payments.routes.js";
import reviewsRoutes from "./modules/reviews/reviews.routes.js";
import wishlistsRoutes from "./modules/wishlists/wishlists.routes.js";
import messagesRoutes from "./modules/messages/messages.routes.js";
import uploadsRoutes from "./modules/uploads/uploads.routes.js";

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: [
      env.CLIENT_URL,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "https://ascent-runner-mustard.ngrok-free.dev",
      /\.ngrok-free\.dev$/,
      /\.ngrok\.app$/,
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Static uploaded images
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

// Rate limit auth endpoints
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
});

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      status: "ok",
      service: "airbnb-clone-api",
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({ success: false, status: "db_unavailable" });
  }
});

app.use("/api/v1/auth", authLimiter, authRoutes);
app.use("/api/v1/users", usersRoutes);
app.use("/api/v1/listings", listingsRoutes);
app.use("/api/v1/bookings", bookingsRoutes);
app.use("/api/v1/payments", paymentsRoutes);
app.use("/api/v1/reviews", reviewsRoutes);
app.use("/api/v1/wishlists", wishlistsRoutes);
app.use("/api/v1/messages", messagesRoutes);
app.use("/api/v1/uploads", uploadsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

// Background hold-expiry sweep every 2 minutes
async function expireStaleBookingHolds() {
  try {
    const result = await prisma.booking.updateMany({
      where: {
        status: "PENDING_PAYMENT",
        holdExpiresAt: { lt: new Date() },
      },
      data: { status: "EXPIRED" },
    });
    if (result.count > 0) {
      console.log(`[HoldExpiry] Released ${result.count} expired booking hold(s).`);
    }
  } catch {
    // ignore transient startup errors
  }
}

const server = app.listen(env.PORT, () => {
  console.log(`Airbnb Clone API running at http://localhost:${env.PORT}`);
  console.log(`Health check: http://localhost:${env.PORT}/health`);
  setInterval(expireStaleBookingHolds, 2 * 60 * 1000);
});

process.on("SIGTERM", () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
});

export default app;
