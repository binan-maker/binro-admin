import type { NavItem, NavSection } from "@/types";

export const NAV_SECTIONS: readonly NavSection[] = [
  {
    id: "main",
    title: "Main",
    items: [
      {
        id: "overview",
        label: "Overview",
        href: "/",
        section: "main",
        description: "Monitor and manage the BinRo PG platform.",
      },
      {
        id: "customers",
        label: "Customers",
        href: "/customers",
        section: "main",
        description: "Manage PG business customers, profiles, and account status.",
      },
      {
        id: "properties",
        label: "Properties",
        href: "/properties",
        section: "main",
        description: "Oversee registered PG buildings, locations, and capacity.",
      },
      {
        id: "rooms-beds",
        label: "Rooms & Beds",
        href: "/rooms-beds",
        section: "main",
        description: "Organize floor layouts, room categories, and bed allocations.",
      },
      {
        id: "tenants",
        label: "Tenants",
        href: "/tenants",
        section: "main",
        description: "Review tenant records, stays, and bulk onboarding batches.",
      },
    ],
  },
  {
    id: "operations",
    title: "Operations",
    items: [
      {
        id: "onboarding",
        label: "Onboarding",
        href: "/onboarding",
        section: "operations",
        description: "Track guided setup and verification for new PG operators.",
      },
      {
        id: "subscriptions",
        label: "Subscriptions",
        href: "/subscriptions",
        section: "operations",
        description: "Manage subscription plans, renewals, and lifecycle states.",
      },
      {
        id: "payments",
        label: "Payments & Revenue",
        href: "/payments",
        section: "operations",
        description: "Review invoices, payouts, verification queues, and revenue.",
      },
      {
        id: "support",
        label: "Support Tickets",
        href: "/support",
        section: "operations",
        description: "Coordinate customer issues, assignments, and resolutions.",
      },
    ],
  },
  {
    id: "insights",
    title: "Insights",
    items: [
      {
        id: "analytics",
        label: "Reports & Analytics",
        href: "/analytics",
        section: "insights",
        description: "Analyze occupancy trends, retention, and platform growth.",
      },
    ],
  },
  {
    id: "administration",
    title: "Administration",
    items: [
      {
        id: "admin-users",
        label: "Admin Users & Roles",
        href: "/admin-users",
        section: "administration",
        description: "Configure internal team access, roles, and permissions.",
      },
      {
        id: "activity-logs",
        label: "Activity Logs",
        href: "/activity-logs",
        section: "administration",
        description: "Inspect audit trails of administrative actions and updates.",
      },
      {
        id: "settings",
        label: "Settings",
        href: "/settings",
        section: "administration",
        description: "Manage platform configuration, preferences, and integrations.",
      },
    ],
  },
] as const;

export const ALL_NAV_ITEMS: readonly NavItem[] = NAV_SECTIONS.flatMap(
  (section) => section.items,
);

export function getNavItemByPath(pathname: string): NavItem | undefined {
  if (pathname === "/") {
    return ALL_NAV_ITEMS.find((item) => item.href === "/");
  }
  return ALL_NAV_ITEMS.find(
    (item) => item.href !== "/" && pathname.startsWith(item.href),
  );
}

export function getSectionTitle(sectionId: NavSection["id"]): string {
  return NAV_SECTIONS.find((section) => section.id === sectionId)?.title ?? "";
}
