import type { StatusTagVariant } from "@/components/ui";
import type {
  SupportTicket,
  SupportTicketsSummary,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/types";

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  waiting_for_customer: "Waiting for Customer",
  resolved: "Resolved",
  closed: "Closed",
};

export const TICKET_STATUS_VARIANTS: Record<TicketStatus, StatusTagVariant> = {
  open: "brand",
  in_progress: "warning",
  waiting_for_customer: "neutral",
  resolved: "success",
  closed: "neutral",
};

export const TICKET_STATUS_OPTIONS = (
  Object.keys(TICKET_STATUS_LABELS) as TicketStatus[]
).map((value) => ({
  value,
  label: TICKET_STATUS_LABELS[value],
}));

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const TICKET_PRIORITY_VARIANTS: Record<TicketPriority, StatusTagVariant> = {
  low: "neutral",
  medium: "brand",
  high: "warning",
  urgent: "error",
};

export const TICKET_PRIORITY_OPTIONS = (
  Object.keys(TICKET_PRIORITY_LABELS) as TicketPriority[]
).map((value) => ({
  value,
  label: TICKET_PRIORITY_LABELS[value],
}));

export const TICKET_PRIORITY_WEIGHT: Record<TicketPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  technical_issue: "Technical Issue",
  login_account: "Login & Account",
  tenant_management: "Tenant Management",
  property_rooms: "Property & Rooms",
  finance_payments: "Finance & Payments",
  subscription_billing: "Subscription & Billing",
  onboarding_assistance: "Onboarding Assistance",
  feature_request: "Feature Request",
  bug_report: "Bug Report",
  other: "Other",
};

export const TICKET_CATEGORY_OPTIONS = (
  Object.keys(TICKET_CATEGORY_LABELS) as TicketCategory[]
).map((value) => ({
  value,
  label: TICKET_CATEGORY_LABELS[value],
}));

/**
 * Enforced ticket status workflow:
 * - Open -> In Progress | Resolved
 * - In Progress -> Waiting for Customer | Resolved
 * - Waiting for Customer -> In Progress
 * - Resolved -> Closed | Open (reopen)
 * - Closed -> Open (reopen)
 */
export const ALLOWED_TICKET_TRANSITIONS: Record<
  TicketStatus,
  readonly TicketStatus[]
> = {
  open: ["in_progress", "resolved"],
  in_progress: ["waiting_for_customer", "resolved"],
  waiting_for_customer: ["in_progress"],
  resolved: ["closed", "open"],
  closed: ["open"],
};

export function isActiveOpenTicket(status: TicketStatus): boolean {
  return (
    status === "open" ||
    status === "in_progress" ||
    status === "waiting_for_customer"
  );
}

export function isHighPriorityTicket(priority: TicketPriority): boolean {
  return priority === "high" || priority === "urgent";
}

export function computeSupportTicketsSummary(
  tickets: readonly SupportTicket[],
): SupportTicketsSummary {
  let open = 0;
  let inProgress = 0;
  let waitingForCustomer = 0;
  let resolved = 0;
  let closed = 0;
  let highPriorityActive = 0;

  for (const ticket of tickets) {
    if (ticket.status === "open") open += 1;
    else if (ticket.status === "in_progress") inProgress += 1;
    else if (ticket.status === "waiting_for_customer") waitingForCustomer += 1;
    else if (ticket.status === "resolved") resolved += 1;
    else if (ticket.status === "closed") closed += 1;

    if (isActiveOpenTicket(ticket.status) && isHighPriorityTicket(ticket.priority)) {
      highPriorityActive += 1;
    }
  }

  return {
    total: tickets.length,
    open,
    inProgress,
    waitingForCustomer,
    resolved,
    closed,
    activeOpen: open + inProgress + waitingForCustomer,
    highPriorityActive,
  };
}

export function getNowTimestamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

export function formatTicketDateTime(value: string): string {
  if (!value) return "—";
  const [datePart, timePart] = value.split(" ");
  if (!datePart) return value;
  const [y, m, d] = datePart.split("-").map(Number);
  if (!y || !m || !d) return value;
  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
  return timePart ? `${formattedDate}, ${timePart}` : formattedDate;
}
