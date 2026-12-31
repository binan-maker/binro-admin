import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { PageContainer, StatusTag, SurfaceCard } from "@/components/ui";

export default function NotFound() {
  return (
    <PageContainer className="flex min-h-[65vh] items-center justify-center bg-background">
      <SurfaceCard className="w-full max-w-md space-y-5 bg-surface p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-brand-border bg-brand-subtle text-brand">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-center">
            <StatusTag variant="neutral">404 · Page Not Found</StatusTag>
          </div>
          <h1 className="pt-1 text-xl font-semibold tracking-tight text-foreground">
            This route does not exist
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The page you tried to visit may have moved, been removed, or the
            URL might be incorrect.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Overview</span>
          </Link>
          <Link
            href="/customers"
            className="inline-flex h-9 items-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            Customers
          </Link>
        </div>
      </SurfaceCard>
    </PageContainer>
  );
}
