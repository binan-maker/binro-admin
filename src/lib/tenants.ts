import * as XLSX from "xlsx";
import type { StatusTagVariant } from "@/components/ui";
import type {
  Bed,
  BinRoImportField,
  ImportRowStatus,
  Room,
  TenancyStatus,
  Tenant,
  TenantGender,
  TenantImportError,
  TenantImportRow,
  TenantImportSummary,
  TenantSummary,
} from "@/types";

export const TENANCY_STATUS_LABELS: Record<TenancyStatus, string> = {
  active: "Active",
  upcoming: "Upcoming",
  notice_period: "Notice Period",
  moved_out: "Moved Out",
  cancelled: "Cancelled",
};

export const TENANCY_STATUS_VARIANTS: Record<TenancyStatus, StatusTagVariant> = {
  active: "success",
  upcoming: "brand",
  notice_period: "warning",
  moved_out: "neutral",
  cancelled: "error",
};

export const TENANCY_STATUS_OPTIONS = (
  Object.keys(TENANCY_STATUS_LABELS) as TenancyStatus[]
).map((value) => ({
  value,
  label: TENANCY_STATUS_LABELS[value],
}));

export const GENDER_LABELS: Record<TenantGender, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Prefer not to say",
};

export const GENDER_OPTIONS = (
  Object.keys(GENDER_LABELS) as TenantGender[]
).map((value) => ({
  value,
  label: GENDER_LABELS[value],
}));

export const IMPORT_FIELD_DEFINITIONS: ReadonlyArray<{
  key: BinRoImportField;
  label: string;
  required: boolean;
  aliases: readonly string[];
}> = [
  {
    key: "fullName",
    label: "Tenant Name",
    required: true,
    aliases: ["tenant name", "full name", "tenant full name", "name", "resident"],
  },
  {
    key: "phone",
    label: "Phone",
    required: false,
    aliases: ["phone", "mobile", "phone number", "mobile number", "contact", "whatsapp"],
  },
  {
    key: "email",
    label: "Email",
    required: false,
    aliases: ["email", "email address", "mail"],
  },
  {
    key: "roomNumber",
    label: "Room Number",
    required: false,
    aliases: ["room number", "room no", "room", "room_no", "room #"],
  },
  {
    key: "bedLabel",
    label: "Bed Number",
    required: false,
    aliases: ["bed number", "bed no", "bed", "bed label", "bed_no"],
  },
  {
    key: "joiningDate",
    label: "Joining Date",
    required: true,
    aliases: ["joining date", "join date", "move in", "move-in date", "doj", "start date"],
  },
  {
    key: "monthlyRent",
    label: "Monthly Rent",
    required: false,
    aliases: ["monthly rent", "rent", "rent amount", "tariff"],
  },
  {
    key: "securityDeposit",
    label: "Security Deposit",
    required: false,
    aliases: ["security deposit", "deposit", "advance", "deposit amount"],
  },
  {
    key: "emergencyContact",
    label: "Emergency Contact",
    required: false,
    aliases: ["emergency contact", "parent phone", "guardian contact"],
  },
  {
    key: "address",
    label: "Address",
    required: false,
    aliases: ["address", "home address", "permanent address", "city"],
  },
  {
    key: "notes",
    label: "Notes",
    required: false,
    aliases: ["notes", "remarks", "comments", "admin notes"],
  },
] as const;

export const IMPORT_ROW_STATUS_LABELS: Record<ImportRowStatus, string> = {
  ready: "Ready to Import",
  error: "Validation Error",
  duplicate: "Possible Duplicate",
  bed_conflict: "Bed Conflict",
  missing_info: "Missing Information",
};

export const IMPORT_ROW_STATUS_VARIANTS: Record<
  ImportRowStatus,
  StatusTagVariant
> = {
  ready: "success",
  error: "error",
  duplicate: "warning",
  bed_conflict: "error",
  missing_info: "warning",
};

export function isOccupyingStatus(status: TenancyStatus): boolean {
  return status === "active" || status === "notice_period";
}

export function computeTenantSummary(
  tenants: readonly Tenant[],
  beds: readonly Bed[],
): TenantSummary {
  return {
    totalTenants: tenants.length,
    activeTenants: tenants.filter((t) => t.tenancy.status === "active").length,
    inactiveTenants: tenants.filter(
      (t) =>
        t.tenancy.status === "moved_out" || t.tenancy.status === "cancelled",
    ).length,
    upcomingMoveOuts: tenants.filter(
      (t) => t.tenancy.status === "notice_period",
    ).length,
    availableBeds: beds.filter((b) => b.status === "available").length,
    occupiedBeds: beds.filter((b) => b.status === "occupied").length,
  };
}

export function autoMapImportColumns(
  headers: readonly string[],
): Record<BinRoImportField, string> {
  const mapping = {} as Record<BinRoImportField, string>;

  for (const field of IMPORT_FIELD_DEFINITIONS) {
    const match = headers.find((header) => {
      const normalized = header.trim().toLowerCase();
      return (
        normalized === field.label.toLowerCase() ||
        field.aliases.includes(normalized)
      );
    });
    mapping[field.key] = match ?? "";
  }

  return mapping;
}

function normalizeDateString(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // ISO YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const d = new Date(`${trimmed}T00:00:00`);
    return Number.isNaN(d.getTime()) ? null : trimmed;
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const iso = `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    const d = new Date(`${iso}T00:00:00`);
    return Number.isNaN(d.getTime()) ? null : iso;
  }

  // Excel serial date fallback
  if (/^\d{5}$/.test(trimmed)) {
    const serial = Number.parseInt(trimmed, 10);
    const utcDays = Math.floor(serial - 25569);
    const date = new Date(utcDays * 86400 * 1000);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString().slice(0, 10);
    }
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  return null;
}

export function validateImportRows(params: {
  rawRows: ReadonlyArray<Record<string, string>>;
  mapping: Record<BinRoImportField, string>;
  propertyId: string;
  propertyRooms: readonly Room[];
  propertyBeds: readonly Bed[];
  existingTenants: readonly Tenant[];
}): TenantImportRow[] {
  const {
    rawRows,
    mapping,
    propertyId,
    propertyRooms,
    propertyBeds,
    existingTenants,
  } = params;

  const claimedBedIdsInBatch = new Map<string, number>();

  return rawRows.map((raw, idx) => {
    const rowIndex = idx + 1;
    const read = (field: BinRoImportField) => {
      const col = mapping[field];
      return col ? String(raw[col] ?? "").trim() : "";
    };

    const mapped = {
      fullName: read("fullName"),
      phone: read("phone"),
      email: read("email"),
      roomNumber: read("roomNumber"),
      bedLabel: read("bedLabel"),
      joiningDate: read("joiningDate"),
      monthlyRent: read("monthlyRent"),
      securityDeposit: read("securityDeposit"),
      emergencyContact: read("emergencyContact"),
      address: read("address"),
      notes: read("notes"),
    };

    const errors: TenantImportError[] = [];
    let status: ImportRowStatus = "ready";
    let duplicateWarning: string | null = null;
    let resolvedRoomId: string | null = null;
    let resolvedFloorId: string | null = null;
    let resolvedBedId: string | null = null;

    if (!mapped.fullName) {
      errors.push({ field: "Tenant Name", message: "Tenant name is required." });
      status = "missing_info";
    }

    if (mapped.phone) {
      const digits = mapped.phone.replace(/\D/g, "");
      if (digits.length < 10) {
        errors.push({
          field: "Phone",
          message: "Phone number must contain at least 10 digits.",
        });
        status = "error";
      }
    }

    if (mapped.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mapped.email)) {
      errors.push({ field: "Email", message: "Invalid email format." });
      status = "error";
    }

    const normalizedJoinDate = normalizeDateString(mapped.joiningDate);
    if (!mapped.joiningDate) {
      errors.push({
        field: "Joining Date",
        message: "Joining date is required.",
      });
      if (status === "ready") status = "missing_info";
    } else if (!normalizedJoinDate) {
      errors.push({
        field: "Joining Date",
        message: `Unrecognized date format "${mapped.joiningDate}". Use YYYY-MM-DD.`,
      });
      status = "error";
    }

    if (mapped.monthlyRent) {
      const rentNum = Number(mapped.monthlyRent.replace(/[₹,\s]/g, ""));
      if (!Number.isFinite(rentNum) || rentNum < 0) {
        errors.push({
          field: "Monthly Rent",
          message: "Monthly rent must be a valid number.",
        });
        status = "error";
      }
    }

    if (mapped.securityDeposit) {
      const depNum = Number(mapped.securityDeposit.replace(/[₹,\s]/g, ""));
      if (!Number.isFinite(depNum) || depNum < 0) {
        errors.push({
          field: "Security Deposit",
          message: "Security deposit must be a valid number.",
        });
        status = "error";
      }
    }

    // Room & Bed resolution within the selected property
    if (mapped.roomNumber) {
      const room = propertyRooms.find(
        (r) =>
          r.roomNumber.trim().toLowerCase() ===
          mapped.roomNumber.toLowerCase(),
      );
      if (!room) {
        errors.push({
          field: "Room Number",
          message: `Room "${mapped.roomNumber}" does not exist in this property.`,
        });
        status = "error";
      } else {
        resolvedRoomId = room.id;
        resolvedFloorId = room.floorId;

        if (mapped.bedLabel) {
          const bed = propertyBeds.find(
            (b) =>
              b.roomId === room.id &&
              b.label.trim().toLowerCase() === mapped.bedLabel.toLowerCase(),
          );
          if (!bed) {
            errors.push({
              field: "Bed Number",
              message: `Bed "${mapped.bedLabel}" was not found in Room ${room.roomNumber}.`,
            });
            status = "error";
          } else if (bed.status !== "available") {
            errors.push({
              field: "Bed Number",
              message: `Bed "${bed.label}" is currently ${bed.status} and cannot be assigned.`,
            });
            status = "bed_conflict";
          } else if (claimedBedIdsInBatch.has(bed.id)) {
            const firstRow = claimedBedIdsInBatch.get(bed.id);
            errors.push({
              field: "Bed Number",
              message: `Bed "${bed.label}" is already assigned in import row #${firstRow}.`,
            });
            status = "bed_conflict";
          } else {
            claimedBedIdsInBatch.set(bed.id, rowIndex);
            resolvedBedId = bed.id;
          }
        }
      }
    } else if (mapped.bedLabel) {
      errors.push({
        field: "Room Number",
        message: "Room number is required when assigning a bed label.",
      });
      status = "missing_info";
    }

    // Multi-signal duplicate check (does NOT rely solely on phone number!)
    if (mapped.fullName) {
      const nameLower = mapped.fullName.toLowerCase();
      const phoneDigits = mapped.phone.replace(/\D/g, "");
      const emailLower = mapped.email.toLowerCase();

      const potentialMatch = existingTenants.find((t) => {
        if (t.tenancy.status === "moved_out" || t.tenancy.status === "cancelled") {
          return false;
        }
        const sameName = t.fullName.trim().toLowerCase() === nameLower;
        const sameEmail =
          emailLower.length > 0 &&
          t.contact.email.trim().toLowerCase() === emailLower;
        const samePhoneAndProp =
          phoneDigits.length >= 10 &&
          t.accommodation.propertyId === propertyId &&
          t.contact.phone.replace(/\D/g, "") === phoneDigits &&
          sameName;
        return sameEmail || samePhoneAndProp || (sameName && t.accommodation.propertyId === propertyId);
      });

      if (potentialMatch) {
        duplicateWarning = `Possible duplicate of ${potentialMatch.fullName} (${potentialMatch.id}).`;
        if (status === "ready") {
          status = "duplicate";
        }
      }
    }

    return {
      rowIndex,
      raw,
      mapped: {
        ...mapped,
        joiningDate: normalizedJoinDate ?? mapped.joiningDate,
      },
      resolvedRoomId,
      resolvedFloorId,
      resolvedBedId,
      status,
      errors,
      duplicateWarning,
    };
  });
}

export function summarizeImportRows(
  rows: readonly TenantImportRow[],
): TenantImportSummary {
  return {
    totalRows: rows.length,
    validRows: rows.filter((r) => r.status === "ready").length,
    invalidRows: rows.filter(
      (r) =>
        r.status === "error" ||
        r.status === "bed_conflict" ||
        r.status === "missing_info",
    ).length,
    duplicateRows: rows.filter((r) => r.status === "duplicate").length,
    withoutBedRows: rows.filter((r) => !r.resolvedBedId && r.status === "ready")
      .length,
    mismatchRows: rows.filter((r) =>
      r.errors.some(
        (e) => e.field === "Room Number" || e.field === "Bed Number",
      ),
    ).length,
  };
}

export function parseSpreadsheetFile(file: File): Promise<{
  headers: string[];
  rows: Array<Record<string, string>>;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const buffer = event.target?.result;
        if (!buffer) {
          reject(new Error("Could not read file contents."));
          return;
        }
        const workbook = XLSX.read(buffer, { type: "array", raw: false });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) {
          reject(new Error("No worksheets found in the uploaded file."));
          return;
        }
        const sheet = workbook.Sheets[firstSheetName];
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
          sheet,
          { defval: "", raw: false },
        );

        if (jsonRows.length === 0) {
          reject(new Error("The uploaded file contains no tenant rows."));
          return;
        }

        const headers = Object.keys(jsonRows[0]);
        const normalizedRows = jsonRows.map((row) => {
          const out: Record<string, string> = {};
          for (const key of headers) {
            out[key] = String(row[key] ?? "").trim();
          }
          return out;
        });

        resolve({ headers, rows: normalizedRows });
      } catch (err) {
        reject(
          err instanceof Error
            ? err
            : new Error("Failed to parse spreadsheet file."),
        );
      }
    };
    reader.onerror = () => reject(new Error("File reading failed."));
    reader.readAsArrayBuffer(file);
  });
}

export function downloadSampleTenantTemplate(format: "xlsx" | "csv"): void {
  const sampleData = [
    {
      "Tenant Name": "Ananya Sharma",
      Phone: "9845099881",
      Email: "ananya.sharma@example.com",
      "Room Number": "101",
      "Bed Number": "101-B",
      "Joining Date": "2026-04-01",
      "Monthly Rent": 7500,
      "Security Deposit": 15000,
      "Emergency Contact": "9845099800",
      Address: "Indiranagar, Bengaluru",
      Notes: "Sample row — replace with real values",
    },
    {
      "Tenant Name": "Vikash Kumar",
      Phone: "9845099882",
      Email: "vikash.kumar@example.com",
      "Room Number": "002",
      "Bed Number": "002-B",
      "Joining Date": "2026-04-05",
      "Monthly Rent": 9500,
      "Security Deposit": 19000,
      "Emergency Contact": "9845099801",
      Address: "Jaipur, Rajasthan",
      Notes: "Sample row",
    },
  ];

  const sheet = XLSX.utils.json_to_sheet(sampleData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Tenants Template");
  XLSX.writeFile(
    workbook,
    format === "xlsx"
      ? "binro-tenant-import-template.xlsx"
      : "binro-tenant-import-template.csv",
    format === "csv" ? { bookType: "csv" } : undefined,
  );
}

export function downloadCsvFile(
  filename: string,
  rows: ReadonlyArray<Record<string, string | number>>,
): void {
  const sheet = XLSX.utils.json_to_sheet([...rows]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Export");
  XLSX.writeFile(workbook, filename, { bookType: "csv" });
}
