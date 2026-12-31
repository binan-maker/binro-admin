"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Check } from "lucide-react";
import { cn } from "@/lib";

interface DemoNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}

const INITIAL_DEMO_NOTIFICATIONS: readonly DemoNotification[] = [
  {
    id: "notif-1",
    title: "Payment verification pending",
    detail: "Sample: GreenView PG invoice awaits review.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "notif-2",
    title: "Onboarding step incomplete",
    detail: "Sample: NorthStar Stays has not added room inventory.",
    time: "5h ago",
    unread: true,
  },
  {
    id: "notif-3",
    title: "New support ticket opened",
    detail: "Sample: Billing receipt export query received.",
    time: "1d ago",
    unread: false,
  },
];

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<DemoNotification[]>(() => [
    ...INITIAL_DEMO_NOTIFICATIONS,
  ]);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = items.filter((item) => item.unread).length;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread sample items)` : ""}`}
        aria-expanded={open}
        aria-haspopup="menu"
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors duration-150 hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
        {unreadCount > 0 ? (
          <span
            className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand ring-2 ring-surface"
            aria-hidden="true"
          />
        ) : null}
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Notifications
              </p>
              <p className="text-xs text-muted-foreground">
                Demo preview items
              </p>
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-brand transition-opacity hover:opacity-80"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Mark read
              </button>
            ) : null}
          </div>

          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "px-4 py-3 transition-colors hover:bg-surface-muted/60",
                  item.unread && "bg-brand-subtle/40",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">
                    {item.title}
                  </p>
                  <span className="shrink-0 text-[11px] text-subtle-foreground tabular-nums">
                    {item.time}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>

          <div className="border-t border-border bg-surface px-4 py-2 text-center text-[11px] text-muted-foreground">
            Live notification delivery is deferred until backend setup.
          </div>
        </div>
      ) : null}
    </div>
  );
}
