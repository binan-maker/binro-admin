import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminUserDetailView } from "@/components/admin";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Admin User Details",
};

export default function AdminUserDetailPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[320px] items-center justify-center bg-background">
          <LoadingSpinner label="Loading admin profile..." />
        </PageContainer>
      }
    >
      <AdminUserDetailView />
    </Suspense>
  );
}
