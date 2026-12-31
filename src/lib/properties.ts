import type { StatusTagVariant } from "@/components/ui";
import type {
  Property,
  PropertyAddress,
  PropertyFormInput,
  PropertyStatus,
  PropertySummary,
  PropertyType,
} from "@/types";

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  boys_pg: "Boys PG",
  girls_pg: "Girls PG",
  co_living: "Co-living",
  hostel: "Hostel",
  other: "Other",
};

export const PROPERTY_TYPE_OPTIONS = (
  Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]
).map((value) => ({
  value,
  label: PROPERTY_TYPE_LABELS[value],
}));

export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  under_setup: "Under Setup",
};

export const PROPERTY_STATUS_VARIANTS: Record<PropertyStatus, StatusTagVariant> = {
  active: "success",
  inactive: "neutral",
  under_setup: "warning",
};

export const PROPERTY_STATUS_OPTIONS = (
  Object.keys(PROPERTY_STATUS_LABELS) as PropertyStatus[]
).map((value) => ({
  value,
  label: PROPERTY_STATUS_LABELS[value],
}));

export function getAvailableBeds(property: Pick<Property, "totalBeds" | "occupiedBeds">): number {
  return Math.max(0, property.totalBeds - property.occupiedBeds);
}

export function computePropertySummary(
  properties: readonly Property[],
): PropertySummary {
  return properties.reduce<PropertySummary>(
    (acc, prop) => ({
      totalProperties: acc.totalProperties + 1,
      activeProperties: acc.activeProperties + (prop.status === "active" ? 1 : 0),
      inactiveProperties:
        acc.inactiveProperties + (prop.status === "inactive" ? 1 : 0),
      totalRooms: acc.totalRooms + prop.roomCount,
      totalBeds: acc.totalBeds + prop.totalBeds,
      occupiedBeds: acc.occupiedBeds + prop.occupiedBeds,
      availableBeds: acc.availableBeds + getAvailableBeds(prop),
    }),
    {
      totalProperties: 0,
      activeProperties: 0,
      inactiveProperties: 0,
      totalRooms: 0,
      totalBeds: 0,
      occupiedBeds: 0,
      availableBeds: 0,
    },
  );
}

export function findDuplicateProperty(
  properties: readonly Property[],
  input: Pick<PropertyFormInput, "customerId" | "name" | "city">,
  excludeId?: string,
): string | null {
  const normalizedName = input.name.trim().toLowerCase();
  const normalizedCity = input.city.trim().toLowerCase();

  for (const prop of properties) {
    if (excludeId && prop.id === excludeId) continue;
    if (
      prop.customerId === input.customerId &&
      prop.name.trim().toLowerCase() === normalizedName &&
      prop.address.city.trim().toLowerCase() === normalizedCity
    ) {
      return `Property "${prop.name}" in ${prop.address.city} already exists under this customer (${prop.id}).`;
    }
  }

  return null;
}

export function generateNextPropertyId(properties: readonly Property[]): string {
  const maxNum = properties.reduce((max, prop) => {
    const parsed = Number.parseInt(prop.id.replace(/\D/g, ""), 10);
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
  }, 200);

  return `PROP-${maxNum + 1}`;
}

export function formatFullAddress(address: PropertyAddress): string {
  return [
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.pinCode,
    address.country,
  ]
    .filter((part) => part && part.trim().length > 0)
    .join(", ");
}
