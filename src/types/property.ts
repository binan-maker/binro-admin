export type PropertyType =
  | "boys_pg"
  | "girls_pg"
  | "co_living"
  | "hostel"
  | "other";

export type PropertyStatus = "active" | "inactive" | "under_setup";

export interface PropertyAddress {
  line1: string;
  line2: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
}

export interface Property {
  id: string;
  customerId: string;
  name: string;
  propertyType: PropertyType;
  description: string;
  contactPhone: string;
  contactEmail: string;
  address: PropertyAddress;
  floors: number;
  status: PropertyStatus;
  adminNotes: string;
  roomCount: number;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds?: number;
  createdAt: string; // ISO YYYY-MM-DD
  updatedAt: string; // ISO YYYY-MM-DD
}

export interface PropertyFormInput {
  customerId: string;
  name: string;
  propertyType: PropertyType;
  description: string;
  contactPhone: string;
  contactEmail: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  floors: string;
  status: PropertyStatus;
  adminNotes: string;
}

export interface PropertySummary {
  totalProperties: number;
  activeProperties: number;
  inactiveProperties: number;
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
}

export interface PropertyActivityEntry {
  id: string;
  propertyId: string;
  title: string;
  detail: string;
  timestamp: string;
  category: "property" | "status" | "rooms" | "customer";
}

export type PropertySortField =
  | "id"
  | "name"
  | "customerName"
  | "city"
  | "floors"
  | "roomCount"
  | "totalBeds"
  | "occupiedBeds"
  | "status";
