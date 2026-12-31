import type { StatusTagVariant } from "@/components/ui";
import type {
  Bed,
  BedStatus,
  Floor,
  PropertyRoomRelationship,
  Room,
  RoomCapacity,
  RoomStatus,
  RoomsBedsSummary,
  RoomType,
} from "@/types";

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  single_sharing: "Single Sharing",
  double_sharing: "Double Sharing",
  triple_sharing: "Triple Sharing",
  four_sharing: "Four Sharing",
  five_sharing: "Five Sharing",
  six_sharing: "Six Sharing",
  custom: "Custom",
};

export const ROOM_TYPE_DEFAULT_CAPACITY: Record<RoomType, number> = {
  single_sharing: 1,
  double_sharing: 2,
  triple_sharing: 3,
  four_sharing: 4,
  five_sharing: 5,
  six_sharing: 6,
  custom: 2,
};

export const ROOM_TYPE_OPTIONS = (
  Object.keys(ROOM_TYPE_LABELS) as RoomType[]
).map((value) => ({
  value,
  label: ROOM_TYPE_LABELS[value],
}));

export const ROOM_STATUS_LABELS: Record<RoomStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  maintenance: "Maintenance",
};

export const ROOM_STATUS_VARIANTS: Record<RoomStatus, StatusTagVariant> = {
  active: "success",
  inactive: "neutral",
  maintenance: "warning",
};

export const ROOM_STATUS_OPTIONS = (
  Object.keys(ROOM_STATUS_LABELS) as RoomStatus[]
).map((value) => ({
  value,
  label: ROOM_STATUS_LABELS[value],
}));

export const BED_STATUS_LABELS: Record<BedStatus, string> = {
  available: "Available",
  occupied: "Occupied",
  reserved: "Reserved",
  maintenance: "Maintenance",
  inactive: "Inactive",
};

export const BED_STATUS_VARIANTS: Record<BedStatus, StatusTagVariant> = {
  available: "success",
  occupied: "brand",
  reserved: "warning",
  maintenance: "error",
  inactive: "neutral",
};

export const BED_STATUS_OPTIONS = (
  Object.keys(BED_STATUS_LABELS) as BedStatus[]
).map((value) => ({
  value,
  label: BED_STATUS_LABELS[value],
}));

export const BED_MANUAL_STATUS_OPTIONS = BED_STATUS_OPTIONS.filter(
  (option) => option.value !== "occupied",
);

export const BED_CHIP_CLASSES: Record<BedStatus, string> = {
  available: "border-success-border bg-success-subtle text-success hover:border-success/50",
  occupied: "border-brand-border bg-brand-subtle text-brand hover:border-brand/50",
  reserved: "border-warning-border bg-warning-subtle text-warning hover:border-warning/50",
  maintenance: "border-error-border bg-error-subtle text-error hover:border-error/50",
  inactive: "border-border bg-surface-muted text-muted-foreground hover:border-border-strong",
};

export function getRoomCapacity(room: Room, beds: readonly Bed[]): RoomCapacity {
  const configuredBeds = beds.filter((bed) => bed.roomId === room.id).length;
  return {
    maxBeds: room.maxCapacity,
    configuredBeds,
    remainingSlots: Math.max(0, room.maxCapacity - configuredBeds),
  };
}

/**
 * Computes live occupancy and structural counts for a property.
 * IMPORTANT: Reserved beds are strictly NOT counted as Occupied.
 */
export function computePropertyRoomRelationship(
  propertyId: string,
  customerId: string,
  floors: readonly Floor[],
  rooms: readonly Room[],
  beds: readonly Bed[],
): PropertyRoomRelationship {
  const floorCount = floors.filter((f) => f.propertyId === propertyId).length;
  const roomCount = rooms.filter((r) => r.propertyId === propertyId).length;
  const propBeds = beds.filter((b) => b.propertyId === propertyId);

  return {
    propertyId,
    customerId,
    floorCount,
    roomCount,
    totalBeds: propBeds.length,
    occupiedBeds: propBeds.filter((b) => b.status === "occupied").length,
    availableBeds: propBeds.filter((b) => b.status === "available").length,
    reservedBeds: propBeds.filter((b) => b.status === "reserved").length,
    maintenanceBeds: propBeds.filter((b) => b.status === "maintenance").length,
    inactiveBeds: propBeds.filter((b) => b.status === "inactive").length,
  };
}

export function computeRoomsBedsSummary(
  propertyIds: readonly string[],
  floors: readonly Floor[],
  rooms: readonly Room[],
  beds: readonly Bed[],
): RoomsBedsSummary {
  const allowed = new Set(propertyIds);
  const scopedFloors = floors.filter((f) => allowed.has(f.propertyId));
  const scopedRooms = rooms.filter((r) => allowed.has(r.propertyId));
  const scopedBeds = beds.filter((b) => allowed.has(b.propertyId));

  return {
    totalProperties: allowed.size,
    totalFloors: scopedFloors.length,
    totalRooms: scopedRooms.length,
    totalBeds: scopedBeds.length,
    occupiedBeds: scopedBeds.filter((b) => b.status === "occupied").length,
    availableBeds: scopedBeds.filter((b) => b.status === "available").length,
    maintenanceBeds: scopedBeds.filter((b) => b.status === "maintenance").length,
  };
}

export function generateNextId(
  prefix: string,
  items: ReadonlyArray<{ id: string }>,
  base: number,
): string {
  const maxNum = items.reduce((max, item) => {
    const parsed = Number.parseInt(item.id.replace(/\D/g, ""), 10);
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
  }, base);
  return `${prefix}-${maxNum + 1}`;
}

export function generateBedLabels(
  roomNumber: string,
  existingLabels: ReadonlySet<string>,
  count: number,
): string[] {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const created: string[] = [];
  let cursor = 0;

  while (created.length < count && cursor < 100) {
    const suffix =
      cursor < alphabet.length ? alphabet[cursor] : String(cursor + 1);
    const candidate = `${roomNumber}-${suffix}`;
    cursor += 1;
    if (!existingLabels.has(candidate.toLowerCase())) {
      created.push(candidate);
    }
  }

  return created;
}
