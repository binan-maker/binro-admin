import { Suspense } from "react";
import type { Metadata } from "next";
import { SupportTicketsListView } from "@/components/support";
import { PageContainer, Skeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Support Tickets",
};

function SupportFallback() {
  return (
    <PageContainer className="space-y-6">
      <Skeleton className="h-10 w-56" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-xl" />
    </PageContainer>
  );
}

export default function SupportPage() {
  return (
    <Suspense fallback={<SupportFallback />}>
      <SupportTicketsListView />
    </Suspense>
  );
}
