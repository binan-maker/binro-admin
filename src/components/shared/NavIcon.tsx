import {
  BarChart3,
  BedDouble,
  Building2,
  CreditCard,
  Home,
  LayoutDashboard,
  LifeBuoy,
  Receipt,
  ScrollText,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { NavIconKey } from "@/types";

const NAV_ICON_MAP: Record<NavIconKey, LucideIcon> = {
  overview: LayoutDashboard,
  customers: Building2,
  properties: Home,
  "rooms-beds": BedDouble,
  tenants: Users,
  onboarding: UserPlus,
  subscriptions: CreditCard,
  payments: Receipt,
  support: LifeBuoy,
  analytics: BarChart3,
  "admin-users": ShieldCheck,
  "activity-logs": ScrollText,
  settings: Settings,
};

interface NavIconProps {
  name: NavIconKey;
  className?: string;
  strokeWidth?: number;
}

export function NavIcon({
  name,
  className = "h-[18px] w-[18px]",
  strokeWidth = 1.75,
}: NavIconProps) {
  const Icon = NAV_ICON_MAP[name];
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

export { NAV_ICON_MAP };
