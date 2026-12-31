import type { StatusTagVariant } from "@/components/ui";
import type {
  Customer,
  CustomerAccountStatus,
  CustomerBusinessType,
  CustomerFormInput,
  CustomerOnboardingStatus,
  CustomerPropertyRecord,
  CustomerSubscriptionStatus,
  CustomerSummary,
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

export const ONBOARDING_STATUS_LABELS: Record<CustomerOnboardingStatus, string> = {
  completed: "Completed",
  in_progress: "In Progress",
  pending: "Pending",
};

export const ONBOARDING_STATUS_VARIANTS: Record<
  CustomerOnboardingStatus,
  StatusTagVariant
> = {
  completed: "success",
  in_progress: "brand",
  pending: "warning",
};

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

export const ONBOARDING_OPTIONS = (
  Object.keys(ONBOARDING_STATUS_LABELS) as CustomerOnboardingStatus[]
).map((value) => ({
  value,
  label: ONBOARDING_STATUS_LABELS[value],
}));

export function computeCustomerSummary(
  customers: readonly Customer[],
): CustomerSummary {
  return {
    totalCustomers: customers.length,
    activeCustomers: customers.filter((c) => c.accountStatus === "active")
      .length,
    inactiveCustomers: customers.filter((c) => c.accountStatus === "inactive")
      .length,
    activeSubscriptions: customers.filter(
      (c) => c.subscriptionStatus === "active",
    ).length,
    pendingOnboarding: customers.filter(
      (c) =>
        c.onboardingStatus === "pending" ||
        c.onboardingStatus === "in_progress",
    ).length,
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
