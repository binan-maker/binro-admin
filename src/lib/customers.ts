import type { StatusTagVariant } from "@/components/ui";
import type {
  Bed,
  Customer,
  CustomerAccountStatus,
  CustomerBusinessType,
  CustomerFormInput,
  CustomerPropertyRecord,
  CustomerSetupSummary,
  CustomerSubscriptionStatus,
  CustomerSummary,
  Floor,
  Property,
  PropertySetupStatus,
  Room,
  SetupStatus,
  Tenant,
} from "@/types";

export const ACCOUNT_STATUS_LABELS: Record<CustomerAccountStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  suspended: "Suspended",
};

export const ACCOUNT_STATUS_VARIANTS: Record<
  CustomerAccountStatus,
  StatusTagVariant
> = {
  active: "success",
  inactive: "neutral",
  suspended: "error",
};

export const SUBSCRIPTION_STATUS_LABELS: Record<
  CustomerSubscriptionStatus,
  string
> = {
  active: "Active",
  expired: "Expired",
  pending: "Pending",
  not_assigned: "Not Assigned",
};

export const SUBSCRIPTION_STATUS_VARIANTS: Record<
  CustomerSubscriptionStatus,
  StatusTagVariant
> = {
  active: "brand",
  expired: "error",
  pending: "warning",
  not_assigned: "neutral",
};

export const SETUP_STATUS_LABELS: Record<SetupStatus, string> = {
  property_not_created: "Property Not Created",
  rooms_not_added: "Rooms Not Added",
  beds_not_configured: "Beds Not Configured",
  tenants_not_added: "Tenants Not Added",
  setup_complete: "Setup Complete",
};

export const SETUP_STATUS_VARIANTS: Record<SetupStatus, StatusTagVariant> = {
  property_not_created: "error",
  rooms_not_added: "warning",
  beds_not_configured: "warning",
  tenants_not_added: "brand",
  setup_complete: "success",
};

const SETUP_STATUS_PRIORITY: Record<SetupStatus, number> = {
  property_not_created: 0,
  rooms_not_added: 1,
  beds_not_configured: 2,
  tenants_not_added: 3,
  setup_complete: 4,
};

export const SETUP_STATUS_FILTER_OPTIONS: ReadonlyArray<{
  value: "all" | "incomplete" | SetupStatus;
  label: string;
}> = [
  { value: "all", label: "Setup: All" },
  { value: "property_not_created", label: "Property Not Created" },
  { value: "rooms_not_added", label: "Rooms Not Added" },
  { value: "beds_not_configured", label: "Beds Not Configured" },
  { value: "tenants_not_added", label: "Tenants Not Added" },
  { value: "setup_complete", label: "Setup Complete" },
];

export const BUSINESS_TYPE_LABELS: Record<CustomerBusinessType, string> = {
  individual_owner: "Individual Owner",
  partnership: "Partnership",
  private_limited: "Private Limited",
  llp: "LLP",
  hostel_chain: "Hostel Chain",
};

export const BUSINESS_TYPE_OPTIONS = (
  Object.keys(BUSINESS_TYPE_LABELS) as CustomerBusinessType[]
).map((value) => ({
  value,
  label: BUSINESS_TYPE_LABELS[value],
}));

/**
 * Evaluates setup completion for a single property from actual linked records.
 * Note: Any configured bed (including available, reserved, maintenance, or inactive)
 * counts as configured bed inventory — occupancy is NOT required for setup.
 */
export function computePropertySetupStatus(
  property: Pick<Property, "id" | "name" | "address">,
  floors: readonly Floor[],
  rooms: readonly Room[],
  beds: readonly Bed[],
  tenants: readonly Tenant[],
): PropertySetupStatus {
  const floorsCount = floors.filter((f) => f.propertyId === property.id).length;
  const roomsCount = rooms.filter((r) => r.propertyId === property.id).length;
  const bedsCount = beds.filter((b) => b.propertyId === property.id).length;
  const tenantsCount = tenants.filter(
    (t) => t.accommodation.propertyId === property.id,
  ).length;

  let status: Exclude<SetupStatus, "property_not_created">;
  if (roomsCount === 0) {
    status = "rooms_not_added";
  } else if (bedsCount === 0) {
    status = "beds_not_configured";
  } else if (tenantsCount === 0) {
    status = "tenants_not_added";
  } else {
    status = "setup_complete";
  }

  return {
    propertyId: property.id,
    propertyName: property.name,
    city: property.address.city,
    floorsCount,
    roomsCount,
    bedsCount,
    tenantsCount,
    status,
  };
}

/**
 * Evaluates setup completion for a customer across ALL of their properties.
 * If any property is incomplete, the customer surfaces the highest-priority
 * incomplete setup step along with the full per-property breakdown.
 */
export function computeCustomerSetupSummary(
  customerId: string,
  properties: readonly Property[],
  floors: readonly Floor[],
  rooms: readonly Room[],
  beds: readonly Bed[],
  tenants: readonly Tenant[],
): CustomerSetupSummary {
  const customerProperties = properties.filter(
    (p) => p.customerId === customerId,
  );

  if (customerProperties.length === 0) {
    return {
      customerId,
      propertiesCount: 0,
      floorsCount: 0,
      roomsCount: 0,
      bedsCount: 0,
      tenantsCount: 0,
      status: "property_not_created",
      primaryIncompletePropertyId: null,
      primaryIncompletePropertyName: null,
      incompletePropertiesCount: 0,
      properties: [],
    };
  }

  const propStatuses = customerProperties.map((p) =>
    computePropertySetupStatus(p, floors, rooms, beds, tenants),
  );

  const totals = propStatuses.reduce(
    (acc, ps) => ({
      floorsCount: acc.floorsCount + ps.floorsCount,
      roomsCount: acc.roomsCount + ps.roomsCount,
      bedsCount: acc.bedsCount + ps.bedsCount,
      tenantsCount: acc.tenantsCount + ps.tenantsCount,
    }),
    { floorsCount: 0, roomsCount: 0, bedsCount: 0, tenantsCount: 0 },
  );

  const incompleteProps = propStatuses.filter(
    (ps) => ps.status !== "setup_complete",
  );

  if (incompleteProps.length === 0) {
    return {
      customerId,
      propertiesCount: customerProperties.length,
      ...totals,
      status: "setup_complete",
      primaryIncompletePropertyId: null,
      primaryIncompletePropertyName: null,
      incompletePropertiesCount: 0,
      properties: propStatuses,
    };
  }

  const primaryIncomplete = [...incompleteProps].sort(
    (a, b) => SETUP_STATUS_PRIORITY[a.status] - SETUP_STATUS_PRIORITY[b.status],
  )[0];

  return {
    customerId,
    propertiesCount: customerProperties.length,
    ...totals,
    status: primaryIncomplete.status,
    primaryIncompletePropertyId: primaryIncomplete.propertyId,
    primaryIncompletePropertyName: primaryIncomplete.propertyName,
    incompletePropertiesCount: incompleteProps.length,
    properties: propStatuses,
  };
}

export function computeAllCustomerSetupSummaries(
  customers: readonly Customer[],
  properties: readonly Property[],
  floors: readonly Floor[],
  rooms: readonly Room[],
  beds: readonly Bed[],
  tenants: readonly Tenant[],
): Map<string, CustomerSetupSummary> {
  const map = new Map<string, CustomerSetupSummary>();
  for (const customer of customers) {
    map.set(
      customer.id,
      computeCustomerSetupSummary(
        customer.id,
        properties,
        floors,
        rooms,
        beds,
        tenants,
      ),
    );
  }
  return map;
}

export function computeCustomerSummary(
  customers: readonly Customer[],
  setupSummaries: ReadonlyMap<string, CustomerSetupSummary>,
): CustomerSummary {
  const incompleteSetup = customers.filter((c) => {
    const summary = setupSummaries.get(c.id);
    return summary ? summary.status !== "setup_complete" : false;
  }).length;

  return {
    totalCustomers: customers.length,
    activeCustomers: customers.filter((c) => c.accountStatus === "active")
      .length,
    inactiveCustomers: customers.filter((c) => c.accountStatus === "inactive")
      .length,
    activeSubscriptions: customers.filter(
      (c) => c.subscriptionStatus === "active",
    ).length,
    incompleteSetup,
  };
}

export function getPropertiesForCustomer(
  properties: readonly CustomerPropertyRecord[],
  customerId: string,
): CustomerPropertyRecord[] {
  return properties.filter((property) => property.customerId === customerId);
}

export function computeCustomerTotals(
  properties: readonly CustomerPropertyRecord[],
) {
  return properties.reduce(
    (acc, prop) => ({
      properties: acc.properties + 1,
      rooms: acc.rooms + prop.roomCount,
      beds: acc.beds + prop.bedCount,
      tenants: acc.tenants + prop.tenantCount,
    }),
    { properties: 0, rooms: 0, beds: 0, tenants: 0 },
  );
}

export function findDuplicateCustomer(
  customers: readonly Customer[],
  input: Pick<CustomerFormInput, "email" | "phone" | "businessName">,
  excludeId?: string,
): string | null {
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.replace(/\D/g, "");
  const businessName = input.businessName.trim().toLowerCase();

  for (const customer of customers) {
    if (excludeId && customer.id === excludeId) continue;

    if (email && customer.email.trim().toLowerCase() === email) {
      return `A customer with email "${customer.email}" already exists (${customer.id}).`;
    }
    if (phone && customer.phone.replace(/\D/g, "") === phone) {
      return `A customer with phone "${customer.phone}" already exists (${customer.id}).`;
    }
    if (
      businessName &&
      customer.businessName.trim().toLowerCase() === businessName
    ) {
      return `A customer with business name "${customer.businessName}" already exists (${customer.id}).`;
    }
  }

  return null;
}

export function generateNextCustomerId(customers: readonly Customer[]): string {
  const maxNumber = customers.reduce((max, customer) => {
    const numeric = Number.parseInt(customer.id.replace(/\D/g, ""), 10);
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 1000);

  return `CUST-${maxNumber + 1}`;
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}
