"use client";

import { useEffect, useState } from "react";
import { ArrowRightLeft, X } from "lucide-react";
import { Button, Select } from "@/components/ui";
import type { Bed, Floor, Property, Room, Tenant } from "@/types";

interface MoveTenantModalProps {
  tenant: Tenant | null;
  properties: readonly Property[];
  floors: readonly Floor[];
  rooms: readonly Room[];
  beds: readonly Bed[];
  onClose: () => void;
  onMove: (
    tenantId: string,
    targetPropertyId: string,
    targetFloorId: string,
    targetRoomId: string,
    targetBedId: string,
  ) => { ok: boolean; error?: string };
}

function MoveTenantBody({
  tenant,
  properties,
  floors,
  rooms,
  beds,
  onClose,
  onMove,
}: Omit<MoveTenantModalProps, "tenant"> & { tenant: Tenant }) {
  const sameCustomerProps = properties.filter(
    (p) => p.customerId === tenant.accommodation.customerId,
  );
  const candidateProps =
    sameCustomerProps.length > 0 ? sameCustomerProps : properties;

  const [propertyId, setPropertyId] = useState(tenant.accommodation.propertyId);
  const initialFloors = floors
    .filter((f) => f.propertyId === propertyId)
    .sort((a, b) => a.floorNumber - b.floorNumber);
  const [floorId, setFloorId] = useState(
    tenant.accommodation.floorId || initialFloors[0]?.id || "",
  );
  const initialRooms = rooms
    .filter((r) => r.floorId === floorId)
    .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));
  const [roomId, setRoomId] = useState(
    tenant.accommodation.roomId || initialRooms[0]?.id || "",
  );
  const availableBedsForRoom = beds
    .filter((b) => b.roomId === roomId && b.status === "available")
    .sort((a, b) => a.label.localeCompare(b.label));
  const [bedId, setBedId] = useState(availableBedsForRoom[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);

  const filteredFloors = floors
    .filter((f) => f.propertyId === propertyId)
    .sort((a, b) => a.floorNumber - b.floorNumber);
  const filteredRooms = rooms
    .filter((r) => r.floorId === floorId)
    .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));

  const handlePropertyChange = (nextPropId: string) => {
    setPropertyId(nextPropId);
    const nextFloor = floors
      .filter((f) => f.propertyId === nextPropId)
      .sort((a, b) => a.floorNumber - b.floorNumber)[0];
    const nextFloorId = nextFloor?.id ?? "";
    setFloorId(nextFloorId);
    const nextRoom = rooms
      .filter((r) => r.floorId === nextFloorId)
      .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))[0];
    const nextRoomId = nextRoom?.id ?? "";
    setRoomId(nextRoomId);
    const nextBed = beds
      .filter((b) => b.roomId === nextRoomId && b.status === "available")
      .sort((a, b) => a.label.localeCompare(b.label))[0];
    setBedId(nextBed?.id ?? "");
    setError(null);
  };

  const handleFloorChange = (nextFloorId: string) => {
    setFloorId(nextFloorId);
    const nextRoom = rooms
      .filter((r) => r.floorId === nextFloorId)
      .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))[0];
    const nextRoomId = nextRoom?.id ?? "";
    setRoomId(nextRoomId);
    const nextBed = beds
      .filter((b) => b.roomId === nextRoomId && b.status === "available")
      .sort((a, b) => a.label.localeCompare(b.label))[0];
    setBedId(nextBed?.id ?? "");
    setError(null);
  };

  const handleRoomChange = (nextRoomId: string) => {
    setRoomId(nextRoomId);
    const nextBed = beds
      .filter((b) => b.roomId === nextRoomId && b.status === "available")
      .sort((a, b) => a.label.localeCompare(b.label))[0];
    setBedId(nextBed?.id ?? "");
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!propertyId || !floorId || !roomId || !bedId) {
      setError("Select a target property, floor, room, and available bed.");
      return;
    }
    const res = onMove(tenant.id, propertyId, floorId, roomId, bedId);
    if (!res.ok) {
      setError(res.error ?? "Unable to move tenant.");
      return;
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-error-border bg-error-subtle px-3.5 py-2.5 text-xs text-error"
        >
          {error}
        </div>
      ) : null}

      <p className="rounded-lg border border-border bg-surface-muted/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
        Moving <strong className="text-foreground">{tenant.fullName}</strong>{" "}
        will release their previous bed (marking it Available), occupy the newly
        selected bed, and preserve the previous stay in Tenancy History.
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          label="Target Property"
          value={propertyId}
          onChange={(e) => handlePropertyChange(e.target.value)}
          options={candidateProps.map((p) => ({
            value: p.id,
            label: `${p.name} (${p.id})`,
          }))}
        />
        <Select
          label="Target Floor"
          value={floorId}
          onChange={(e) => handleFloorChange(e.target.value)}
          options={
            filteredFloors.length > 0
              ? filteredFloors.map((f) => ({ value: f.id, label: f.name }))
              : [{ value: "", label: "No floors" }]
          }
        />
        <Select
          label="Target Room"
          value={roomId}
          onChange={(e) => handleRoomChange(e.target.value)}
          options={
            filteredRooms.length > 0
              ? filteredRooms.map((r) => ({
                  value: r.id,
                  label: `Room ${r.roomNumber}`,
                }))
              : [{ value: "", label: "No rooms" }]
          }
        />
        <Select
          label="Target Available Bed"
          value={bedId}
          onChange={(e) => setBedId(e.target.value)}
          options={
            availableBedsForRoom.length > 0
              ? availableBedsForRoom.map((b) => ({
                  value: b.id,
                  label: b.label,
                }))
              : [{ value: "", label: "No available beds in room" }]
          }
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          size="sm"
          type="submit"
          disabled={!bedId}
        >
          <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Confirm Transfer
        </Button>
      </div>
    </form>
  );
}

export function MoveTenantModal(props: MoveTenantModalProps) {
  const { tenant, onClose } = props;

  useEffect(() => {
    if (!tenant) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [tenant, onClose]);

  if (!tenant) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="move-tenant-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-popover)]">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="move-tenant-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Move Bed / Transfer Tenant
            </h2>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
              {tenant.id} · {tenant.fullName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-7 w-7 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <MoveTenantBody
          key={tenant.id}
          tenant={tenant}
          properties={props.properties}
          floors={props.floors}
          rooms={props.rooms}
          beds={props.beds}
          onClose={onClose}
          onMove={props.onMove}
        />
      </div>
    </div>
  );
}
