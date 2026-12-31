"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCustomers } from "@/components/customers";
import { AccessDeniedView } from "@/components/shared";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { CommandSearchModal } from "./CommandSearchModal";
import { cn, getModuleKeyForPath } from "@/lib";

function RoutePermissionGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { canDo } = useCustomers();
  const moduleKey = getModuleKeyForPath(pathname);

  if (moduleKey && !canDo(moduleKey, "view")) {
    return <AccessDeniedView moduleKey={moduleKey} />;
  }
  return <>{children}</>;
}

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (event.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Suspense
        fallback={
          <aside
            className={cn(
              "fixed inset-y-0 left-0 z-30 hidden border-r border-border bg-surface lg:block",
              sidebarCollapsed
                ? "w-[var(--sidebar-collapsed-width)]"
                : "w-[var(--sidebar-width)]",
            )}
            aria-hidden="true"
          />
        }
      >
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      </Suspense>

      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding-left] duration-200 ease-out",
          sidebarCollapsed
            ? "lg:pl-[var(--sidebar-collapsed-width)]"
            : "lg:pl-[var(--sidebar-width)]",
        )}
      >
        <Suspense
          fallback={
            <header
              className="sticky top-0 z-20 h-[var(--topbar-height)] border-b border-border bg-surface"
              aria-hidden="true"
            />
          }
        >
          <TopBar
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
          />
        </Suspense>

        <main className="min-w-0 flex-1 overflow-x-clip">
          <Suspense fallback={children}>
            <RoutePermissionGate>{children}</RoutePermissionGate>
          </Suspense>
        </main>
      </div>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
}
