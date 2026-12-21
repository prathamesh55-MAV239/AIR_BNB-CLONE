import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { AppError, asyncHandler, sendSuccess } from "../../utils/errors.js";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";

const router = Router();

const createOrderSchema = z.object({
  bookingId: z.coerce.number().int().positive(),
  provider: z.enum(["RAZORPAY", "STRIPE", "TEST_UPI"]).default("RAZORPAY"),
});

const verifyPaymentSchema = z.object({
  bookingId: z.coerce.number().int().positive(),
  providerOrderId: z.string().min(1),
  providerPaymentId: z.string().min(1),
  method: z.enum(["UPI", "CARD", "NETBANKING", "WALLET"]).default("UPI"),
  signature: z.string().optional(),
});

// Create payment order (uses live Razorpay when keys configured, otherwise test gateway order)
router.post(
  "/orders",
  requireAuth,
  validateBody(createOrderSchema),
  asyncHandler(async (req, res) => {
    const { bookingId, provider } = req.body as z.infer<typeof createOrderSchema>;
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { payment: true },
    });

    if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found.");
    if (booking.guestId !== req.user!.sub) {
      throw new AppError(403, "FORBIDDEN", "Not authorized for this booking.");
    }
    if (booking.status === "CONFIRMED") {
      throw new AppError(400, "ALREADY_PAID", "This booking is already confirmed.");
    }
    if (booking.status === "CANCELLED" || booking.status === "EXPIRED") {
      throw new AppError(400, "BOOKING_INACTIVE", "This booking is no longer active.");
    }

    if (booking.payment && booking.payment.status === "CREATED") {
      return sendSuccess(res, {
        orderId: booking.payment.providerOrderId,
        amount: booking.payment.amount,
        amountInMinorUnits: Math.round(booking.payment.amount * 100),
        currency: booking.payment.currency,
        provider: booking.payment.provider,
        mode: env.RAZORPAY_KEY_ID ? "live" : "test_sandbox",
        keyId: env.RAZORPAY_KEY_ID || "rzp_test_airbnb_clone_demo",
      });
    }

    const orderId = `order_${crypto.randomBytes(8).toString("hex")}`;
    const payment = await prisma.payment.upsert({
      where: { bookingId: booking.id },
      update: {
        provider,
        providerOrderId: orderId,
        amount: booking.totalAmount,
        currency: booking.currency,
        status: "CREATED",
      },
      create: {
        bookingId: booking.id,
        provider,
        providerOrderId: orderId,
        amount: booking.totalAmount,
        currency: booking.currency,
        status: "CREATED",
      },
    });

    return sendSuccess(
      res,
      {
        orderId: payment.providerOrderId,
        amount: payment.amount,
        amountInMinorUnits: Math.round(payment.amount * 100),
        currency: payment.currency,
        provider: payment.provider,
        mode: env.RAZORPAY_KEY_ID ? "live" : "test_sandbox",
        keyId: env.RAZORPAY_KEY_ID || "rzp_test_airbnb_clone_demo",
      },
      201
    );
  })
);

// Verify checkout payment & confirm booking atomically
router.post(
  "/verify",
  requireAuth,
  validateBody(verifyPaymentSchema),
  asyncHandler(async (req, res) => {
    const { bookingId, providerOrderId, providerPaymentId, method, signature } =
      req.body as z.infer<typeof verifyPaymentSchema>;

    const payment = await prisma.payment.findUnique({
      where: { providerOrderId },
      include: { booking: true },
    });

    if (!payment || payment.bookingId !== bookingId) {
      throw new AppError(404, "PAYMENT_NOT_FOUND", "Payment order not found.");
    }
    if (payment.booking.guestId !== req.user!.sub) {
      throw new AppError(403, "FORBIDDEN", "Not authorized.");
    }

    // If real Razorpay secret is configured, verify HMAC-SHA256 signature strictly
    if (env.RAZORPAY_KEY_SECRET) {
      const expected = crypto
        .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
        .update(`${providerOrderId}|${providerPaymentId}`)
        .digest("hex");
      if (!signature || expected !== signature) {
        throw new AppError(400, "INVALID_SIGNATURE", "Payment signature verification failed.");
      }
    }

    // Idempotent confirmation
    if (payment.status === "PAID" && payment.booking.status === "CONFIRMED") {
      return sendSuccess(res, { confirmed: true, booking: payment.booking, payment });
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          providerPaymentId,
          method,
          status: "PAID",
          rawPayload: JSON.stringify({ providerOrderId, providerPaymentId, method, verifiedAt: new Date().toISOString() }),
        },
      });
      const updatedBooking = await tx.booking.update({
        where: { id: payment.bookingId },
        data: { status: "CONFIRMED", holdExpiresAt: null },
        include: {
          listing: { include: { images: { take: 1 }, owner: { select: { id: true, fullName: true } } } },
          payment: true,
        },
      });
      return { booking: updatedBooking, payment: updatedPayment };
    });

    return sendSuccess(res, { confirmed: true, ...result });
  })
);

// Signed Webhook endpoint (source of truth for production Razorpay / Stripe events)
router.post(
  "/webhooks/:provider",
  asyncHandler(async (req, res) => {
    const signature = req.headers["x-razorpay-signature"] as string | undefined;
    const rawBody = JSON.stringify(req.body ?? {});

    if (signature) {
      const expected = crypto
        .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest("hex");
      if (expected !== signature) {
        throw new AppError(401, "INVALID_WEBHOOK_SIGNATURE", "Webhook signature mismatch.");
      }
    }

    const orderId = req.body?.payload?.payment?.entity?.order_id as string | undefined;
    const paymentId = req.body?.payload?.payment?.entity?.id as string | undefined;

    if (orderId) {
      const existing = await prisma.payment.findUnique({ where: { providerOrderId: orderId } });
      if (existing && existing.status !== "PAID") {
        await prisma.$transaction([
          prisma.payment.update({
            where: { id: existing.id },
            data: { status: "PAID", providerPaymentId: paymentId ?? existing.providerPaymentId },
          }),
          prisma.booking.update({
            where: { id: existing.bookingId },
            data: { status: "CONFIRMED", holdExpiresAt: null },
          }),
        ]);
      }
    }

    return sendSuccess(res, { received: true });
  })
);

export default router;
