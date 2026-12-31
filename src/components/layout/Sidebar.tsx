"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { NAV_SECTIONS } from "@/constants";
import { useCustomers } from "@/components/customers";
import { BrandMark, NavIcon } from "@/components/shared";
import { Tooltip } from "@/components/ui";
import { cn } from "@/lib";
import type { PermissionModuleKey } from "@/types";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({
  collapsed,
  onNavigate,
  onToggleCollapse,
  showCollapseControl,
  onCloseMobile,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  showCollapseControl?: boolean;
  onCloseMobile?: () => void;
}) {
  const pathname = usePathname();
  const { canDo, settings } = useCustomers();

  const visibleSections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) =>
      canDo(item.id as PermissionModuleKey, "view"),
    ),
  })).filter((section) => section.items.length > 0);

  return (
    <div className="flex h-full flex-col bg-surface">
      {/* Brand header */}
      <div
        className={cn(
          "flex h-[var(--topbar-height)] shrink-0 items-center border-b border-border px-4",
          collapsed ? "justify-center px-2" : "justify-between",
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          aria-label={`${settings.general.applicationName} Overview`}
          className="flex min-w-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <BrandMark
            collapsed={collapsed}
            appName={settings.general.applicationName}
            logoLabel={settings.general.logoPlaceholderLabel}
          />
        </Link>

        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Scrollable navigation */}
      <nav
        aria-label="Primary navigation"
        className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4"
      >
        <div className="space-y-6">
          {visibleSections.map((section) => (
            <div key={section.id} className="space-y-1">
              {!collapsed ? (
                <p className="px-2.5 pb-1 text-[11px] font-medium text-subtle-foreground">
                  {section.title}
                </p>
              ) : (
                <div
                  className="mx-auto mb-2 h-px w-6 bg-border"
                  aria-hidden="true"
                />
              )}

              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  const linkNode = (
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group flex h-9 items-center rounded-lg text-[13.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                        collapsed
                          ? "w-10 justify-center px-0"
                          : "gap-2.5 px-2.5",
                        isActive
                          ? "bg-brand-subtle text-brand"
                          : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                      )}
                    >
                      <NavIcon
                        name={item.id}
                        strokeWidth={isActive ? 2 : 1.75}
                        className={cn(
                          "h-[18px] w-[18px] shrink-0 transition-colors",
                          isActive
                            ? "text-brand"
                            : "text-subtle-foreground group-hover:text-foreground",
                        )}
                      />
                      {!collapsed ? (
                        <span className="truncate whitespace-nowrap">
                          {item.label}
                        </span>
                      ) : null}
                    </Link>
                  );

                  return (
                    <li
                      key={item.id}
                      className={cn(collapsed && "flex justify-center")}
                    >
                      <Tooltip
                        label={item.label}
                        side="right"
                        disabled={!collapsed}
                      >
                        {linkNode}
                      </Tooltip>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {/* Collapse toggle footer (desktop only) */}
      {showCollapseControl && onToggleCollapse ? (
        <div className="shrink-0 border-t border-border p-3">
          <Tooltip
            label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            side="right"
            disabled={!collapsed}
            className="w-full justify-center"
          >
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className={cn(
                "flex h-9 w-full items-center rounded-lg text-xs font-medium text-muted-foreground transition-colors duration-150 hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                collapsed ? "w-10 justify-center px-0" : "gap-2.5 px-2.5",
              )}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <>
                  <PanelLeftClose
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate whitespace-nowrap">
                    Collapse sidebar
                  </span>
                </>
              )}
            </button>
          </Tooltip>
        </div>
      ) : null}
    </div>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside
        aria-label="Sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-border bg-surface transition-[width] duration-200 ease-out lg:block",
          collapsed
            ? "w-[var(--sidebar-collapsed-width)]"
            : "w-[var(--sidebar-width)]",
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          showCollapseControl
        />
      </aside>

      {/* Mobile & tablet slide-over drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation drawer"
        >
          <div
            className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-[min(280px,85vw)] border-r border-border bg-surface shadow-[var(--shadow-popover)]">
            <SidebarContent
              collapsed={false}
              onNavigate={onCloseMobile}
              onCloseMobile={onCloseMobile}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
