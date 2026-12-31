import type { Metadata } from "next";
import { BulkImportWizard } from "@/components/tenants";

export const metadata: Metadata = {
  title: "Bulk Tenant Import",
  description: "Excel and CSV tenant import with validation and reporting.",
};

export default function TenantBulkImportPage() {
  return <BulkImportWizard />;
}
