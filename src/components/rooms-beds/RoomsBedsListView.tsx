"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BedDouble,
  DoorOpen,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  EmptyState,
  PageContainer,
  SectionHeading,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  BED_CHIP_CLASSES,
  BED_STATUS_LABELS,
  BED_STATUS_OPTIONS,
  ROOM_STATUS_LABELS,
  ROOM_STATUS_OPTIONS,
  ROOM_STATUS_VARIANTS,
  ROOM_TYPE_LABELS,
  cn,
  computeRoomsBedsSummary,
} from "@/lib";
import { useCustomers } from "@/components/customers";
import type { BedStatus, Floor, RoomStatus } from "@/types";
import { BedDetailsDrawer } from "./BedDetailsDrawer";
import { FloorFormModal } from "./FloorFormModal";
import { RoomFormModal } from "./RoomFormModal";
import { RoomsBedsSummaryCards } from "./RoomsBedsSummaryCards";

export function RoomsBedsListView() {
  const searchParams = useSearchParams();
  const initialCustomerParam = searchParams.get("customer") ?? "all";
  const initialPropertyParam = searchParams.get("property") ?? "all";

  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    addFloor,
    updateFloor,
    deleteEmptyFloor,
    addRoom,
  } = useCustomers();

  const resolvedInitialCustomer = useMemo(() => {
    if (initialPropertyParam !== "all") {
      const prop = propertyRecords.find((p) => p.id === initialPropertyParam);
      if (prop) return prop.customerId;
    }
    return initialCustomerParam;
  }, [initialCustomerParam, initialPropertyParam, propertyRecords]);

  const [customerFilter, setCustomerFilter] = useState(resolvedInitialCustomer);
  const [propertyFilter, setPropertyFilter] = useState(initialPropertyParam);
  const [floorFilter, setFloorFilter] = useState("all");
  const [roomStatusFilter, setRoomStatusFilter] = useState<RoomStatus | "all">(
    "all",
  );
  const [bedStatusFilter, setBedStatusFilter] = useState<BedStatus | "all">(
    "all",
  );

  // Modals & Drawers
  const [floorModal, setFloorModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    floor: Floor | null;
    defaultPropertyId?: string;
  }>({ open: false, mode: "create", floor: null });
  const [roomModal, setRoomModal] = useState<{
    open: boolean;
    defaultPropertyId?: string;
    defaultFloorId?: string;
  }>({ open: false });
  const [activeBedId, setActiveBedId] = useState<string | null>(null);
  const [floorToDelete, setFloorToDelete] = useState<Floor | null>(null);

  // Options scoped by parent filters
  const customerFilteredProperties = useMemo(() => {
    return customerFilter === "all"
      ? propertyRecords
      : propertyRecords.filter((p) => p.customerId === customerFilter);
  }, [propertyRecords, customerFilter]);

  const scopedProperties = useMemo(() => {
    return propertyFilter === "all"
      ? customerFilteredProperties
      : customerFilteredProperties.filter((p) => p.id === propertyFilter);
  }, [customerFilteredProperties, propertyFilter]);

  const scopedFloorOptions = useMemo(() => {
    const propIds = new Set(scopedProperties.map((p) => p.id));
    return floors
      .filter((f) => propIds.has(f.propertyId))
      .sort((a, b) => a.floorNumber - b.floorNumber);
  }, [scopedProperties, floors]);

  const summary = useMemo(
    () =>
      computeRoomsBedsSummary(
        scopedProperties.map((p) => p.id),
        floors,
        rooms,
        beds,
      ),
    [scopedProperties, floors, rooms, beds],
  );

  const hasFilters =
    customerFilter !== "all" ||
    propertyFilter !== "all" ||
    floorFilter !== "all" ||
    roomStatusFilter !== "all" ||
    bedStatusFilter !== "all";

  const clearFilters = () => {
    setCustomerFilter("all");
    setPropertyFilter("all");
    setFloorFilter("all");
    setRoomStatusFilter("all");
    setBedStatusFilter("all");
  };

  const handleCustomerChange = (nextCustomerId: string) => {
    setCustomerFilter(nextCustomerId);
    setPropertyFilter("all");
    setFloorFilter("all");
  };

  const handlePropertyChange = (nextPropertyId: string) => {
    setPropertyFilter(nextPropertyId);
    setFloorFilter("all");
  };

  return (
    <PageContainer className="space-y-6">
      <div className="space-y-3">
        <Breadcrumbs
          items={[{ label: "Overview", href: "/" }, { label: "Rooms & Beds" }]}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title="Rooms & Beds"
            description="Manage floors, rooms, capacities, and bed availability across Customer → Property → Floor → Room → Bed."
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setFloorModal({
                  open: true,
                  mode: "create",
                  floor: null,
                  defaultPropertyId:
                    propertyFilter !== "all"
                      ? propertyFilter
                      : scopedProperties[0]?.id,
                })
              }
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Add Floor
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                setRoomModal({
                  open: true,
                  defaultPropertyId:
                    propertyFilter !== "all"
                      ? propertyFilter
                      : scopedProperties[0]?.id,
                  defaultFloorId:
                    floorFilter !== "all" ? floorFilter : undefined,
                })
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Room
            </Button>
          </div>
        </div>
      </div>

      {/* 7 Live Summary Cards */}
      <RoomsBedsSummaryCards summary={summary} />

      {/* Filters & Bed Status Legend */}
      <SurfaceCard className="space-y-4 bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            label="Customer"
            value={customerFilter}
            onChange={(e) => handleCustomerChange(e.target.value)}
            options={[
              { value: "all", label: "All Customers" },
              ...customers.map((c) => ({
                value: c.id,
                label: c.businessName,
              })),
            ]}
          />
          <Select
            label="Property"
            value={propertyFilter}
            onChange={(e) => handlePropertyChange(e.target.value)}
            options={[
              { value: "all", label: "All Properties" },
              ...customerFilteredProperties.map((p) => ({
                value: p.id,
                label: p.name,
              })),
            ]}
          />
          <Select
            label="Floor"
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            options={[
              { value: "all", label: "All Floors" },
              ...scopedFloorOptions.map((f) => ({
                value: f.id,
                label:
                  propertyFilter === "all"
                    ? `${f.name} (${propertyRecords.find((p) => p.id === f.propertyId)?.name ?? f.propertyId})`
                    : f.name,
              })),
            ]}
          />
          <Select
            label="Room Status"
            value={roomStatusFilter}
            onChange={(e) =>
              setRoomStatusFilter(e.target.value as RoomStatus | "all")
            }
            options={[
              { value: "all", label: "All Room Statuses" },
              ...ROOM_STATUS_OPTIONS,
            ]}
          />
          <Select
            label="Bed Occupancy"
            value={bedStatusFilter}
            onChange={(e) =>
              setBedStatusFilter(e.target.value as BedStatus | "all")
            }
            options={[
              { value: "all", label: "All Bed Statuses" },
              ...BED_STATUS_OPTIONS,
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Bed Status:
            </span>
            {(
              [
                "available",
                "occupied",
                "reserved",
                "maintenance",
                "inactive",
              ] as BedStatus[]
            ).map((status) => (
              <span
                key={status}
                className={cn(
                  "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
                  BED_CHIP_CLASSES[status],
                )}
              >
                {BED_STATUS_LABELS[status]}
              </span>
            ))}
            <span className="text-[11px] text-subtle-foreground">
              (Reserved is excluded from Occupied)
            </span>
          </div>

          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:opacity-80"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear filters
            </button>
          ) : null}
        </div>
      </SurfaceCard>

      {/* Property -> Floor -> Room -> Bed Sections */}
      {scopedProperties.length === 0 ? (
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={DoorOpen}
            title="No properties match your filters"
            description="Adjust the customer or property filter to inspect floors, rooms, and beds."
          />
        </SurfaceCard>
      ) : (
        <div className="space-y-6">
          {scopedProperties.map((property) => {
            const owner = customers.find((c) => c.id === property.customerId);
            const propertyFloors = floors
              .filter(
                (f) =>
                  f.propertyId === property.id &&
                  (floorFilter === "all" || f.id === floorFilter),
              )
              .sort((a, b) => a.floorNumber - b.floorNumber);

            if (floorFilter !== "all" && propertyFloors.length === 0) {
              return null;
            }

            return (
              <SurfaceCard
                key={property.id}
                padded={false}
                className="overflow-hidden bg-surface"
              >
                {/* Property Header */}
                <div className="flex flex-col gap-3 border-b border-border bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/properties/${property.id}`}
                        className="text-base font-semibold tracking-tight text-foreground hover:text-brand hover:underline"
                      >
                        {property.name}
                      </Link>
                      <span className="font-mono text-xs text-muted-foreground">
                        {property.id}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Owner:{" "}
                      {owner ? (
                        <Link
                          href={`/customers/${owner.id}`}
                          className="font-medium text-foreground hover:text-brand hover:underline"
                        >
                          {owner.businessName}
                        </Link>
                      ) : (
                        property.customerId
                      )}{" "}
                      · {property.floors} floors · {property.roomCount} rooms ·{" "}
                      {property.occupiedBeds}/{property.totalBeds} beds occupied
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setFloorModal({
                          open: true,
                          mode: "create",
                          floor: null,
                          defaultPropertyId: property.id,
                        })
                      }
                    >
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      Add Floor
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setRoomModal({
                          open: true,
                          defaultPropertyId: property.id,
                          defaultFloorId: propertyFloors[0]?.id,
                        })
                      }
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add Room
                    </Button>
                  </div>
                </div>

                {/* Floor Sections */}
                {propertyFloors.length === 0 ? (
                  <EmptyState
                    icon={Layers}
                    title="No floors configured"
                    description="Add a floor to start creating rooms and beds for this property."
                  />
                ) : (
                  <div className="divide-y divide-border">
                    {propertyFloors.map((floor) => {
                      const floorRooms = rooms
                        .filter((r) => r.floorId === floor.id)
                        .filter(
                          (r) =>
                            roomStatusFilter === "all" ||
                            r.status === roomStatusFilter,
                        )
                        .filter((r) => {
                          if (bedStatusFilter === "all") return true;
                          return beds.some(
                            (b) =>
                              b.roomId === r.id && b.status === bedStatusFilter,
                          );
                        })
                        .sort((a, b) =>
                          a.roomNumber.localeCompare(b.roomNumber),
                        );

                      const totalRoomsOnFloor = rooms.filter(
                        (r) => r.floorId === floor.id,
                      ).length;

                      return (
                        <div key={floor.id} className="space-y-4 px-5 py-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-semibold text-foreground">
                                {floor.name}
                              </h3>
                              <span className="font-mono text-xs text-subtle-foreground">
                                Floor {floor.floorNumber} · {totalRoomsOnFloor}{" "}
                                room(s)
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setRoomModal({
                                    open: true,
                                    defaultPropertyId: property.id,
                                    defaultFloorId: floor.id,
                                  })
                                }
                              >
                                <Plus
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                Add Room
                              </Button>
                              <button
                                type="button"
                                onClick={() =>
                                  setFloorModal({
                                    open: true,
                                    mode: "edit",
                                    floor,
                                  })
                                }
                                aria-label={`Edit ${floor.name}`}
                                className="flex h-7 w-7 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                              >
                                <Pencil
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                              {totalRoomsOnFloor === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => setFloorToDelete(floor)}
                                  aria-label={`Remove empty floor ${floor.name}`}
                                  className="flex h-7 w-7 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-error-subtle hover:text-error"
                                >
                                  <Trash2
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                </button>
                              ) : null}
                            </div>
                          </div>

                          {floorRooms.length === 0 ? (
                            <p className="rounded-lg border border-dashed border-border px-4 py-3 text-xs text-muted-foreground">
                              {totalRoomsOnFloor === 0
                                ? "No rooms added on this floor yet."
                                : "No rooms match the active room or bed status filters."}
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                              {floorRooms.map((room) => {
                                const roomBeds = beds
                                  .filter((b) => b.roomId === room.id)
                                  .sort((a, b) =>
                                    a.label.localeCompare(b.label),
                                  );
                                const occupiedCount = roomBeds.filter(
                                  (b) => b.status === "occupied",
                                ).length;
                                const availableCount = roomBeds.filter(
                                  (b) => b.status === "available",
                                ).length;

                                return (
                                  <div
                                    key={room.id}
                                    className="flex flex-col justify-between rounded-xl border border-border bg-surface p-4"
                                  >
                                    <div className="space-y-3">
                                      <div className="flex items-start justify-between gap-2">
                                        <div>
                                          <Link
                                            href={`/rooms-beds/${room.id}`}
                                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-brand hover:underline"
                                          >
                                            Room {room.roomNumber}
                                          </Link>
                                          <p className="text-xs text-muted-foreground">
                                            {ROOM_TYPE_LABELS[room.roomType]} ·
                                            Cap {room.maxCapacity}
                                          </p>
                                        </div>
                                        <StatusTag
                                          variant={
                                            ROOM_STATUS_VARIANTS[room.status]
                                          }
                                        >
                                          {ROOM_STATUS_LABELS[room.status]}
                                        </StatusTag>
                                      </div>

                                      {/* Clickable Bed Chips */}
                                      <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-[11px] text-subtle-foreground">
                                          <span>
                                            Beds ({roomBeds.length}/
                                            {room.maxCapacity})
                                          </span>
                                          <span className="font-mono tabular-nums">
                                            {occupiedCount} occ ·{" "}
                                            {availableCount} avail
                                          </span>
                                        </div>
                                        {roomBeds.length === 0 ? (
                                          <p className="text-xs text-subtle-foreground">
                                            No beds configured yet.
                                          </p>
                                        ) : (
                                          <div className="flex flex-wrap gap-1.5">
                                            {roomBeds.map((bed) => (
                                              <button
                                                key={bed.id}
                                                type="button"
                                                onClick={() =>
                                                  setActiveBedId(bed.id)
                                                }
                                                className={cn(
                                                  "inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors",
                                                  BED_CHIP_CLASSES[bed.status],
                                                )}
                                                title={`${bed.label} · ${BED_STATUS_LABELS[bed.status]}${bed.occupancy.tenantLabel ? ` — ${bed.occupancy.tenantLabel}` : ""}`}
                                              >
                                                <BedDouble
                                                  className="h-3 w-3"
                                                  aria-hidden="true"
                                                />
                                                {bed.label}
                                              </button>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                                      <span className="font-mono text-[11px] text-subtle-foreground">
                                        {room.id}
                                      </span>
                                      <Link
                                        href={`/rooms-beds/${room.id}`}
                                        className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:opacity-80"
                                      >
                                        Manage Room
                                        <ArrowRight
                                          className="h-3.5 w-3.5"
                                          aria-hidden="true"
                                        />
                                      </Link>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </SurfaceCard>
            );
          })}
        </div>
      )}

      {/* Modals & Drawers */}
      <FloorFormModal
        open={floorModal.open}
        mode={floorModal.mode}
        customers={customers}
        properties={propertyRecords}
        defaultCustomerId={
          customerFilter !== "all" ? customerFilter : undefined
        }
        defaultPropertyId={floorModal.defaultPropertyId}
        initialFloor={floorModal.floor}
        onClose={() =>
          setFloorModal({ open: false, mode: "create", floor: null })
        }
        onSubmit={(input) =>
          floorModal.mode === "edit" && floorModal.floor
            ? updateFloor(floorModal.floor.id, input)
            : addFloor(input)
        }
      />

      <RoomFormModal
        open={roomModal.open}
        mode="create"
        customers={customers}
        properties={propertyRecords}
        floors={floors}
        defaultCustomerId={
          customerFilter !== "all" ? customerFilter : undefined
        }
        defaultPropertyId={roomModal.defaultPropertyId}
        defaultFloorId={roomModal.defaultFloorId}
        onClose={() => setRoomModal({ open: false })}
        onSubmit={addRoom}
      />

      <BedDetailsDrawer
        bedId={activeBedId}
        onClose={() => setActiveBedId(null)}
      />

      <ConfirmDialog
        open={Boolean(floorToDelete)}
        title={`Remove empty floor "${floorToDelete?.name ?? ""}"?`}
        description="This floor has no rooms assigned. Removing it will update the property's floor count immediately."
        confirmLabel="Remove Floor"
        confirmVariant="danger"
        onConfirm={() => {
          if (floorToDelete) {
            deleteEmptyFloor(floorToDelete.id);
          }
        }}
        onClose={() => setFloorToDelete(null)}
      />
    </PageContainer>
  );
}
