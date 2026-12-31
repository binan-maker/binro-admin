import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportsAnalyticsView } from "@/components/reports";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Reports & Analytics",
};

export default function AnalyticsPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[320px] items-center justify-center bg-background">
          <LoadingSpinner label="Loading reports..." />
        </PageContainer>
      }
    >
      <ReportsAnalyticsView />
    </Suspense>
  );
}
