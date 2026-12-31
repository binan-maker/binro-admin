"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, Settings } from "lucide-react";
import { useCustomers } from "@/components/customers";
import { ConfirmDialog } from "@/components/ui";
import { cn } from "@/lib";

export function ProfileMenu() {
  const { activeAdmin, canDo } = useCustomers();
  const [open, setOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  return (
    <>
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="flex h-9 items-center gap-2 rounded-lg border border-transparent px-1.5 transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:pr-2"
        >
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-subtle text-[11px] font-semibold text-brand"
            aria-hidden="true"
          >
            {activeAdmin.initials}
          </span>
          <span className="hidden whitespace-nowrap text-xs font-medium text-foreground sm:block">
            {activeAdmin.name}
          </span>
          <ChevronDown
            className={cn(
              "hidden h-3.5 w-3.5 text-subtle-foreground transition-transform duration-150 sm:block",
              open && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>

        {open ? (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]"
          >
            <div className="border-b border-border px-3.5 py-2.5">
              <p className="truncate text-sm font-semibold text-foreground">
                {activeAdmin.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {activeAdmin.email}
              </p>
            </div>

            <div className="p-1.5">
              {canDo("settings", "view") ? (
                <Link
                  href="/settings"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-foreground transition-colors hover:bg-surface-muted"
                >
                  <Settings
                    className="h-4 w-4 text-subtle-foreground"
                    aria-hidden="true"
                  />
                  <span>Settings</span>
                </Link>
              ) : null}
            </div>

            <div className="border-t border-border p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  setSignOutOpen(true);
                }}
                className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-error transition-colors hover:bg-error-subtle"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={signOutOpen}
        title="Sign out"
        description="Sign-in and session management are not enabled yet."
        confirmLabel="Close"
        cancelLabel="Cancel"
        onConfirm={() => setSignOutOpen(false)}
        onClose={() => setSignOutOpen(false)}
      />
    </>
  );
}
