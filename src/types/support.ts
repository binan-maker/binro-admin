export type TicketStatus =
  | "open"
  | "in_progress"
  | "waiting_for_customer"
  | "resolved"
  | "closed";

export type TicketPriority = "low" | "medium" | "high" | "urgent";

export type TicketCategory =
  | "technical_issue"
  | "login_account"
  | "tenant_management"
  | "property_rooms"
  | "finance_payments"
  | "subscription_billing"
  | "onboarding_assistance"
  | "feature_request"
  | "bug_report"
  | "other";

export interface DemoSupportAdmin {
  id: string;
  name: string;
  role: string;
  initials: string;
}

export interface TicketAttachmentPlaceholder {
  fileName: string;
  fileSizeLabel: string;
  uploadedAt: string; // YYYY-MM-DD HH:mm
}

export type TicketMessageType =
  | "customer_reply"
  | "admin_reply"
  | "internal_note";

export interface TicketMessage {
  id: string;
  ticketId: string;
  type: TicketMessageType;
  senderType: "customer" | "admin";
  senderName: string;
  content: string;
  createdAt: string; // YYYY-MM-DD HH:mm
  attachment: TicketAttachmentPlaceholder | null;
}

export interface TicketAssignmentEntry {
  id: string;
  fromAdminId: string | null;
  toAdminId: string | null;
  assignedBy: string;
  timestamp: string; // YYYY-MM-DD HH:mm
  note: string;
}

export type TicketActivityEventType =
  | "created"
  | "priority_changed"
  | "status_changed"
  | "assigned"
  | "reassigned"
  | "customer_reply"
  | "admin_reply"
  | "internal_note"
  | "resolved"
  | "reopened"
  | "closed";

export interface TicketActivityEntry {
  id: string;
  event: TicketActivityEventType;
  description: string;
  actor: string;
  timestamp: string; // YYYY-MM-DD HH:mm
}

export interface SupportTicket {
  id: string;
  subject: string;
  description: string;
  customerId: string;
  propertyId: string | null;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assignedAdminId: string | null;
  messages: readonly TicketMessage[];
  assignmentHistory: readonly TicketAssignmentEntry[];
  activityHistory: readonly TicketActivityEntry[];
  createdAt: string; // YYYY-MM-DD HH:mm
  updatedAt: string; // YYYY-MM-DD HH:mm
  resolvedAt: string | null;
  closedAt: string | null;
}

export interface CreateTicketInput {
  customerId: string;
  propertyId: string | null;
  subject: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  assignedAdminId: string | null;
  initialInternalNote?: string;
}

export interface AddTicketMessageInput {
  ticketId: string;
  type: "admin_reply" | "internal_note";
  content: string;
  attachmentFileName?: string;
}

export interface SupportTicketsSummary {
  total: number;
  open: number;
  inProgress: number;
  waitingForCustomer: number;
  resolved: number;
  closed: number;
  activeOpen: number; // open + in_progress + waiting_for_customer (never resolved/closed)
  highPriorityActive: number; // high + urgent among active tickets
}

export type TicketSortField =
  | "id"
  | "subject"
  | "customer"
  | "business"
  | "category"
  | "priority"
  | "assigned"
  | "createdAt"
  | "updatedAt"
  | "status";
