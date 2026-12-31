export type NavIconKey =
  | "overview"
  | "customers"
  | "properties"
  | "rooms-beds"
  | "tenants"
  | "onboarding"
  | "subscriptions"
  | "payments"
  | "support"
  | "analytics"
  | "admin-users"
  | "activity-logs"
  | "settings";

export interface NavItem {
  id: NavIconKey;
  label: string;
  href: string;
  section: NavSectionId;
  description: string;
}

export type NavSectionId =
  | "main"
  | "operations"
  | "insights"
  | "administration";

export interface NavSection {
  id: NavSectionId;
  title: string;
  items: readonly NavItem[];
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}
