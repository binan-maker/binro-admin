"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { ALL_NAV_ITEMS, getSectionTitle } from "@/constants";
import { useCustomers } from "@/components/customers";
import { NavIcon } from "@/components/shared";
import { cn } from "@/lib";
import type { PermissionModuleKey } from "@/types";

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function CommandSearchModal({ open, onClose }: CommandSearchModalProps) {
  const router = useRouter();
  const { canDo } = useCustomers();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredItems = useMemo(() => {
    const permitted = ALL_NAV_ITEMS.filter((item) =>
      canDo(item.id as PermissionModuleKey, "view"),
    );
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return permitted;
    return permitted.filter(
      (item) =>
        item.label.toLowerCase().includes(trimmed) ||
        item.description.toLowerCase().includes(trimmed) ||
        getSectionTitle(item.section).toLowerCase().includes(trimmed),
    );
  }, [query, canDo]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const safeActiveIndex =
    filteredItems.length === 0
      ? -1
      : Math.min(activeIndex, filteredItems.length - 1);

  const handleSelect = (href: string) => {
    router.push(href);
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex(
          (prev) => (prev - 1 + filteredItems.length) % filteredItems.length,
        );
      }
    } else if (event.key === "Enter" && safeActiveIndex >= 0) {
      event.preventDefault();
      handleSelect(filteredItems[safeActiveIndex].href);
    }
  };

  const handleClose = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation search"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={handleClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search
            className="h-4 w-4 shrink-0 text-subtle-foreground"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to a section (e.g. Properties, Tenants, Settings)..."
            className="h-12 flex-1 bg-transparent text-sm text-foreground placeholder:text-subtle-foreground focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close search"
            className="flex h-7 w-7 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="sidebar-scroll max-h-[340px] overflow-y-auto p-2">
          {filteredItems.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No matching sections found.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {filteredItems.map((item, index) => {
                const isActive = index === safeActiveIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => handleSelect(item.href)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                        isActive
                          ? "bg-brand-subtle text-brand"
                          : "text-foreground hover:bg-surface-muted",
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <NavIcon
                          name={item.id}
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isActive ? "text-brand" : "text-subtle-foreground",
                          )}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {item.label}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {getSectionTitle(item.section)} · {item.description}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 transition-opacity",
                          isActive ? "opacity-100" : "opacity-0",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-surface px-4 py-2 text-[11px] text-muted-foreground">
          <span>Navigation search · Entity search connects with database</span>
          <span className="font-mono">Esc</span>
        </div>
      </div>
    </div>
  );
}
