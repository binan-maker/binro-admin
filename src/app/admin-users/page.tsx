import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminUsersPageView } from "@/components/admin";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Admin Users & Roles",
};

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[320px] items-center justify-center bg-background">
          <LoadingSpinner label="Loading admin users..." />
        </PageContainer>
      }
    >
      <AdminUsersPageView />
    </Suspense>
  );
}
