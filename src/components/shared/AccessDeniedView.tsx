"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldOff } from "lucide-react";
import type { PermissionModuleKey } from "@/types";
import { useCustomers } from "@/components/customers";
import { PageContainer, SurfaceCard } from "@/components/ui";
import { PERMISSION_MODULES } from "@/lib";

interface AccessDeniedViewProps {
  moduleKey: PermissionModuleKey;
}

export function AccessDeniedView({ moduleKey }: AccessDeniedViewProps) {
  const pathname = usePathname();
  const { canDo, recordAccessDenied } = useCustomers();

  useEffect(() => {
    recordAccessDenied(moduleKey, pathname || `/${moduleKey}`);
  }, [moduleKey, pathname, recordAccessDenied]);

  const moduleMeta = PERMISSION_MODULES.find((m) => m.key === moduleKey);
  const permittedModules = PERMISSION_MODULES.filter((m) =>
    canDo(m.key, "view"),
  ).slice(0, 4);

  return (
    <PageContainer className="flex min-h-[60vh] items-center justify-center bg-background">
      <SurfaceCard className="w-full max-w-md space-y-5 bg-surface p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-error-border bg-error-subtle text-error">
          <ShieldOff className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Access restricted
          </h1>
          <p className="text-sm text-muted-foreground">
            You do not have permission to view {moduleMeta?.label ?? "this page"}.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-xs font-medium text-white transition-colors hover:bg-brand-hover"
          >
            Back to Overview
          </Link>
          {permittedModules
            .filter((mod) => mod.key !== "overview")
            .slice(0, 2)
            .map((mod) => (
              <Link
                key={mod.key}
                href={mod.routePrefix}
                className="inline-flex h-9 items-center rounded-lg border border-border bg-surface px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                {mod.label}
              </Link>
            ))}
        </div>
      </SurfaceCard>
    </PageContainer>
  );
}
