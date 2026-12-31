export type CustomerAccountStatus = "active" | "inactive" | "suspended";

export type CustomerSubscriptionStatus =
  | "active"
  | "expired"
  | "pending"
  | "not_assigned";

export type SetupStatus =
  | "property_not_created"
  | "rooms_not_added"
  | "beds_not_configured"
  | "tenants_not_added"
  | "setup_complete";

export type CustomerBusinessType =
  | "individual_owner"
  | "partnership"
  | "private_limited"
  | "llp"
  | "hostel_chain";

export interface CustomerPropertyRecord {
  id: string;
  customerId: string;
  name: string;
  city: string;
  area: string;
  roomCount: number;
  bedCount: number;
  tenantCount: number;
  status: "active" | "setup_pending" | "inactive";
}

export interface PropertySetupStatus {
  propertyId: string;
  propertyName: string;
  city: string;
  floorsCount: number;
  roomsCount: number;
  bedsCount: number;
  tenantsCount: number;
  status: Exclude<SetupStatus, "property_not_created">;
}

export interface CustomerSetupSummary {
  customerId: string;
  propertiesCount: number;
  floorsCount: number;
  roomsCount: number;
  bedsCount: number;
  tenantsCount: number;
  status: SetupStatus;
  primaryIncompletePropertyId: string | null;
  primaryIncompletePropertyName: string | null;
  incompletePropertiesCount: number;
  properties: PropertySetupStatus[];
}

export interface Customer {
  id: string;
  ownerName: string;
  email: string;
  phone: string;
  altPhone: string;
  businessName: string;
  businessType: CustomerBusinessType;
  businessAddress: string;
  city: string;
  state: string;
  pinCode: string;
  adminNotes: string;
  accountStatus: CustomerAccountStatus;
  subscriptionStatus: CustomerSubscriptionStatus;
  joinedDate: string; // ISO YYYY-MM-DD
  subscriptionPlan: string | null;
  subscriptionRenewalDate: string | null;
}

export interface CustomerFormInput {
  ownerName: string;
  email: string;
  phone: string;
  altPhone: string;
  businessName: string;
  businessType: CustomerBusinessType;
  businessAddress: string;
  city: string;
  state: string;
  pinCode: string;
  adminNotes: string;
}

export interface CustomerSummary {
  totalCustomers: number;
  activeCustomers: number;
  inactiveCustomers: number;
  activeSubscriptions: number;
  incompleteSetup: number;
}

export interface CustomerPaymentSample {
  id: string;
  customerId: string;
  invoiceRef: string;
  planName: string;
  amountInr: number;
  date: string;
  status: "verified" | "pending" | "rejected";
}

export interface CustomerSupportSample {
  id: string;
  customerId: string;
  subject: string;
  priority: "high" | "normal" | "low";
  status: "open" | "in_progress" | "resolved";
  updatedAt: string;
}

export interface CustomerActivityEntry {
  id: string;
  customerId: string;
  title: string;
  detail: string;
  timestamp: string;
  category: "account" | "property" | "subscription" | "setup" | "support";
}

export type CustomerSortField =
  | "id"
  | "ownerName"
  | "businessName"
  | "properties"
  | "joinedDate";

export type SortDirection = "asc" | "desc";
