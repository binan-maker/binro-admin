export type RoomType =
  | "single_sharing"
  | "double_sharing"
  | "triple_sharing"
  | "four_sharing"
  | "five_sharing"
  | "six_sharing"
  | "custom";

export type RoomStatus = "active" | "inactive" | "maintenance";

export type BedStatus =
  | "available"
  | "occupied"
  | "reserved"
  | "maintenance"
  | "inactive";

export interface Floor {
  id: string;
  propertyId: string;
  name: string;
  floorNumber: number; // 0 = Ground, 1 = First, etc.
}

export interface RoomCapacity {
  maxBeds: number;
  configuredBeds: number;
  remainingSlots: number;
}

export interface Room {
  id: string;
  propertyId: string;
  floorId: string;
  roomNumber: string;
  roomType: RoomType;
  maxCapacity: number;
  description: string;
  status: RoomStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BedOccupancy {
  isOccupied: boolean;
  tenantId: string | null;
  tenantLabel: string | null;
  sinceDate: string | null;
}

export interface Bed {
  id: string;
  roomId: string;
  propertyId: string;
  floorId: string;
  label: string;
  status: BedStatus;
  occupancy: BedOccupancy;
  hasHistory: boolean;
  notes: string;
  updatedAt: string;
}

export interface PropertyRoomRelationship {
  propertyId: string;
  customerId: string;
  floorCount: number;
  roomCount: number;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  reservedBeds: number;
  maintenanceBeds: number;
  inactiveBeds: number;
}

export interface RoomsBedsSummary {
  totalProperties: number;
  totalFloors: number;
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  maintenanceBeds: number;
}

export interface FloorFormInput {
  customerId: string;
  propertyId: string;
  name: string;
  floorNumber: string;
}

export interface RoomFormInput {
  customerId: string;
  propertyId: string;
  floorId: string;
  roomNumber: string;
  roomType: RoomType;
  maxCapacity: string;
  description: string;
  status: RoomStatus;
}

export interface BedFormInput {
  label: string;
  status: BedStatus;
  notes: string;
}
