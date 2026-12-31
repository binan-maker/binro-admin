import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentDetailView } from "@/components/payments";
import { PageContainer, Skeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Payment Details",
};

function PaymentDetailFallback() {
  return (
    <PageContainer className="space-y-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-32 rounded-xl" />
      <Skeleton className="h-80 rounded-xl" />
    </PageContainer>
  );
}

export default function PaymentDetailPage() {
  return (
    <Suspense fallback={<PaymentDetailFallback />}>
      <PaymentDetailView />
    </Suspense>
  );
}
