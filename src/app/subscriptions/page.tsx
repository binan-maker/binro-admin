import { Suspense } from "react";
import type { Metadata } from "next";
import { SubscriptionsListView } from "@/components/subscriptions";
import { PageContainer, Skeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Subscriptions",
};

function SubscriptionsFallback() {
  return (
    <PageContainer className="space-y-6">
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-80 rounded-xl" />
    </PageContainer>
  );
}

export default function SubscriptionsPage() {
  return (
    <Suspense fallback={<SubscriptionsFallback />}>
      <SubscriptionsListView />
    </Suspense>
  );
}
