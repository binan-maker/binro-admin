import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerDetailView } from "@/components/customers";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Customer Details",
  description: "View customer profile, linked properties, tenants, and activity.",
};

export default function CustomerDetailPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading customer details..." />
        </PageContainer>
      }
    >
      <CustomerDetailView />
    </Suspense>
  );
}
