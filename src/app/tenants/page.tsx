import type { Metadata } from "next";
import { Suspense } from "react";
import { TenantListView } from "@/components/tenants";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Tenants",
  description: "Manage PG tenants, bed assignments, tenancy history, and bulk imports.",
};

export default function TenantsPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading tenants..." />
        </PageContainer>
      }
    >
      <TenantListView />
    </Suspense>
  );
}
