"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  DoorOpen,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  EmptyState,
  PageContainer,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  BED_STATUS_LABELS,
  BED_STATUS_VARIANTS,
  ROOM_STATUS_LABELS,
  ROOM_STATUS_VARIANTS,
  ROOM_TYPE_LABELS,
  formatShortDate,
  getRoomCapacity,
} from "@/lib";
import { AccessDeniedView } from "@/components/shared";
import { useCustomers } from "@/components/customers";
import type { RoomStatus } from "@/types";
import { BedDetailsDrawer } from "./BedDetailsDrawer";
import { BedFormModal } from "./BedFormModal";
import { RoomFormModal } from "./RoomFormModal";

export function RoomDetailView() {
  const params = useParams<{ roomId: string }>();
  const router = useRouter();
  const roomId = decodeURIComponent(params.roomId ?? "");

  const {
    customers,
    propertyRecords,
    floors,
    tenants,
    getRoomById,
    getFloorById,
    getPropertyById,
    getCustomerById,
    getBedsByRoomId,
    updateRoom,
    changeRoomStatus,
    deleteEmptyRoom,
    addBed,
    generateBedsForRoom,
    canDo,
  } = useCustomers();

  const canView = canDo("rooms-beds", "view");
  const canCreate = canDo("rooms-beds", "create");
  const canEdit = canDo("rooms-beds", "edit");
  const canChangeStatus = canDo("rooms-beds", "suspend_activate");

  const [editRoomOpen, setEditRoomOpen] = useState(false);
  const [addBedOpen, setAddBedOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [activeBedId, setActiveBedId] = useState<string | null>(null);

  if (!canView) {
    return <AccessDeniedView moduleKey="rooms-beds" />;
  }

  const room = getRoomById(roomId);

  if (!room) {
    return (
      <PageContainer className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Properties", href: "/properties" },
            { label: "Rooms & Beds", href: "/rooms-beds" },
            { label: "Not Found" },
          ]}
        />
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={DoorOpen}
            title="Room record not found"
            description={`No room record matches ID "${roomId}".`}
            action={
              <Link
                href="/rooms-beds"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Rooms &amp; Beds
              </Link>
            }
          />
        </SurfaceCard>
      </PageContainer>
    );
  }

  const property = getPropertyById(room.propertyId);
  const floor = getFloorById(room.floorId);
  const customer = property ? getCustomerById(property.customerId) : undefined;
  const roomBeds = getBedsByRoomId(room.id);
  const capacity = getRoomCapacity(room, roomBeds);

  const occupiedCount = roomBeds.filter((b) => b.status === "occupied").length;
  const availableCount = roomBeds.filter((b) => b.status === "available").length;
  const reservedCount = roomBeds.filter((b) => b.status === "reserved").length;
  const maintenanceCount = roomBeds.filter(
    (b) => b.status === "maintenance",
  ).length;

  const hasTenantHistory = tenants.some(
    (t) =>
      t.accommodation.roomId === room.id ||
      t.history.some(
        (h) =>
          h.propertyId === room.propertyId &&
          h.roomNumber.toLowerCase() === room.roomNumber.toLowerCase(),
      ),
  );
  const canDeleteRoom = canEdit && roomBeds.length === 0 && !hasTenantHistory;

  const handleRoomStatusChange = (target: RoomStatus) => {
    setActionError(null);
    const res = changeRoomStatus(room.id, target);
    if (!res.ok) {
      setActionError(res.error ?? "Unable to update room status.");
    }
  };

  const handleDeleteRoom = () => {
    setActionError(null);
    const res = deleteEmptyRoom(room.id);
    if (!res.ok) {
      setActionError(res.error ?? "Unable to delete room.");
      return;
    }
    router.push(
      property ? `/rooms-beds?property=${encodeURIComponent(property.id)}` : "/rooms-beds",
    );
  };

  return (
    <PageContainer className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Properties", href: "/properties" },
            ...(property
              ? [{ label: property.name, href: `/properties/${property.id}` }]
              : []),
            {
              label: "Rooms & Beds",
              href: property
                ? `/rooms-beds?property=${encodeURIComponent(property.id)}`
                : "/rooms-beds",
            },
            { label: `Room ${room.roomNumber}` },
          ]}
        />
        <Link
          href={
            property
              ? `/rooms-beds?property=${encodeURIComponent(property.id)}`
              : "/rooms-beds"
          }
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Rooms &amp; Beds
        </Link>
      </div>

      {actionError ? (
        <div
          role="alert"
          className="rounded-lg border border-error-border bg-error-subtle px-4 py-3 text-xs font-medium text-error"
        >
          {actionError}
        </div>
      ) : null}

      {/* Room Profile Card */}
      <SurfaceCard className="bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Room {room.roomNumber}
              </h1>
              <span className="font-mono text-xs text-muted-foreground">
                {room.id}
              </span>
              <StatusTag variant={ROOM_STATUS_VARIANTS[room.status]}>
                {ROOM_STATUS_LABELS[room.status]}
              </StatusTag>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>{ROOM_TYPE_LABELS[room.roomType]}</span>
              <span>·</span>
              <span>{floor?.name ?? "Unknown Floor"}</span>
              <span>·</span>
              {property ? (
                <Link
                  href={`/properties/${property.id}`}
                  className="font-medium text-foreground hover:text-brand hover:underline"
                >
                  {property.name}
                </Link>
              ) : (
                <span>{room.propertyId}</span>
              )}
              {customer ? (
                <>
                  <span>·</span>
                  <Link
                    href={`/customers/${customer.id}`}
                    className="hover:text-brand hover:underline"
                  >
                    {customer.businessName}
                  </Link>
                </>
              ) : null}
            </div>

            {room.description ? (
              <p className="text-sm text-muted-foreground">{room.description}</p>
            ) : null}

            <p className="font-mono text-[11px] text-subtle-foreground">
              Created {formatShortDate(room.createdAt)} · Updated{" "}
              {formatShortDate(room.updatedAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActionError(null);
                  setEditRoomOpen(true);
                }}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Room
              </Button>
            ) : null}
            {canChangeStatus
              ? (["active", "maintenance", "inactive"] as RoomStatus[]).map(
                  (target) =>
                    room.status !== target ? (
                      <Button
                        key={target}
                        variant="outline"
                        size="sm"
                        onClick={() => handleRoomStatusChange(target)}
                      >
                        Mark {ROOM_STATUS_LABELS[target]}
                      </Button>
                    ) : null,
                )
              : null}
            {canEdit ? (
              <Button
                variant="danger"
                size="sm"
                disabled={!canDeleteRoom}
                onClick={() => {
                  setActionError(null);
                  setConfirmDeleteOpen(true);
                }}
                title={
                  canDeleteRoom
                    ? "Delete this empty room"
                    : "Only rooms with zero beds and no occupancy history can be deleted"
                }
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete Room
              </Button>
            ) : null}
          </div>
        </div>
      </SurfaceCard>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Max Capacity", value: capacity.maxBeds },
          { label: "Configured Beds", value: capacity.configuredBeds },
          { label: "Occupied", value: occupiedCount },
          { label: "Available", value: availableCount },
          { label: "Reserved", value: reservedCount },
          { label: "Maintenance", value: maintenanceCount },
        ].map((item) => (
          <SurfaceCard key={item.label} className="bg-surface p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {item.label}
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {item.value}
            </p>
          </SurfaceCard>
        ))}
      </div>

      {/* Beds Management Table */}
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Beds in Room {room.roomNumber}
            </h2>
            <p className="text-xs text-muted-foreground">
              {capacity.remainingSlots > 0
                ? `${capacity.remainingSlots} open bed slot(s) remaining out of ${capacity.maxBeds} max capacity.`
                : `Room is at full configured capacity (${capacity.maxBeds} beds).`}
            </p>
          </div>
          {canCreate ? (
            <div className="flex flex-wrap items-center gap-2">
              {capacity.remainingSlots > 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActionError(null);
                    const res = generateBedsForRoom(room.id);
                    if (!res.ok) setActionError(res.error ?? "Unable to generate beds.");
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Generate {capacity.remainingSlots} Bed(s)
                </Button>
              ) : null}
              <Button
                variant="primary"
                size="sm"
                disabled={capacity.remainingSlots <= 0}
                onClick={() => {
                  setActionError(null);
                  setAddBedOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Bed
              </Button>
            </div>
          ) : null}
        </div>

        {roomBeds.length === 0 ? (
          <EmptyState
            icon={BedDouble}
            title="No beds added to this room yet"
            description="Add beds manually or generate beds automatically up to the room's maximum capacity."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">Bed ID</th>
                  <th className="px-5 py-3">Bed Label</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Occupant</th>
                  <th className="px-5 py-3">Updated</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {roomBeds.map((bed) => (
                  <tr key={bed.id} className="bg-surface hover:bg-surface-muted/60">
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {bed.id}
                    </td>
                    <td className="px-5 py-3 font-medium text-foreground">
                      {bed.label}
                    </td>
                    <td className="px-5 py-3">
                      <StatusTag variant={BED_STATUS_VARIANTS[bed.status]}>
                        {BED_STATUS_LABELS[bed.status]}
                      </StatusTag>
                    </td>
                    <td className="px-5 py-3 text-sm">
                      {bed.status === "occupied" && bed.occupancy.tenantId ? (
                        <Link
                          href={`/tenants/${bed.occupancy.tenantId}`}
                          className="font-medium text-brand hover:underline"
                        >
                          {bed.occupancy.tenantLabel} ({bed.occupancy.tenantId})
                        </Link>
                      ) : bed.occupancy.tenantLabel ? (
                        <span className="text-muted-foreground">
                          {bed.occupancy.tenantLabel}
                        </span>
                      ) : (
                        <span className="text-subtle-foreground">Unassigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {formatShortDate(bed.updatedAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveBedId(bed.id)}
                      >
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>

      {canEdit ? (
        <RoomFormModal
          open={editRoomOpen}
          mode="edit"
          customers={customers}
          properties={propertyRecords}
          floors={floors}
          initialRoom={room}
          onClose={() => setEditRoomOpen(false)}
          onSubmit={(input) => updateRoom(room.id, input)}
        />
      ) : null}

      {canCreate ? (
        <BedFormModal
          open={addBedOpen}
          mode="create"
          roomNumber={room.roomNumber}
          onClose={() => setAddBedOpen(false)}
          onSubmit={(input) => addBed(room.id, input)}
        />
      ) : null}

      {canEdit ? (
        <ConfirmDialog
          open={confirmDeleteOpen}
          title={`Delete empty Room ${room.roomNumber}?`}
          description="This room contains zero beds and has no tenancy history. Deleting it will remove the room and update property counts immediately."
          confirmLabel="Delete Room"
          confirmVariant="danger"
          onConfirm={handleDeleteRoom}
          onClose={() => setConfirmDeleteOpen(false)}
        />
      ) : null}

      <BedDetailsDrawer
        bedId={activeBedId}
        onClose={() => setActiveBedId(null)}
      />
    </PageContainer>
  );
}
