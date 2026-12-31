"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, LogOut, Settings, User, Users } from "lucide-react";
import { useCustomers } from "@/components/customers";
import { ConfirmDialog } from "@/components/ui";
import { cn } from "@/lib";

export function ProfileMenu() {
  const {
    activeAdmin,
    activeAdminRole,
    adminUsers,
    adminRoles,
    setActiveAdminId,
    canDo,
  } = useCustomers();
  const [open, setOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signedOutNotice, setSignedOutNotice] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const roleMap = new Map(adminRoles.map((r) => [r.id, r]));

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
          className="flex h-9 items-center gap-2.5 rounded-lg border border-transparent px-1.5 transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:pr-2.5"
        >
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-xs font-semibold text-brand border border-brand-border"
            aria-hidden="true"
          >
            {activeAdmin.initials}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block whitespace-nowrap text-xs font-semibold leading-tight text-foreground">
              {activeAdmin.name}
            </span>
            <span className="block whitespace-nowrap text-[11px] leading-tight text-muted-foreground">
              {activeAdminRole?.name ?? "No Role"}
            </span>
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
            className="absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]"
          >
            <div className="border-b border-border px-3.5 py-2.5">
              <p className="truncate text-sm font-semibold text-foreground">
                {activeAdmin.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {activeAdmin.email}
              </p>
              <p className="mt-1 text-[11px] font-medium text-brand">
                Role: {activeAdminRole?.name ?? "Unassigned"}
              </p>
            </div>

            <div className="p-1.5">
              {canDo("admin-users", "view") ? (
                <Link
                  href="/admin-users"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-foreground transition-colors hover:bg-surface-muted"
                >
                  <Users
                    className="h-4 w-4 text-subtle-foreground"
                    aria-hidden="true"
                  />
                  <span>Admin Users &amp; Roles</span>
                </Link>
              ) : null}
              <Link
                href="/settings"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-foreground transition-colors hover:bg-surface-muted"
              >
                <User
                  className="h-4 w-4 text-subtle-foreground"
                  aria-hidden="true"
                />
                <span>Profile</span>
              </Link>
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

            <div className="max-h-48 overflow-y-auto border-t border-border p-1.5">
              <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-subtle-foreground">
                Preview Demo User / Role
              </p>
              {adminUsers.map((user) => {
                const isCurrent = user.id === activeAdmin.id;
                const rName = roleMap.get(user.roleId)?.name ?? "No Role";
                return (
                  <button
                    key={user.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setActiveAdminId(user.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-surface-muted",
                      isCurrent && "bg-brand-subtle text-brand",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {user.name}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {rName}
                        {user.status !== "active" ? ` · ${user.status.replace("_", " ")}` : ""}
                      </span>
                    </span>
                    {isCurrent ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })}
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
        title="Sign out placeholder"
        description="Authentication is not enabled yet. Once Supabase Auth is connected in a future stage, this action will end your BinRo Admin session."
        confirmLabel="Understood"
        cancelLabel="Close"
        onConfirm={() => setSignedOutNotice(true)}
        onClose={() => setSignOutOpen(false)}
      />

      <ConfirmDialog
        open={signedOutNotice}
        title="No active session"
        description="You are currently previewing the frontend demo RBAC interface without real authentication."
        confirmLabel="Done"
        cancelLabel="Close"
        onConfirm={() => setSignedOutNotice(false)}
        onClose={() => setSignedOutNotice(false)}
      />
    </>
  );
}
