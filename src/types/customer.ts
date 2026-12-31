export type CustomerAccountStatus = "active" | "inactive" | "suspended";

export type CustomerSubscriptionStatus =
  | "active"
  | "expired"
  | "pending"
  | "not_assigned";

export type CustomerOnboardingStatus =
  | "completed"
  | "in_progress"
  | "pending";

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
  status: "active" | "setup_pending";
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
  onboardingStatus: CustomerOnboardingStatus;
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
  onboardingStatus: CustomerOnboardingStatus;
}

export interface CustomerSummary {
  totalCustomers: number;
  activeCustomers: number;
  inactiveCustomers: number;
  activeSubscriptions: number;
  pendingOnboarding: number;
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
  category: "account" | "property" | "subscription" | "onboarding" | "support";
}

export type CustomerSortField =
  | "id"
  | "ownerName"
  | "businessName"
  | "properties"
  | "joinedDate";

export type SortDirection = "asc" | "desc";
