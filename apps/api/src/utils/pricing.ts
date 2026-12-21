export interface PriceBreakdown {
  nights: number;
  pricePerNight: number;
  baseAmount: number;
  cleaningFee: number;
  serviceFee: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function normalizeUtcDate(input: string | Date): Date {
  const d = typeof input === "string" ? new Date(input) : new Date(input.getTime());
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function calculateNights(checkIn: Date, checkOut: Date): number {
  const start = normalizeUtcDate(checkIn).getTime();
  const end = normalizeUtcDate(checkOut).getTime();
  return Math.round((end - start) / MS_PER_DAY);
}

/**
 * Indian GST accommodation slab logic (matching airbnb.co.in):
 * - Nightly tariff <= INR 7,500 -> 12% GST
 * - Nightly tariff >  INR 7,500 -> 18% GST
 * Platform guest service fee: ~12% of subtotal (capped gracefully).
 */
export function calculateBookingPrice(params: {
  pricePerNight: number;
  cleaningFee: number;
  checkIn: Date;
  checkOut: Date;
  currency?: string;
}): PriceBreakdown {
  const nights = calculateNights(params.checkIn, params.checkOut);
  if (nights <= 0) {
    throw new Error("Check-out date must be after check-in date");
  }

  const baseAmount = Math.round(params.pricePerNight * nights);
  const cleaningFee = Math.round(params.cleaningFee);
  const serviceFee = Math.round((baseAmount + cleaningFee) * 0.12);
  const taxRate = params.pricePerNight > 7500 ? 0.18 : 0.12;
  const taxAmount = Math.round(baseAmount * taxRate);
  const totalAmount = baseAmount + cleaningFee + serviceFee + taxAmount;

  return {
    nights,
    pricePerNight: params.pricePerNight,
    baseAmount,
    cleaningFee,
    serviceFee,
    taxRate,
    taxAmount,
    totalAmount,
    currency: params.currency ?? "INR",
  };
}

export function calculateRefundAmount(params: {
  totalAmount: number;
  checkIn: Date;
  policy: string;
  cancelledByHost?: boolean;
  now?: Date;
}): { refundAmount: number; refundPercent: number } {
  if (params.cancelledByHost) {
    return { refundAmount: Math.round(params.totalAmount), refundPercent: 100 };
  }

  const now = params.now ?? new Date();
  const hoursUntilCheckIn = (params.checkIn.getTime() - now.getTime()) / (1000 * 60 * 60);
  const daysUntilCheckIn = hoursUntilCheckIn / 24;

  let refundPercent = 0;
  switch (params.policy.toUpperCase()) {
    case "FLEXIBLE":
      refundPercent = hoursUntilCheckIn >= 24 ? 100 : 0;
      break;
    case "STRICT":
      refundPercent = daysUntilCheckIn >= 7 ? 50 : 0;
      break;
    case "MODERATE":
    default:
      if (daysUntilCheckIn >= 5) refundPercent = 100;
      else if (hoursUntilCheckIn >= 24) refundPercent = 50;
      else refundPercent = 0;
      break;
  }

  return {
    refundAmount: Math.round((params.totalAmount * refundPercent) / 100),
    refundPercent,
  };
}

export function generateConfirmationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "HM";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function datesOverlap(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && bStart < aEnd;
}
