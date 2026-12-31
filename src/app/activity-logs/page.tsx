import { Suspense } from "react";
import type { Metadata } from "next";
import { ActivityLogsPageView } from "@/components/activity";

export const metadata: Metadata = {
  title: "Activity Logs & Audit History",
};

export default function ActivityLogsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh] bg-background p-8 text-sm text-muted-foreground">
          Loading activity logs...
        </div>
      }
    >
      <ActivityLogsPageView />
    </Suspense>
  );
}
