import { Suspense } from "react";
import type { Metadata } from "next";
import { TicketDetailView } from "@/components/support";
import { PageContainer, Skeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Ticket Details",
};

function TicketDetailFallback() {
  return (
    <PageContainer className="space-y-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-28 rounded-xl" />
      <Skeleton className="h-96 rounded-xl" />
    </PageContainer>
  );
}

export default function TicketDetailPage() {
  return (
    <Suspense fallback={<TicketDetailFallback />}>
      <TicketDetailView />
    </Suspense>
  );
}
