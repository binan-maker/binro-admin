import type { ModuleDefinition } from "@/types";

export const PLANNED_MODULES: readonly ModuleDefinition[] = [
  {
    key: "customers",
    title: "Customers & Accounts",
    description: "PG business accounts, profiles, and lifecycle management.",
    routeHint: "/customers",
    status: "planned",
  },
  {
    key: "properties",
    title: "Properties, Rooms & Beds",
    description: "Inventory structure spanning buildings, floors, rooms, and beds.",
    routeHint: "/properties",
    status: "planned",
  },
  {
    key: "tenants",
    title: "Tenants & Bulk Onboarding",
    description: "Tenant records, allocations, and batch import workflows.",
    routeHint: "/tenants",
    status: "planned",
  },
  {
    key: "onboarding",
    title: "Customer Onboarding",
    description: "Guided activation steps for new PG operator accounts.",
    routeHint: "/onboarding",
    status: "planned",
  },
  {
    key: "subscriptions",
    title: "Subscriptions & Payments",
    description: "Plan tiers, billing status, invoices, and payment history.",
    routeHint: "/subscriptions",
    status: "planned",
  },
  {
    key: "support",
    title: "Support Tickets",
    description: "Centralized issue tracking, assignment, and resolution logs.",
    routeHint: "/support",
    status: "planned",
  },
  {
    key: "analytics",
    title: "Business Analytics",
    description: "Occupancy, retention, and revenue reporting across operators.",
    routeHint: "/analytics",
    status: "planned",
  },
  {
    key: "access",
    title: "Admin Users & Activity Logs",
    description: "Role-based permissions, team members, and audit trails.",
    routeHint: "/admin",
    status: "planned",
  },
] as const;
