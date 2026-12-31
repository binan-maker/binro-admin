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
        description: "Platform overview",
      },
      {
        id: "customers",
        label: "Customers",
        href: "/customers",
        section: "main",
        description: "PG owner accounts",
      },
      {
        id: "properties",
        label: "Properties",
        href: "/properties",
        section: "main",
        description: "Registered buildings",
      },
      {
        id: "rooms-beds",
        label: "Rooms & Beds",
        href: "/rooms-beds",
        section: "main",
        description: "Floors, rooms, and beds",
      },
      {
        id: "tenants",
        label: "Tenants",
        href: "/tenants",
        section: "main",
        description: "Tenant records and imports",
      },
    ],
  },
  {
    id: "operations",
    title: "Operations",
    items: [
      {
        id: "subscriptions",
        label: "Subscriptions",
        href: "/subscriptions",
        section: "operations",
        description: "Plans and renewals",
      },
      {
        id: "payments",
        label: "Payments & Revenue",
        href: "/payments",
        section: "operations",
        description: "Payments and refunds",
      },
      {
        id: "support",
        label: "Support Tickets",
        href: "/support",
        section: "operations",
        description: "Customer support queue",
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
        description: "Performance reports",
      },
    ],
  },
  {
    id: "administration",
    title: "Administration",
    items: [
      {
        id: "activity-logs",
        label: "Activity Logs",
        href: "/activity-logs",
        section: "administration",
        description: "Action history",
      },
      {
        id: "settings",
        label: "Settings",
        href: "/settings",
        section: "administration",
        description: "System configuration",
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
