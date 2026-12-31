"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import {
  ROOM_STATUS_OPTIONS,
  ROOM_TYPE_DEFAULT_CAPACITY,
  ROOM_TYPE_OPTIONS,
} from "@/lib";
import type {
  Customer,
  Floor,
  Property,
  Room,
  RoomFormInput,
  RoomStatus,
  RoomType,
} from "@/types";

interface RoomFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  customers: readonly Customer[];
  properties: readonly Property[];
  floors: readonly Floor[];
  defaultCustomerId?: string;
  defaultPropertyId?: string;
  defaultFloorId?: string;
  initialRoom?: Room | null;
  onClose: () => void;
  onSubmit: (input: RoomFormInput) => { ok: boolean; error?: string };
}

function RoomFormBody({
  mode,
  customers,
  properties,
  floors,
  defaultCustomerId,
  defaultPropertyId,
  defaultFloorId,
  initialRoom,
  onClose,
  onSubmit,
}: Omit<RoomFormModalProps, "open">) {
  const initialProp =
    (initialRoom
      ? properties.find((p) => p.id === initialRoom.propertyId)
      : defaultPropertyId
        ? properties.find((p) => p.id === defaultPropertyId)
        : undefined) ??
    (defaultCustomerId
      ? properties.find((p) => p.customerId === defaultCustomerId)
      : properties[0]);

  const initialFloors = initialProp
    ? floors
        .filter((f) => f.propertyId === initialProp.id)
        .sort((a, b) => a.floorNumber - b.floorNumber)
    : [];

  const [customerId, setCustomerId] = useState(
    initialProp?.customerId ?? defaultCustomerId ?? customers[0]?.id ?? "",
  );
  const [propertyId, setPropertyId] = useState(initialProp?.id ?? "");
  const [floorId, setFloorId] = useState(
    initialRoom?.floorId ?? defaultFloorId ?? initialFloors[0]?.id ?? "",
  );
  const [roomNumber, setRoomNumber] = useState(initialRoom?.roomNumber ?? "");
  const [roomType, setRoomType] = useState<RoomType>(
    initialRoom?.roomType ?? "double_sharing",
  );
  const [maxCapacity, setMaxCapacity] = useState(
    initialRoom
      ? String(initialRoom.maxCapacity)
      : String(ROOM_TYPE_DEFAULT_CAPACITY.double_sharing),
  );
  const [status, setStatus] = useState<RoomStatus>(
    initialRoom?.status ?? "active",
  );
  const [description, setDescription] = useState(
    initialRoom?.description ?? "",
  );
  const [error, setError] = useState<string | null>(null);

  const filteredProperties = properties.filter(
    (p) => !customerId || p.customerId === customerId,
  );
  const filteredFloors = floors
    .filter((f) => f.propertyId === propertyId)
    .sort((a, b) => a.floorNumber - b.floorNumber);

  const handleCustomerChange = (nextCustomerId: string) => {
    setCustomerId(nextCustomerId);
    const nextProp = properties.find((p) => p.customerId === nextCustomerId);
    const nextPropId = nextProp?.id ?? "";
    setPropertyId(nextPropId);
    const nextFloor = floors
      .filter((f) => f.propertyId === nextPropId)
      .sort((a, b) => a.floorNumber - b.floorNumber)[0];
    setFloorId(nextFloor?.id ?? "");
    setError(null);
  };

  const handlePropertyChange = (nextPropertyId: string) => {
    setPropertyId(nextPropertyId);
    const nextFloor = floors
      .filter((f) => f.propertyId === nextPropertyId)
      .sort((a, b) => a.floorNumber - b.floorNumber)[0];
    setFloorId(nextFloor?.id ?? "");
    setError(null);
  };

  const handleRoomTypeChange = (nextType: RoomType) => {
    setRoomType(nextType);
    if (nextType !== "custom") {
      setMaxCapacity(String(ROOM_TYPE_DEFAULT_CAPACITY[nextType]));
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!propertyId || !floorId) {
      setError("Select a valid property and floor before saving the room.");
      return;
    }
    if (!roomNumber.trim()) {
      setError("Room number is required.");
      return;
    }

    const result = onSubmit({
      customerId,
      propertyId,
      floorId,
      roomNumber,
      roomType,
      maxCapacity,
      description,
      status,
    });
    if (!result.ok) {
      setError(result.error ?? "Unable to save room.");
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Select
          label="Customer"
          value={customerId}
          disabled={mode === "edit"}
          onChange={(e) => handleCustomerChange(e.target.value)}
          options={customers.map((c) => ({
            value: c.id,
            label: `${c.businessName}`,
          }))}
        />
        <Select
          label="Property"
          value={propertyId}
          disabled={mode === "edit"}
          onChange={(e) => handlePropertyChange(e.target.value)}
          options={
            filteredProperties.length > 0
              ? filteredProperties.map((p) => ({
                  value: p.id,
                  label: p.name,
                }))
              : [{ value: "", label: "No properties" }]
          }
        />
        <Select
          label="Floor"
          value={floorId}
          onChange={(e) => {
            setFloorId(e.target.value);
            setError(null);
          }}
          options={
            filteredFloors.length > 0
              ? filteredFloors.map((f) => ({
                  value: f.id,
                  label: f.name,
                }))
              : [{ value: "", label: "Add a floor first" }]
          }
          helperText={
            mode === "edit"
              ? "Reassigning moves this room's beds within the same property while preserving tenants."
              : undefined
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Room Number"
          placeholder="e.g. 201"
          value={roomNumber}
          onChange={(e) => {
            setRoomNumber(e.target.value);
            setError(null);
          }}
          required
        />
        <Select
          label="Room Type"
          value={roomType}
          onChange={(e) => handleRoomTypeChange(e.target.value as RoomType)}
          options={ROOM_TYPE_OPTIONS}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Maximum Bed Capacity"
          type="number"
          min={1}
          max={20}
          value={maxCapacity}
          onChange={(e) => {
            setMaxCapacity(e.target.value);
            setError(null);
          }}
          required
        />
        <Select
          label="Room Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as RoomStatus)}
          options={ROOM_STATUS_OPTIONS}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="room-description"
          className="block text-sm font-medium text-foreground"
        >
          Description (Optional)
        </label>
        <textarea
          id="room-description"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Attached balcony, AC, ventilation notes..."
          className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" type="submit">
          {mode === "create" ? "Add Room" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

export function RoomFormModal(props: RoomFormModalProps) {
  const { open, mode, onClose, initialRoom, defaultPropertyId, defaultFloorId } =
    props;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-modal-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-xl rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-popover)]">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="room-modal-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              {mode === "create" ? "Add Room" : `Edit Room ${initialRoom?.roomNumber ?? ""}`}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Rooms belong to a specific property and floor. Bed capacity controls bed slots.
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

        <RoomFormBody
          key={`${mode}-${initialRoom?.id ?? `${defaultPropertyId ?? ""}-${defaultFloorId ?? ""}`}`}
          mode={mode}
          customers={props.customers}
          properties={props.properties}
          floors={props.floors}
          defaultCustomerId={props.defaultCustomerId}
          defaultPropertyId={props.defaultPropertyId}
          defaultFloorId={props.defaultFloorId}
          initialRoom={initialRoom}
          onClose={onClose}
          onSubmit={props.onSubmit}
        />
      </div>
    </div>
  );
}
