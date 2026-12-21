import { describe, expect, it } from "vitest";
import {
  calculateBookingPrice,
  calculateNights,
  calculateRefundAmount,
  datesOverlap,
} from "./pricing.js";

describe("Booking pricing & Indian GST engine", () => {
  it("calculates exact nights between dates", () => {
    expect(calculateNights(new Date("2026-12-20"), new Date("2026-12-24"))).toBe(4);
  });

  it("applies 12% GST slab when nightly rate <= INR 7,500", () => {
    const quote = calculateBookingPrice({
      pricePerNight: 6000,
      cleaningFee: 1000,
      checkIn: new Date("2026-12-20"),
      checkOut: new Date("2026-12-22"),
    });
    expect(quote.nights).toBe(2);
    expect(quote.baseAmount).toBe(12000);
    expect(quote.taxRate).toBe(0.12);
    expect(quote.taxAmount).toBe(1440);
    expect(quote.serviceFee).toBe(Math.round(13000 * 0.12));
    expect(quote.totalAmount).toBe(12000 + 1000 + quote.serviceFee + 1440);
  });

  it("applies 18% GST slab when nightly rate > INR 7,500", () => {
    const quote = calculateBookingPrice({
      pricePerNight: 14500,
      cleaningFee: 1800,
      checkIn: new Date("2026-12-20"),
      checkOut: new Date("2026-12-23"),
    });
    expect(quote.taxRate).toBe(0.18);
    expect(quote.taxAmount).toBe(Math.round(43500 * 0.18));
  });

  it("detects overlapping date intervals correctly", () => {
    expect(
      datesOverlap(
        new Date("2026-12-10"),
        new Date("2026-12-15"),
        new Date("2026-12-14"),
        new Date("2026-12-18")
      )
    ).toBe(true);
    // Back-to-back checkout/check-in does NOT overlap ([) half-open range)
    expect(
      datesOverlap(
        new Date("2026-12-10"),
        new Date("2026-12-15"),
        new Date("2026-12-15"),
        new Date("2026-12-18")
      )
    ).toBe(false);
  });

  it("calculates MODERATE cancellation refunds properly", () => {
    const now = new Date("2026-12-01");
    expect(
      calculateRefundAmount({
        totalAmount: 20000,
        checkIn: new Date("2026-12-10"),
        policy: "MODERATE",
        now,
      }).refundPercent
    ).toBe(100);
    expect(
      calculateRefundAmount({
        totalAmount: 20000,
        checkIn: new Date("2026-12-03"),
        policy: "MODERATE",
        now,
      }).refundPercent
    ).toBe(50);
    expect(
      calculateRefundAmount({
        totalAmount: 20000,
        checkIn: new Date("2026-12-01T12:00:00Z"),
        policy: "MODERATE",
        now,
      }).refundPercent
    ).toBe(0);
  });
});
