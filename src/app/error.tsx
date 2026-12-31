"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, PageContainer, StatusTag, SurfaceCard } from "@/components/ui";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AppError({ reset }: ErrorBoundaryProps) {
  return (
    <PageContainer className="flex min-h-[65vh] items-center justify-center bg-background">
      <SurfaceCard className="w-full max-w-md space-y-5 bg-surface p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-error-border bg-error-subtle text-error">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-center">
            <StatusTag variant="error">Unexpected Error</StatusTag>
          </div>
          <h1 className="pt-1 text-xl font-semibold tracking-tight text-foreground">
            Something went wrong
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            This view encountered an unexpected error. Try reloading the section
            or return to the Overview dashboard.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button variant="primary" size="sm" onClick={() => reset()}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Try Again</span>
          </Button>
          <Link
            href="/"
            className="inline-flex h-8 items-center rounded-lg border border-border bg-surface px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            Back to Overview
          </Link>
        </div>
      </SurfaceCard>
    </PageContainer>
  );
}
