"use client";

import { ConfirmDialog } from "@/components/ui";
import type { Customer, CustomerAccountStatus } from "@/types";

export interface PendingStatusChange {
  customer: Customer;
  nextStatus: CustomerAccountStatus;
}

interface CustomerStatusConfirmProps {
  pending: PendingStatusChange | null;
  onConfirm: (customerId: string, nextStatus: CustomerAccountStatus) => void;
  onClose: () => void;
}

function getCopy(pending: PendingStatusChange) {
  const { customer, nextStatus } = pending;
  switch (nextStatus) {
    case "active":
      return {
        title:
          customer.accountStatus === "suspended"
            ? "Reactivate suspended customer?"
            : "Activate customer account?",
        description: `${customer.ownerName} (${customer.id}) will be marked as Active in the demo directory. No subscriptions, properties, or records are modified.`,
        confirmLabel:
          customer.accountStatus === "suspended" ? "Reactivate" : "Activate",
        confirmVariant: "primary" as const,
      };
    case "inactive":
      return {
        title: "Deactivate customer account?",
        description: `${customer.ownerName} (${customer.id}) will be marked as Inactive. Their properties, tenants, payment history, and subscription status remain intact and are NOT deleted or cancelled.`,
        confirmLabel: "Deactivate",
        confirmVariant: "danger" as const,
      };
    case "suspended":
      return {
        title: "Suspend customer account?",
        description: `${customer.ownerName} (${customer.id}) will be marked as Suspended. Their properties, tenants, payment history, and subscription status remain preserved and are NOT deleted or cancelled.`,
        confirmLabel: "Suspend",
        confirmVariant: "danger" as const,
      };
  }
}

export function CustomerStatusConfirm({
  pending,
  onConfirm,
  onClose,
}: CustomerStatusConfirmProps) {
  if (!pending) return null;

  const copy = getCopy(pending);

  return (
    <ConfirmDialog
      open={Boolean(pending)}
      title={copy.title}
      description={copy.description}
      confirmLabel={copy.confirmLabel}
      confirmVariant={copy.confirmVariant}
      onConfirm={() => onConfirm(pending.customer.id, pending.nextStatus)}
      onClose={onClose}
    />
  );
}
