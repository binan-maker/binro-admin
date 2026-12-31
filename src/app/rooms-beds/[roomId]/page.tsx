import type { Metadata } from "next";
import { Suspense } from "react";
import { RoomDetailView } from "@/components/rooms-beds";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Room Details",
  description: "View room configuration, bed generation tools, and bed occupancy.",
};

export default function RoomDetailPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading room details..." />
        </PageContainer>
      }
    >
      <RoomDetailView />
    </Suspense>
  );
}
