"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, toIsoDate } from "@/lib/format";

interface UnavailableRange {
  start: string;
  end: string;
}

interface AvailabilityCalendarProps {
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  unavailableRanges?: UnavailableRange[];
  monthsToShow?: 1 | 2;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function AvailabilityCalendar({
  checkIn,
  checkOut,
  onChange,
  unavailableRanges = [],
  monthsToShow = 2,
}: AvailabilityCalendarProps) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [baseMonth, setBaseMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  function isUnavailable(date: Date): boolean {
    if (date < today) return true;
    const t = date.getTime();
    return unavailableRanges.some((r) => {
      const s = new Date(r.start);
      s.setHours(0, 0, 0, 0);
      const e = new Date(r.end);
      e.setHours(0, 0, 0, 0);
      return t >= s.getTime() && t < e.getTime();
    });
  }

  function hasUnavailableBetween(startStr: string, endStr: string): boolean {
    const s = new Date(startStr);
    const e = new Date(endStr);
    const cursor = new Date(s);
    while (cursor < e) {
      if (isUnavailable(cursor)) return true;
      cursor.setDate(cursor.getDate() + 1);
    }
    return false;
  }

  function handleDayClick(date: Date) {
    if (isUnavailable(date)) return;
    const iso = toIsoDate(date);
    if (!checkIn || (checkIn && checkOut)) {
      onChange(iso, "");
      return;
    }
    if (iso <= checkIn) {
      onChange(iso, "");
      return;
    }
    if (hasUnavailableBetween(checkIn, iso)) {
      onChange(iso, "");
      return;
    }
    onChange(checkIn, iso);
  }

  function renderMonth(offset: number) {
    const monthDate = new Date(baseMonth.getFullYear(), baseMonth.getMonth() + offset, 1);
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDayIdx = monthDate.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<Date | null> = [];
    for (let i = 0; i < firstDayIdx; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

    return (
      <div className="flex-1 min-w-[260px]">
        <div className="mb-4 text-center text-[15px] font-semibold text-[#222222]">
          {monthDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </div>
        <div className="grid grid-cols-7 mb-2">
          {WEEKDAYS.map((w) => (
            <div key={w} className="text-center text-xs font-medium text-[#717171]">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {cells.map((date, idx) => {
            if (!date) return <div key={`e-${idx}`} />;
            const iso = toIsoDate(date);
            const disabled = isUnavailable(date);
            const isStart = iso === checkIn;
            const isEnd = iso === checkOut;
            const inRange = checkIn && checkOut && iso > checkIn && iso < checkOut;

            return (
              <button
                key={iso}
                type="button"
                disabled={disabled}
                onClick={() => handleDayClick(date)}
                className={cn(
                  "relative h-10 w-full text-sm font-medium transition",
                  inRange && "bg-[#F7F7F7]",
                  isStart && checkOut && "rounded-l-full bg-[#F7F7F7]",
                  isEnd && "rounded-r-full bg-[#F7F7F7]",
                  disabled && "text-[#CCCCCC] line-through cursor-not-allowed"
                )}
              >
                <span
                  className={cn(
                    "mx-auto flex h-10 w-10 items-center justify-center rounded-full transition",
                    (isStart || isEnd) && "bg-[#222222] text-white font-semibold",
                    !disabled && !isStart && !isEnd && "hover:border hover:border-[#222222]"
                  )}
                >
                  {date.getDate()}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const canGoPrev =
    baseMonth.getFullYear() > today.getFullYear() ||
    baseMonth.getMonth() > today.getMonth();

  return (
    <div className="select-none">
      <div className="relative">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() =>
            setBaseMonth(new Date(baseMonth.getFullYear(), baseMonth.getMonth() - 1, 1))
          }
          className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F7F7F7] disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() =>
            setBaseMonth(new Date(baseMonth.getFullYear(), baseMonth.getMonth() + 1, 1))
          }
          className="absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F7F7F7]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className={cn("flex flex-col gap-8", monthsToShow === 2 && "md:flex-row md:gap-10")}>
          {renderMonth(0)}
          {monthsToShow === 2 && renderMonth(1)}
        </div>
      </div>

      {(checkIn || checkOut) && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => onChange("", "")}
            className="text-sm font-semibold underline text-[#222222] hover:text-[#717171]"
          >
            Clear dates
          </button>
        </div>
      )}
    </div>
  );
}
