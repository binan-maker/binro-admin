"use client";

import { ConfirmDialog } from "@/components/ui";
import type { Property, PropertyStatus } from "@/types";

export interface PendingPropertyStatusChange {
  property: Property;
  nextStatus: PropertyStatus;
}

interface PropertyStatusConfirmProps {
  pending: PendingPropertyStatusChange | null;
  onConfirm: (propertyId: string, nextStatus: PropertyStatus) => void;
  onClose: () => void;
}

function getCopy(pending: PendingPropertyStatusChange) {
  const { property, nextStatus } = pending;
  switch (nextStatus) {
    case "active":
      return {
        title: "Activate property?",
        description: `${property.name} (${property.id}) will be marked as Active. All rooms, beds, tenants, and financial history remain intact.`,
        confirmLabel: "Activate",
        confirmVariant: "primary" as const,
      };
    case "inactive":
      return {
        title: "Deactivate property?",
        description: `${property.name} (${property.id}) will be marked as Inactive. Tenants, rooms, beds, finance records, and history are NOT deleted. The owning customer account and subscription remain unaffected.`,
        confirmLabel: "Deactivate",
        confirmVariant: "danger" as const,
      };
    case "under_setup":
      return {
        title: "Set property to Under Setup?",
        description: `${property.name} (${property.id}) will be marked as Under Setup. No existing records, customer status, or subscriptions are modified.`,
        confirmLabel: "Set Under Setup",
        confirmVariant: "primary" as const,
      };
  }
}

export function PropertyStatusConfirm({
  pending,
  onConfirm,
  onClose,
}: PropertyStatusConfirmProps) {
  if (!pending) return null;

  const copy = getCopy(pending);

  return (
    <ConfirmDialog
      open={Boolean(pending)}
      title={copy.title}
      description={copy.description}
      confirmLabel={copy.confirmLabel}
      confirmVariant={copy.confirmVariant}
      onConfirm={() => onConfirm(pending.property.id, pending.nextStatus)}
      onClose={onClose}
    />
  );
}
