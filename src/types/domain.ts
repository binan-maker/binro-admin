import type { EntityId, ISODateString } from "./common";

/**
 * Planned BinRo Admin module keys.
 * Kept decoupled from database schema until shared Supabase architecture is finalized.
 */
export type PlatformModuleKey =
  | "customers"
  | "properties"
  | "tenants"
  | "onboarding"
  | "subscriptions"
  | "support"
  | "analytics"
  | "access";

export type ModuleStageStatus = "planned" | "foundation" | "active";

export interface ModuleDefinition {
  key: PlatformModuleKey;
  title: string;
  description: string;
  routeHint: string;
  status: ModuleStageStatus;
}

/**
 * Baseline domain interface placeholders for future Supabase mapping.
 * Do not treat these as finalized database table schemas.
 */
export interface CustomerAccount {
  id: EntityId;
  businessName: string;
  contactEmail: string;
  isActive: boolean;
  createdAt: ISODateString;
}

export interface PropertySummary {
  id: EntityId;
  customerId: EntityId;
  name: string;
  city: string;
  roomCount: number;
  bedCount: number;
}

export interface TenantRecord {
  id: EntityId;
  propertyId: EntityId;
  fullName: string;
  bedLabel: string | null;
  onboardingCompleted: boolean;
}

export type SubscriptionStatus =
  | "trial"
  | "active"
  | "past_due"
  | "cancelled";

export interface SupportTicketSummary {
  id: EntityId;
  customerId: EntityId;
  subject: string;
  status: "open" | "in_progress" | "resolved";
  updatedAt: ISODateString;
}

export type AdminRole = "super_admin" | "operations" | "support" | "viewer";
