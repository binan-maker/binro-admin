export type TenancyStatus =
  | "active"
  | "upcoming"
  | "notice_period"
  | "moved_out"
  | "cancelled";

export type TenantGender = "male" | "female" | "other" | "prefer_not_to_say";

export interface TenantContact {
  phone: string;
  altPhone: string;
  email: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  address: string;
}

export interface TenantAccommodation {
  customerId: string;
  propertyId: string;
  floorId: string;
  roomId: string;
  bedId: string | null;
}

export interface Tenancy {
  joiningDate: string; // ISO YYYY-MM-DD
  expectedMoveOutDate: string | null;
  actualMoveOutDate: string | null;
  monthlyRent: number;
  securityDeposit: number;
  status: TenancyStatus;
}

export interface TenancyHistoryRecord {
  id: string;
  propertyId: string;
  propertyName: string;
  roomNumber: string;
  bedLabel: string;
  moveInDate: string;
  moveOutDate: string | null;
  status: TenancyStatus;
  note: string;
}

export interface Tenant {
  id: string;
  fullName: string;
  gender: TenantGender;
  idType: string;
  idReference: string;
  contact: TenantContact;
  accommodation: TenantAccommodation;
  tenancy: Tenancy;
  history: readonly TenancyHistoryRecord[];
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface TenantFormInput {
  customerId: string;
  propertyId: string;
  floorId: string;
  roomId: string;
  bedId: string;
  fullName: string;
  phone: string;
  altPhone: string;
  email: string;
  gender: TenantGender;
  emergencyContactName: string;
  emergencyContactPhone: string;
  address: string;
  idType: string;
  idReference: string;
  joiningDate: string;
  monthlyRent: string;
  securityDeposit: string;
  status: TenancyStatus;
  expectedMoveOutDate: string;
  adminNotes: string;
}

export interface TenantSummary {
  totalTenants: number;
  activeTenants: number;
  inactiveTenants: number;
  upcomingMoveOuts: number;
  availableBeds: number;
  occupiedBeds: number;
}

export type TenantSortField =
  | "id"
  | "fullName"
  | "property"
  | "joiningDate"
  | "monthlyRent"
  | "status";

// --- Bulk Import Types ---

export type BinRoImportField =
  | "fullName"
  | "phone"
  | "email"
  | "roomNumber"
  | "bedLabel"
  | "joiningDate"
  | "monthlyRent"
  | "securityDeposit"
  | "emergencyContact"
  | "address"
  | "notes";

export type ImportRowStatus =
  | "ready"
  | "error"
  | "duplicate"
  | "bed_conflict"
  | "missing_info";

export interface TenantImportError {
  field: string;
  message: string;
}

export interface TenantImportRow {
  rowIndex: number; // 1-based sheet row
  raw: Record<string, string>;
  mapped: {
    fullName: string;
    phone: string;
    email: string;
    roomNumber: string;
    bedLabel: string;
    joiningDate: string;
    monthlyRent: string;
    securityDeposit: string;
    emergencyContact: string;
    address: string;
    notes: string;
  };
  resolvedRoomId: string | null;
  resolvedFloorId: string | null;
  resolvedBedId: string | null;
  status: ImportRowStatus;
  errors: readonly TenantImportError[];
  duplicateWarning: string | null;
}

export interface TenantImportSummary {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicateRows: number;
  withoutBedRows: number;
  mismatchRows: number;
}

export interface TenantImportJob {
  id: string;
  fileName: string;
  customerId: string;
  propertyId: string;
  importedAt: string;
  totalProcessed: number;
  importedCount: number;
  skippedCount: number;
  failedCount: number;
  duplicateWarnings: number;
  importedTenantIds: readonly string[];
}
