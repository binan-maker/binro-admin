"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BedDouble, Pencil, Trash2, User, X } from "lucide-react";
import { Button, ConfirmDialog, StatusTag } from "@/components/ui";
import {
  BED_STATUS_LABELS,
  BED_STATUS_VARIANTS,
  formatShortDate,
} from "@/lib";
import { useCustomers } from "@/components/customers";
import type { Bed, BedStatus } from "@/types";
import { BedFormModal } from "./BedFormModal";

interface BedDetailsDrawerProps {
  bedId: string | null;
  onClose: () => void;
}

export function BedDetailsDrawer({ bedId, onClose }: BedDetailsDrawerProps) {
  const {
    getBedById,
    getRoomById,
    getFloorById,
    getPropertyById,
    getCustomerById,
    updateBed,
    changeBedStatus,
    deleteUnusedBed,
    canDo,
  } = useCustomers();

  const canEdit = canDo("rooms-beds", "edit");
  const canChangeStatus = canDo("rooms-beds", "suspend_activate");

  const [editOpen, setEditOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!bedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !editOpen && !confirmDeleteOpen) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [bedId, editOpen, confirmDeleteOpen, onClose]);

  if (!bedId) return null;

  const bed: Bed | undefined = getBedById(bedId);
  if (!bed) return null;

  const room = getRoomById(bed.roomId);
  const floor = getFloorById(bed.floorId);
  const property = getPropertyById(bed.propertyId);
  const customer = property ? getCustomerById(property.customerId) : undefined;

  const isOccupied = bed.status === "occupied" || Boolean(bed.occupancy.tenantId);
  const canDelete = canEdit && !isOccupied && !bed.hasHistory;

  const handleStatusChange = (nextStatus: BedStatus) => {
    setActionError(null);
    const res = changeBedStatus(bed.id, nextStatus);
    if (!res.ok) {
      setActionError(res.error ?? "Could not change bed status.");
    }
  };

  const handleDelete = () => {
    setActionError(null);
    const res = deleteUnusedBed(bed.id);
    if (!res.ok) {
      setActionError(res.error ?? "Could not remove bed.");
      return;
    }
    onClose();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 flex justify-end"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bed-drawer-title"
      >
        <div
          className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-[var(--shadow-popover)]">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <BedDouble className="h-4 w-4 text-brand" aria-hidden="true" />
                <h2
                  id="bed-drawer-title"
                  className="text-base font-semibold tracking-tight text-foreground"
                >
                  Bed {bed.label}
                </h2>
                <span className="font-mono text-xs text-muted-foreground">
                  {bed.id}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <StatusTag variant={BED_STATUS_VARIANTS[bed.status]}>
                  {BED_STATUS_LABELS[bed.status]}
                </StatusTag>
                {bed.hasHistory ? (
                  <span className="text-[11px] text-subtle-foreground">
                    Has occupancy history
                  </span>
                ) : null}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            {actionError ? (
              <div
                role="alert"
                className="rounded-lg border border-error-border bg-error-subtle px-3.5 py-2.5 text-xs text-error"
              >
                {actionError}
              </div>
            ) : null}

            {/* Hierarchy Info */}
            <div className="rounded-xl border border-border bg-surface p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Location Hierarchy
              </h3>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs text-muted-foreground">Customer</dt>
                  <dd className="text-right font-medium text-foreground">
                    {customer ? (
                      <Link
                        href={`/customers/${customer.id}`}
                        className="hover:text-brand hover:underline"
                      >
                        {customer.businessName}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs text-muted-foreground">Property</dt>
                  <dd className="text-right font-medium text-foreground">
                    {property ? (
                      <Link
                        href={`/properties/${property.id}`}
                        className="hover:text-brand hover:underline"
                      >
                        {property.name}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs text-muted-foreground">Floor</dt>
                  <dd className="text-right text-foreground">
                    {floor?.name ?? "—"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs text-muted-foreground">Room</dt>
                  <dd className="text-right font-medium text-foreground">
                    {room ? (
                      <Link
                        href={`/rooms-beds/${room.id}`}
                        className="hover:text-brand hover:underline"
                      >
                        Room {room.roomNumber}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Occupancy Card */}
            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-subtle-foreground" aria-hidden="true" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Current Occupancy
                </h3>
              </div>

              {bed.status === "occupied" && bed.occupancy.tenantId ? (
                <div className="mt-3 space-y-2 text-sm">
                  <p className="font-medium text-foreground">
                    {bed.occupancy.tenantLabel}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {bed.occupancy.tenantId}
                    {bed.occupancy.sinceDate
                      ? ` · Occupied since ${formatShortDate(bed.occupancy.sinceDate)}`
                      : ""}
                  </p>
                  <Link
                    href={`/tenants/${bed.occupancy.tenantId}`}
                    className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-brand hover:opacity-80"
                  >
                    View Tenant Profile
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : bed.status === "occupied" ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  {bed.occupancy.tenantLabel ?? "Occupied (no linked tenant record)."}
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  <p className="text-xs text-muted-foreground">
                    {bed.status === "reserved"
                      ? "This bed is reserved and is strictly NOT counted as Occupied."
                      : bed.status === "maintenance"
                        ? "Under maintenance — unavailable for tenant assignment."
                        : bed.status === "inactive"
                          ? "Inactive bed slot — retained for historical integrity."
                          : "Available for tenant assignment."}
                  </p>
                  {bed.status === "available" ? (
                    <Link
                      href={`/tenants?property=${bed.propertyId}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:opacity-80"
                    >
                      Assign tenant in Tenants module
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              )}
            </div>

            {/* Quick Status Controls */}
            {canChangeStatus ? (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Quick Status Actions
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {(["available", "reserved", "maintenance", "inactive"] as BedStatus[]).map(
                    (target) => (
                      <Button
                        key={target}
                        variant={bed.status === target ? "secondary" : "outline"}
                        size="sm"
                        disabled={bed.status === target || isOccupied}
                        onClick={() => handleStatusChange(target)}
                      >
                        Mark {BED_STATUS_LABELS[target]}
                      </Button>
                    ),
                  )}
                </div>
                {isOccupied ? (
                  <p className="text-[11px] text-warning">
                    This bed is currently occupied. Transfer or move out the assigned tenant inside the Tenant Profile before changing its status.
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* Notes */}
            <div className="space-y-1.5 border-t border-border pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Bed Notes
              </h3>
              <p className="text-sm text-muted-foreground">
                {bed.notes || "No notes recorded for this bed."}
              </p>
              <p className="font-mono text-[11px] text-subtle-foreground">
                Last updated {formatShortDate(bed.updatedAt)}
              </p>
            </div>
          </div>

          {/* Footer */}
          {canEdit ? (
            <div className="flex items-center justify-between gap-3 border-t border-border bg-surface px-5 py-3.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Bed
              </Button>

              <Button
                variant="danger"
                size="sm"
                disabled={!canDelete}
                onClick={() => setConfirmDeleteOpen(true)}
                title={
                  canDelete
                    ? "Remove this unused bed"
                    : "Cannot remove an occupied bed, linked tenant bed, or one with history"
                }
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove Unused
              </Button>
            </div>
          ) : null}
        </aside>
      </div>

      {canEdit ? (
        <BedFormModal
          open={editOpen}
          mode="edit"
          roomNumber={room?.roomNumber ?? ""}
          initialBed={bed}
          onClose={() => setEditOpen(false)}
          onSubmit={(input) => updateBed(bed.id, input)}
        />
      ) : null}

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={`Remove bed ${bed.label}?`}
        description="This bed has never been occupied and carries no tenancy history. Removing it frees up a slot in the room."
        confirmLabel="Remove Bed"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onClose={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
}
