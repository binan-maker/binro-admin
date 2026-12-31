"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib";
import { Button } from "./Button";

export interface CustomDateRangeValue {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

interface DateRangePickerProps {
  value: CustomDateRangeValue;
  onApply: (range: CustomDateRangeValue) => void;
  minYear?: number;
  maxYear?: number;
  className?: string;
  align?: "left" | "right";
  ariaLabel?: string;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function parseIsoDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function formatDateRangeLabel(range: CustomDateRangeValue): string {
  const start = parseIsoDate(range.startDate);
  const end = parseIsoDate(range.endDate);
  if (!start || !end) return "Select date range";
  const sameYear = start.getFullYear() === end.getFullYear();
  const s = sameYear
    ? `${SHORT_MONTH_NAMES[start.getMonth()]} ${start.getDate()}`
    : `${SHORT_MONTH_NAMES[start.getMonth()]} ${start.getDate()}, ${start.getFullYear()}`;
  const e = `${SHORT_MONTH_NAMES[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;
  return `${s} – ${e}`;
}

function getCalendarCells(year: number, monthIndex: number) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function DateRangePicker({
  value,
  onApply,
  minYear = 2022,
  maxYear = 2030,
  className,
  align = "right",
  ariaLabel = "Select date range",
}: DateRangePickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const initialEnd = parseIsoDate(value.endDate) ?? new Date();
  const [viewYear, setViewYear] = useState(initialEnd.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialEnd.getMonth());
  const [draftStart, setDraftStart] = useState(value.startDate);
  const [draftEnd, setDraftEnd] = useState(value.endDate);
  const [awaitingEnd, setAwaitingEnd] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const yearOptions = useMemo(() => {
    const years: number[] = [];
    for (let y = minYear; y <= maxYear; y += 1) years.push(y);
    return years;
  }, [minYear, maxYear]);

  const cells = useMemo(
    () => getCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const isInvalid =
    !parseIsoDate(draftStart) ||
    !parseIsoDate(draftEnd) ||
    draftEnd < draftStart;

  const errorMessage =
    draftStart && draftEnd && draftEnd < draftStart
      ? "End date cannot be earlier than start date."
      : !parseIsoDate(draftStart) || !parseIsoDate(draftEnd)
        ? "Select valid start and end dates."
        : null;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setAwaitingEnd(false);
        setHoveredDate(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setAwaitingEnd(false);
        setHoveredDate(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleOpenToggle = () => {
    if (!open) {
      setDraftStart(value.startDate);
      setDraftEnd(value.endDate);
      setAwaitingEnd(false);
      setHoveredDate(null);
      const end = parseIsoDate(value.endDate);
      if (end) {
        setViewYear(end.getFullYear());
        setViewMonth(end.getMonth());
      }
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      if (viewYear > minYear) {
        setViewYear((y) => y - 1);
        setViewMonth(11);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      if (viewYear < maxYear) {
        setViewYear((y) => y + 1);
        setViewMonth(0);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (iso: string) => {
    if (!awaitingEnd) {
      setDraftStart(iso);
      setDraftEnd(iso);
      setAwaitingEnd(true);
    } else {
      if (iso < draftStart) {
        setDraftStart(iso);
        setDraftEnd(draftStart);
      } else {
        setDraftEnd(iso);
      }
      setAwaitingEnd(false);
      setHoveredDate(null);
    }
  };

  const handleCancel = () => {
    setDraftStart(value.startDate);
    setDraftEnd(value.endDate);
    setAwaitingEnd(false);
    setHoveredDate(null);
    setOpen(false);
  };

  const handleApply = () => {
    if (isInvalid) return;
    onApply({ startDate: draftStart, endDate: draftEnd });
    setAwaitingEnd(false);
    setHoveredDate(null);
    setOpen(false);
  };

  const previewStart =
    awaitingEnd && hoveredDate && hoveredDate < draftStart
      ? hoveredDate
      : draftStart;
  const previewEnd =
    awaitingEnd && hoveredDate
      ? hoveredDate < draftStart
        ? draftStart
        : hoveredDate
      : draftEnd;

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={handleOpenToggle}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border bg-surface px-3 text-xs font-medium text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30",
          open
            ? "border-brand text-brand"
            : "border-border hover:border-border-strong hover:bg-surface-muted",
        )}
      >
        <CalendarDays
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            open ? "text-brand" : "text-subtle-foreground",
          )}
          aria-hidden="true"
        />
        <span className="tabular-nums">{formatDateRangeLabel(value)}</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Choose custom date range"
          className={cn(
            "absolute z-40 mt-2 w-[312px] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-popover)]",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {/* Month / Year Navigation */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1.5">
              <select
                aria-label="Select month"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="h-8 rounded-lg border border-border bg-surface px-2 text-xs font-medium text-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                aria-label="Select year"
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="h-8 rounded-lg border border-border bg-surface px-2 text-xs font-medium text-foreground tabular-nums focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="mb-1 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-[11px] font-medium text-subtle-foreground"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Day Grid */}
          <div
            className="grid grid-cols-7 gap-y-0.5"
            onMouseLeave={() => setHoveredDate(null)}
          >
            {cells.map((day, idx) => {
              if (day === null) {
                return <span key={`empty-${idx}`} className="h-8" />;
              }
              const iso = toIsoDate(viewYear, viewMonth, day);
              const isStart = iso === previewStart;
              const isEnd = iso === previewEnd;
              const isEndpoint = isStart || isEnd;
              const inRange =
                Boolean(previewStart && previewEnd) &&
                previewEnd >= previewStart &&
                iso > previewStart &&
                iso < previewEnd;

              return (
                <div
                  key={iso}
                  className={cn(
                    "flex h-8 items-center justify-center",
                    inRange && "bg-brand-subtle",
                    isStart && previewEnd > previewStart && "rounded-l-full bg-brand-subtle",
                    isEnd && previewEnd > previewStart && "rounded-r-full bg-brand-subtle",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => handleDayClick(iso)}
                    onMouseEnter={() => {
                      if (awaitingEnd) setHoveredDate(iso);
                    }}
                    aria-label={iso}
                    aria-pressed={isEndpoint}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full text-xs tabular-nums transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                      isEndpoint
                        ? "bg-brand font-semibold text-white"
                        : inRange
                          ? "font-medium text-brand hover:bg-brand-border/50"
                          : "text-foreground hover:bg-surface-muted",
                    )}
                  >
                    {day}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Explicit Start / End Date Inputs */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-border pt-3.5">
            <label className="space-y-1">
              <span className="block text-[11px] font-medium text-muted-foreground">
                Start date
              </span>
              <input
                type="date"
                value={draftStart}
                onChange={(e) => {
                  setDraftStart(e.target.value);
                  setAwaitingEnd(false);
                }}
                className="h-8 w-full rounded-lg border border-border bg-surface px-2 text-[11px] text-foreground tabular-nums focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-medium text-muted-foreground">
                End date
              </span>
              <input
                type="date"
                value={draftEnd}
                onChange={(e) => {
                  setDraftEnd(e.target.value);
                  setAwaitingEnd(false);
                }}
                className="h-8 w-full rounded-lg border border-border bg-surface px-2 text-[11px] text-foreground tabular-nums focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
              />
            </label>
          </div>

          {errorMessage ? (
            <p
              role="alert"
              className="mt-2.5 text-[11px] font-medium text-error"
            >
              {errorMessage}
            </p>
          ) : null}

          {/* Actions */}
          <div className="mt-3.5 flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={isInvalid}
              onClick={handleApply}
            >
              Apply
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
