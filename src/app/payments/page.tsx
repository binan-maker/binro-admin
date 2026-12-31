import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentsListView } from "@/components/payments";
import { PageContainer, Skeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Payments & Revenue",
};

function PaymentsFallback() {
  return (
    <PageContainer className="space-y-6">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-xl" />
    </PageContainer>
  );
}

export default function PaymentsPage() {
  return (
    <Suspense fallback={<PaymentsFallback />}>
      <PaymentsListView />
    </Suspense>
  );
}
