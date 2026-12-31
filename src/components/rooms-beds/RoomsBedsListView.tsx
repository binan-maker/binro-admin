"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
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
  SearchInput,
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
} from "@/lib";
import { AccessDeniedView } from "@/components/shared";
import { useCustomers } from "@/components/customers";
import type { BedStatus, Floor, RoomStatus, RoomsBedsSummary } from "@/types";
import { BedDetailsDrawer } from "./BedDetailsDrawer";
import { FloorFormModal } from "./FloorFormModal";
import { RoomFormModal } from "./RoomFormModal";
import { RoomsBedsSummaryCards } from "./RoomsBedsSummaryCards";

const PAGE_SIZE = 4;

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
    canDo,
  } = useCustomers();

  const canView = canDo("rooms-beds", "view");
  const canCreate = canDo("rooms-beds", "create");
  const canEdit = canDo("rooms-beds", "edit");

  const resolvedInitialCustomer = useMemo(() => {
    if (initialPropertyParam !== "all") {
      const prop = propertyRecords.find((p) => p.id === initialPropertyParam);
      if (prop) return prop.customerId;
    }
    return initialCustomerParam;
  }, [initialCustomerParam, initialPropertyParam, propertyRecords]);

  const [searchQuery, setSearchQuery] = useState("");
  const [customerFilter, setCustomerFilter] = useState(resolvedInitialCustomer);
  const [propertyFilter, setPropertyFilter] = useState(initialPropertyParam);
  const [floorFilter, setFloorFilter] = useState("all");
  const [roomStatusFilter, setRoomStatusFilter] = useState<RoomStatus | "all">(
    "all",
  );
  const [bedStatusFilter, setBedStatusFilter] = useState<BedStatus | "all">(
    "all",
  );
  const [currentPage, setCurrentPage] = useState(1);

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

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Fully filtered hierarchy (properties -> floors -> rooms -> beds) driven by all 5 filters + search
  const filteredStructure = useMemo(() => {
    const hasRoomOrBedConstraint =
      roomStatusFilter !== "all" || bedStatusFilter !== "all";

    return scopedProperties
      .map((property) => {
        const propertyNameMatches =
          !normalizedQuery ||
          property.name.toLowerCase().includes(normalizedQuery) ||
          property.id.toLowerCase().includes(normalizedQuery);

        const matchingFloors = floors
          .filter(
            (f) =>
              f.propertyId === property.id &&
              (floorFilter === "all" || f.id === floorFilter),
          )
          .sort((a, b) => a.floorNumber - b.floorNumber)
          .map((floor) => {
            const floorNameMatches =
              !normalizedQuery ||
              floor.name.toLowerCase().includes(normalizedQuery);

            const allFloorRooms = rooms.filter((r) => r.floorId === floor.id);
            const matchingRooms = allFloorRooms
              .filter(
                (r) =>
                  roomStatusFilter === "all" || r.status === roomStatusFilter,
              )
              .map((room) => {
                const roomBeds = beds
                  .filter((b) => b.roomId === room.id)
                  .sort((a, b) =>
                    a.label.localeCompare(b.label, undefined, {
                      numeric: true,
                      sensitivity: "base",
                    }),
                  );

                const roomMatchesQuery =
                  !normalizedQuery ||
                  propertyNameMatches ||
                  floorNameMatches ||
                  room.roomNumber.toLowerCase().includes(normalizedQuery) ||
                  room.id.toLowerCase().includes(normalizedQuery) ||
                  roomBeds.some((b) =>
                    b.label.toLowerCase().includes(normalizedQuery),
                  );

                if (!roomMatchesQuery) return null;

                const statusFilteredBeds =
                  bedStatusFilter === "all"
                    ? roomBeds
                    : roomBeds.filter((b) => b.status === bedStatusFilter);

                if (bedStatusFilter !== "all" && statusFilteredBeds.length === 0) {
                  return null;
                }

                return {
                  room,
                  allRoomBeds: roomBeds,
                  matchedBeds: statusFilteredBeds,
                };
              })
              .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
              .sort((a, b) =>
                a.room.roomNumber.localeCompare(b.room.roomNumber, undefined, {
                  numeric: true,
                  sensitivity: "base",
                }),
              );

            const keepFloor =
              matchingRooms.length > 0 ||
              (!hasRoomOrBedConstraint &&
                allFloorRooms.length === 0 &&
                (propertyNameMatches || floorNameMatches));

            if (!keepFloor) return null;

            return {
              floor,
              totalRoomsOnFloor: allFloorRooms.length,
              rooms: matchingRooms,
            };
          })
          .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

        const keepProperty =
          matchingFloors.length > 0 ||
          (!hasRoomOrBedConstraint &&
            floorFilter === "all" &&
            propertyNameMatches);

        if (!keepProperty) return null;

        return {
          property,
          floors: matchingFloors,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [
    scopedProperties,
    floors,
    rooms,
    beds,
    floorFilter,
    roomStatusFilter,
    bedStatusFilter,
    normalizedQuery,
  ]);

  // Summary cards respond dynamically to ALL filters and search
  const summary = useMemo<RoomsBedsSummary>(() => {
    let totalFloors = 0;
    let totalRooms = 0;
    let totalBeds = 0;
    let occupiedBeds = 0;
    let availableBeds = 0;
    let maintenanceBeds = 0;

    for (const propEntry of filteredStructure) {
      totalFloors += propEntry.floors.length;
      for (const floorEntry of propEntry.floors) {
        totalRooms += floorEntry.rooms.length;
        for (const roomEntry of floorEntry.rooms) {
          for (const bed of roomEntry.matchedBeds) {
            totalBeds += 1;
            if (bed.status === "occupied") occupiedBeds += 1;
            else if (bed.status === "available") availableBeds += 1;
            else if (bed.status === "maintenance") maintenanceBeds += 1;
          }
        }
      }
    }

    return {
      totalProperties: filteredStructure.length,
      totalFloors,
      totalRooms,
      totalBeds,
      occupiedBeds,
      availableBeds,
      maintenanceBeds,
    };
  }, [filteredStructure]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStructure.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProperties = filteredStructure.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasFilters =
    normalizedQuery.length > 0 ||
    customerFilter !== "all" ||
    propertyFilter !== "all" ||
    floorFilter !== "all" ||
    roomStatusFilter !== "all" ||
    bedStatusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setCustomerFilter("all");
    setPropertyFilter("all");
    setFloorFilter("all");
    setRoomStatusFilter("all");
    setBedStatusFilter("all");
    setCurrentPage(1);
  };

  const handleCustomerChange = (nextCustomerId: string) => {
    setCustomerFilter(nextCustomerId);
    setPropertyFilter("all");
    setFloorFilter("all");
    setCurrentPage(1);
  };

  const handlePropertyChange = (nextPropertyId: string) => {
    setPropertyFilter(nextPropertyId);
    setFloorFilter("all");
    setCurrentPage(1);
  };

  if (!canView) {
    return <AccessDeniedView moduleKey="rooms-beds" />;
  }

  return (
    <PageContainer className="space-y-6">
      <div className="space-y-3">
        <Breadcrumbs
          items={[{ label: "Overview", href: "/" }, { label: "Rooms & Beds" }]}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title="Rooms & Beds"
          />
          {canCreate ? (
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
          ) : null}
        </div>
      </div>

      {/* 7 Live Summary Cards */}
      <RoomsBedsSummaryCards summary={summary} />

      {/* Filters & Bed Status Legend */}
      <SurfaceCard className="space-y-4 bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <SearchInput
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              onClear={() => {
                setSearchQuery("");
                setCurrentPage(1);
              }}
              placeholder="Search property, floor, room, or bed label..."
              aria-label="Search rooms and beds"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-8 lg:grid-cols-5">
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
              onChange={(e) => {
                setFloorFilter(e.target.value);
                setCurrentPage(1);
              }}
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
              onChange={(e) => {
                setRoomStatusFilter(e.target.value as RoomStatus | "all");
                setCurrentPage(1);
              }}
              options={[
                { value: "all", label: "All Room Statuses" },
                ...ROOM_STATUS_OPTIONS,
              ]}
            />
            <Select
              label="Bed Occupancy"
              value={bedStatusFilter}
              onChange={(e) => {
                setBedStatusFilter(e.target.value as BedStatus | "all");
                setCurrentPage(1);
              }}
              options={[
                { value: "all", label: "All Bed Statuses" },
                ...BED_STATUS_OPTIONS,
              ]}
            />
          </div>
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
      {paginatedProperties.length === 0 ? (
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={DoorOpen}
            title="No rooms or beds match your filters"
            description="Adjust your search query or filters to inspect floors, rooms, and beds."
            action={
              hasFilters ? (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </SurfaceCard>
      ) : (
        <div className="space-y-6">
          {paginatedProperties.map(({ property, floors: propertyFloors }) => {
            const owner = customers.find((c) => c.id === property.customerId);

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
                  {canCreate ? (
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
                            defaultFloorId: propertyFloors[0]?.floor.id,
                          })
                        }
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add Room
                      </Button>
                    </div>
                  ) : null}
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
                    {propertyFloors.map(
                      ({ floor, totalRoomsOnFloor, rooms: floorRooms }) => (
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
                              {canCreate ? (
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
                              ) : null}
                              {canEdit ? (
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
                              ) : null}
                              {canEdit && totalRoomsOnFloor === 0 ? (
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
                                : "No rooms match the active filters."}
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                              {floorRooms.map(({ room, allRoomBeds }) => {
                                const occupiedCount = allRoomBeds.filter(
                                  (b) => b.status === "occupied",
                                ).length;
                                const availableCount = allRoomBeds.filter(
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
                                            Beds ({allRoomBeds.length}/
                                            {room.maxCapacity})
                                          </span>
                                          <span className="font-mono tabular-nums">
                                            {occupiedCount} occ ·{" "}
                                            {availableCount} avail
                                          </span>
                                        </div>
                                        {allRoomBeds.length === 0 ? (
                                          <p className="text-xs text-subtle-foreground">
                                            No beds configured yet.
                                          </p>
                                        ) : (
                                          <div className="flex flex-wrap gap-1.5">
                                            {allRoomBeds.map((bed) => (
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
                      ),
                    )}
                  </div>
                )}
              </SurfaceCard>
            );
          })}

          {/* Pagination Footer */}
          <SurfaceCard className="flex flex-col items-center justify-between gap-3 bg-surface px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:px-5">
            <span>
              Showing{" "}
              <strong className="font-semibold text-foreground tabular-nums">
                {paginatedProperties.length}
              </strong>{" "}
              of{" "}
              <strong className="font-semibold text-foreground tabular-nums">
                {filteredStructure.length}
              </strong>{" "}
              properties · Page{" "}
              <strong className="font-semibold text-foreground tabular-nums">
                {safePage}
              </strong>{" "}
              of{" "}
              <strong className="font-semibold text-foreground tabular-nums">
                {totalPages}
              </strong>
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* Modals & Drawers */}
      {(floorModal.mode === "create" && canCreate) ||
      (floorModal.mode === "edit" && canEdit) ? (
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
      ) : null}

      {canCreate ? (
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
      ) : null}

      <BedDetailsDrawer
        bedId={activeBedId}
        onClose={() => setActiveBedId(null)}
      />

      {canEdit ? (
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
      ) : null}
    </PageContainer>
  );
}
