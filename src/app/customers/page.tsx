import { Suspense } from "react";
import type { Metadata } from "next";
import { CustomerListView } from "@/components/customers";

export const metadata: Metadata = {
  title: "Customers",
  description: "Manage PG owner accounts and their associated properties.",
};

export default function CustomersPage() {
  return (
    <Suspense fallback={null}>
      <CustomerListView />
    </Suspense>
  );
}
