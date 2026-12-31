"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldOff } from "lucide-react";
import type { PermissionModuleKey } from "@/types";
import { useCustomers } from "@/components/customers";
import { Button, PageContainer, StatusTag, SurfaceCard } from "@/components/ui";
import { ADMIN_STATUS_LABELS, PERMISSION_MODULES } from "@/lib";

interface AccessDeniedViewProps {
  moduleKey: PermissionModuleKey;
}

export function AccessDeniedView({ moduleKey }: AccessDeniedViewProps) {
  const pathname = usePathname();
  const {
    activeAdmin,
    activeAdminRole,
    canDo,
    adminUsers,
    setActiveAdminId,
    recordAccessDenied,
  } = useCustomers();

  useEffect(() => {
    recordAccessDenied(moduleKey, pathname || `/${moduleKey}`);
  }, [moduleKey, pathname, recordAccessDenied]);

  const moduleMeta = PERMISSION_MODULES.find((m) => m.key === moduleKey);
  const permittedModules = PERMISSION_MODULES.filter((m) =>
    canDo(m.key, "view"),
  ).slice(0, 4);

  const superAdminDemo = adminUsers.find((u) => u.id === "ADM-1");

  return (
    <PageContainer className="flex min-h-[60vh] items-center justify-center bg-background">
      <SurfaceCard className="w-full max-w-lg space-y-5 bg-surface p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-error-border bg-error-subtle text-error">
          <ShieldOff className="h-6 w-6" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-center gap-2">
            <StatusTag variant="error">Access Denied</StatusTag>
            <StatusTag variant="neutral">Frontend Demo RBAC</StatusTag>
          </div>
          <h1 className="pt-1 text-xl font-semibold tracking-tight text-foreground">
            You don&apos;t have permission to view{" "}
            {moduleMeta?.label ?? "this module"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Current demo user:{" "}
            <strong className="text-foreground">{activeAdmin.name}</strong> (
            {activeAdminRole?.name ?? "No Role"} ·{" "}
            {ADMIN_STATUS_LABELS[activeAdmin.status]}).
          </p>
        </div>

        <p className="rounded-lg border border-border bg-surface-muted/60 px-3.5 py-2.5 text-xs text-muted-foreground">
          Client-side permission checks are a frontend demonstration only.
          Production authorization will be enforced server-side and via Supabase
          RLS.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {permittedModules.map((mod) => (
            <Link
              key={mod.key}
              href={mod.routePrefix}
              className="inline-flex h-9 items-center rounded-lg border border-border bg-surface px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              Go to {mod.label}
            </Link>
          ))}
          {superAdminDemo && activeAdmin.id !== superAdminDemo.id ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setActiveAdminId(superAdminDemo.id)}
            >
              Switch to Super Admin Preview
            </Button>
          ) : null}
        </div>
      </SurfaceCard>
    </PageContainer>
  );
}
