"use client";

import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { getNavItemByPath, getSectionTitle } from "@/constants";
import { Breadcrumbs } from "@/components/ui";
import { NotificationsMenu } from "./NotificationsMenu";
import { ProfileMenu } from "./ProfileMenu";
import type { BreadcrumbItem } from "@/types";

interface TopBarProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
}

export function TopBar({ onOpenMobileMenu, onOpenSearch }: TopBarProps) {
  const pathname = usePathname();
  const activeItem = getNavItemByPath(pathname);

  const SEGMENT_LABELS: Record<string, string> = {
    new: "New",
    import: "Bulk Import",
    workspace: "Workspace",
  };

  let breadcrumbs: BreadcrumbItem[];
  if (pathname === "/" || !activeItem) {
    breadcrumbs = [{ label: "Overview" }];
  } else {
    const rest = pathname
      .slice(activeItem.href.length)
      .split("/")
      .filter(Boolean);

    if (rest.length === 0) {
      breadcrumbs = [
        { label: getSectionTitle(activeItem.section) },
        { label: activeItem.label },
      ];
    } else {
      breadcrumbs = [
        { label: getSectionTitle(activeItem.section) },
        { label: activeItem.label, href: activeItem.href },
        ...rest.map((segment, index) => {
          const decoded = decodeURIComponent(segment);
          const label = SEGMENT_LABELS[decoded] ?? decoded;
          const isLast = index === rest.length - 1;
          return {
            label,
            href: isLast
              ? undefined
              : `${activeItem.href}/${rest.slice(0, index + 1).join("/")}`,
          };
        }),
      ];
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-[var(--topbar-height)] w-full shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      {/* Left zone: Mobile drawer toggle + Breadcrumb / Page context */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted lg:hidden"
        >
          <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>

        <Breadcrumbs items={breadcrumbs} />
      </div>

      {/* Right zone: Search entry point, Notifications, Profile menu */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Open quick navigation search"
          className="flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 text-sm text-muted-foreground transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-52 sm:justify-between md:w-60"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden truncate sm:inline">Search...</span>
          </span>
          <kbd className="hidden rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-subtle-foreground sm:inline">
            ⌘K
          </kbd>
        </button>

        <NotificationsMenu />

        <div className="mx-0.5 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />

        <ProfileMenu />
      </div>
    </header>
  );
}
