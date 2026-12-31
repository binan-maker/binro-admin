import type { Metadata } from "next";
import { Suspense } from "react";
import { TenantDetailView } from "@/components/tenants";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Tenant Details",
  description: "View tenant profile, assigned room and bed, and tenancy history.",
};

export default function TenantDetailPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading tenant details..." />
        </PageContainer>
      }
    >
      <TenantDetailView />
    </Suspense>
  );
}
