import type { Metadata } from "next";
import { Suspense } from "react";
import { RoomsBedsListView } from "@/components/rooms-beds";
import { LoadingSpinner, PageContainer } from "@/components/ui";

export const metadata: Metadata = {
  title: "Rooms & Beds",
  description: "Manage floors, rooms, capacities, and bed availability across PG properties.",
};

export default function RoomsBedsPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner label="Loading rooms and beds..." />
        </PageContainer>
      }
    >
      <RoomsBedsListView />
    </Suspense>
  );
}
