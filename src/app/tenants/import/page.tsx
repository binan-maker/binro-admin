import type { Metadata } from "next";
import { BulkImportWizard } from "@/components/tenants";

export const metadata: Metadata = {
  title: "Bulk Tenant Import",
  description: "Guided Excel and CSV tenant onboarding with validation and reporting.",
};

export default function TenantBulkImportPage() {
  return <BulkImportWizard />;
}
