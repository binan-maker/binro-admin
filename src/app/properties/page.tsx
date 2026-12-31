import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertyListView } from "@/components/properties";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Properties",
  description: "Manage PG properties linked to registered customer accounts.",
};

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading properties..." />
        </PageContainer>
      }
    >
      <PropertyListView />
    </Suspense>
  );
}
