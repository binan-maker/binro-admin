import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertyDetailView } from "@/components/properties";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Property Details",
  description: "View PG property configuration, owner details, rooms, and tenants.",
};

export default function PropertyDetailPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading property details..." />
        </PageContainer>
      }
    >
      <PropertyDetailView />
    </Suspense>
  );
}
