import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  Breadcrumbs,
  EmptyState,
  PageContainer,
  SectionHeading,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import { NAV_ICON_MAP } from "./NavIcon";
import type { NavIconKey } from "@/types";

interface ModulePlaceholderPageProps {
  id: NavIconKey;
  sectionTitle: string;
  title: string;
  description: string;
  plannedCapabilities: readonly string[];
}

export function ModulePlaceholderPage({
  id,
  sectionTitle,
  title,
  description,
  plannedCapabilities,
}: ModulePlaceholderPageProps) {
  const Icon = NAV_ICON_MAP[id];

  return (
    <PageContainer className="space-y-6">
      <div className="space-y-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: sectionTitle },
            { label: title },
          ]}
        />
        <SectionHeading
          as="h1"
          title={title}
          description={description}
          action={<StatusTag variant="brand">Module placeholder</StatusTag>}
        />
      </div>

      <SurfaceCard className="p-0">
        <EmptyState
          icon={Icon}
          title={`${title} is not connected yet`}
          description="This route is prepared inside the BinRo Admin application shell. Live data operations and workflows will be built in subsequent stages after the shared Supabase schema is finalized."
          action={
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Overview
            </Link>
          }
        />

        <div className="border-t border-border bg-surface px-6 py-5">
          <p className="text-xs font-medium text-muted-foreground">
            Planned scope for this module
          </p>
          <ul className="mt-3 grid gap-2 text-sm text-foreground sm:grid-cols-2 lg:grid-cols-3">
            {plannedCapabilities.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand/60"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </SurfaceCard>
    </PageContainer>
  );
}
