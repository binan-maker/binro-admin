"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  LifeBuoy,
  Lock,
  MessageSquare,
  Paperclip,
  Send,
} from "lucide-react";
import type { TicketCategory, TicketPriority, TicketStatus } from "@/types";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  PageContainer,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import { useCustomers } from "@/components/customers";
import { EntityActivitySection } from "@/components/activity";
import {
  ALLOWED_TICKET_TRANSITIONS,
  TICKET_CATEGORY_LABELS,
  TICKET_CATEGORY_OPTIONS,
  TICKET_PRIORITY_LABELS,
  TICKET_PRIORITY_OPTIONS,
  TICKET_PRIORITY_VARIANTS,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_VARIANTS,
  cn,
  formatTicketDateTime,
} from "@/lib";

const EVENT_LABELS: Record<string, string> = {
  created: "Ticket Created",
  priority_changed: "Priority Changed",
  status_changed: "Status Updated",
  assigned: "Admin Assigned",
  reassigned: "Admin Reassigned",
  customer_reply: "Customer Reply",
  admin_reply: "Reply",
  internal_note: "Internal Note",
  resolved: "Resolved",
  reopened: "Reopened",
  closed: "Closed",
};

export function TicketDetailView() {
  const params = useParams<{ id: string }>();
  const ticketId = decodeURIComponent(params.id ?? "");

  const {
    getTicketById,
    getCustomerById,
    getPropertyById,
    getActivityLogsByTicketId,
    addTicketMessage,
    changeTicketStatus,
    changeTicketPriority,
    changeTicketCategory,
  } = useCustomers();

  const ticket = getTicketById(ticketId);

  const [composerMode, setComposerMode] = useState<
    "admin_reply" | "internal_note"
  >("admin_reply");
  const [messageText, setMessageText] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [composerError, setComposerError] = useState<string | null>(null);

  const [selectedStatusConfirm, setSelectedStatusConfirm] =
    useState<TicketStatus | null>(null);

  if (!ticket) {
    return (
      <PageContainer className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Support Tickets", href: "/support" },
            { label: "Not Found" },
          ]}
        />
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={LifeBuoy}
            title="Support ticket not found"
            description={`No ticket matches ID "${ticketId}".`}
            action={
              <Link
                href="/support"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground hover:bg-surface-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Support Tickets
              </Link>
            }
          />
        </SurfaceCard>
      </PageContainer>
    );
  }

  const customer = getCustomerById(ticket.customerId);
  const property = ticket.propertyId
    ? getPropertyById(ticket.propertyId)
    : undefined;
  const ticketAuditLogs = getActivityLogsByTicketId(ticket.id);

  const allowedTransitions = ALLOWED_TICKET_TRANSITIONS[ticket.status];

  const handleSendMessage = (event: React.FormEvent) => {
    event.preventDefault();
    setComposerError(null);
    if (!messageText.trim()) {
      setComposerError("Please enter a message before sending.");
      return;
    }

    const res = addTicketMessage({
      ticketId: ticket.id,
      type: composerMode,
      content: messageText,
      attachmentFileName: attachmentName || undefined,
    });

    if (!res.ok) {
      setComposerError(res.error ?? "Unable to save message.");
      return;
    }

    setMessageText("");
    setAttachmentName("");
  };

  const getTransitionLabel = (nextStatus: TicketStatus) => {
    if (
      (ticket.status === "resolved" || ticket.status === "closed") &&
      nextStatus === "open"
    ) {
      return "Reopen as Open";
    }
    return `Mark ${TICKET_STATUS_LABELS[nextStatus]}`;
  };

  return (
    <PageContainer className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Support Tickets", href: "/support" },
            { label: ticket.id },
          ]}
        />
        <Link
          href="/support"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Support Tickets
        </Link>
      </div>

      {/* Header */}
      <SurfaceCard className="bg-surface p-5 sm:p-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-brand">
              {ticket.id}
            </span>
            <StatusTag variant={TICKET_STATUS_VARIANTS[ticket.status]}>
              {TICKET_STATUS_LABELS[ticket.status]}
            </StatusTag>
            <StatusTag variant={TICKET_PRIORITY_VARIANTS[ticket.priority]}>
              Priority: {TICKET_PRIORITY_LABELS[ticket.priority]}
            </StatusTag>
            <StatusTag>{TICKET_CATEGORY_LABELS[ticket.category]}</StatusTag>
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {ticket.subject}
          </h1>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
            <span>Created {formatTicketDateTime(ticket.createdAt)}</span>
            <span>Updated {formatTicketDateTime(ticket.updatedAt)}</span>
            {ticket.resolvedAt ? (
              <span>Resolved {formatTicketDateTime(ticket.resolvedAt)}</span>
            ) : null}
            {ticket.closedAt ? (
              <span>Closed {formatTicketDateTime(ticket.closedAt)}</span>
            ) : null}
          </div>
        </div>
      </SurfaceCard>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left Main Column */}
        <div className="space-y-4 lg:col-span-2">
          {/* Original Description */}
          <SurfaceCard className="space-y-2 bg-surface">
            <h2 className="text-sm font-semibold text-foreground">
              Ticket Description
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {ticket.description}
            </p>
          </SurfaceCard>

          {/* Conversation History */}
          <SurfaceCard padded={false} className="overflow-hidden bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <MessageSquare
                  className="h-4 w-4 text-brand"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-semibold text-foreground">
                  Conversation History ({ticket.messages.length})
                </h2>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Simulated thread · Customer replies &amp; internal notes kept
                separate
              </span>
            </div>

            {ticket.messages.length === 0 ? (
              <div className="px-5 py-6 text-xs text-muted-foreground">
                No replies or internal notes added yet.
              </div>
            ) : (
              <ul className="space-y-3 p-5">
                {ticket.messages.map((msg) => {
                  const isInternal = msg.type === "internal_note";
                  const isCustomer = msg.senderType === "customer";

                  return (
                    <li
                      key={msg.id}
                      className={cn(
                        "rounded-lg border p-4 text-sm",
                        isInternal
                          ? "border-dashed border-warning/40 bg-warning/5"
                          : isCustomer
                            ? "border-border bg-surface"
                            : "border-brand-border border-l-4 border-l-brand bg-surface",
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {msg.senderName}
                          </span>
                          {isInternal ? (
                            <StatusTag variant="warning">
                              <Lock className="mr-1 h-3 w-3" aria-hidden="true" />
                              Internal Note — Hidden from customer
                            </StatusTag>
                          ) : isCustomer ? (
                            <StatusTag variant="neutral">Customer</StatusTag>
                          ) : (
                            <StatusTag variant="brand">
                              Admin Reply (Customer-facing)
                            </StatusTag>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-subtle-foreground">
                          {formatTicketDateTime(msg.createdAt)}
                        </span>
                      </div>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                        {msg.content}
                      </p>

                      {msg.attachment ? (
                        <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                          <Paperclip className="h-3 w-3" aria-hidden="true" />
                          <span>{msg.attachment.fileName}</span>
                          <span className="text-subtle-foreground">
                            ({msg.attachment.fileSizeLabel})
                          </span>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Reply Composer */}
            <form
              onSubmit={handleSendMessage}
              className="space-y-3 border-t border-border bg-surface p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-border bg-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setComposerMode("admin_reply");
                      setComposerError(null);
                    }}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                      composerMode === "admin_reply"
                        ? "bg-brand text-white"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Reply to Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setComposerMode("internal_note");
                      setComposerError(null);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                      composerMode === "internal_note"
                        ? "bg-warning/15 text-warning"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Internal Note
                  </button>
                </div>

                <span className="text-[11px] text-muted-foreground">
                  {composerMode === "internal_note"
                    ? "Visible only to internal admins."
                    : "Saved to ticket thread."}
                </span>
              </div>

              <textarea
                rows={3}
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                  setComposerError(null);
                }}
                placeholder={
                  composerMode === "internal_note"
                    ? "Write an internal admin note (never shown to the customer)..."
                    : "Write a customer-facing reply (simulated locally)..."
                }
                aria-label={
                  composerMode === "internal_note"
                    ? "Internal note message"
                    : "Reply to customer message"
                }
                className={cn(
                  "w-full rounded-lg border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:outline-none focus-visible:ring-2",
                  composerMode === "internal_note"
                    ? "border-warning/40 focus-visible:border-warning focus-visible:ring-warning/20"
                    : "border-border focus-visible:border-brand focus-visible:ring-brand/20",
                )}
              />

              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="w-full sm:max-w-xs">
                  <Input
                    label="Attachment Placeholder (Optional)"
                    placeholder="e.g. guide-screenshot.png"
                    value={attachmentName}
                    onChange={(e) => setAttachmentName(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  variant={composerMode === "internal_note" ? "outline" : "primary"}
                  size="sm"
                >
                  {composerMode === "internal_note" ? (
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {composerMode === "internal_note"
                    ? "Save Internal Note"
                    : "Add Reply"}
                </Button>
              </div>

              {composerError ? (
                <p className="text-xs text-error" role="alert">
                  {composerError}
                </p>
              ) : null}
            </form>
          </SurfaceCard>

          {/* Activity History Timeline */}
          <SurfaceCard padded={false} className="overflow-hidden bg-surface">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold text-foreground">
                Activity History ({ticket.activityHistory.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                Preserved audit log of all status, priority, assignment, and
                conversation events.
              </p>
            </div>
            <ul className="divide-y divide-border">
              {[...ticket.activityHistory].reverse().map((act) => (
                <li
                  key={act.id}
                  className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        {EVENT_LABELS[act.event] ?? act.event}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        by {act.actor}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {act.description}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-subtle-foreground">
                    {formatTicketDateTime(act.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          </SurfaceCard>

          <EntityActivitySection
            title="Related Audit Log Entries"
            subtitle="Unified Activity Logs entries linked to this support ticket."
            logs={ticketAuditLogs}
            viewAllHref={`/activity-logs?ticket=${encodeURIComponent(ticket.id)}`}
            emptyTitle="No centralized audit entries yet"
            emptyDescription="Creating, assigning, prioritizing, or changing status on this ticket logs an entry here automatically."
          />
        </div>

        {/* Right Controls Sidebar */}
        <div className="space-y-4">
          {/* Status Workflow Controls */}
          <SurfaceCard className="space-y-3 bg-surface">
            <h2 className="text-sm font-semibold text-foreground">
              Ticket Status Workflow
            </h2>
            <p className="text-xs text-muted-foreground">
              Current status:{" "}
              <strong className="text-foreground">
                {TICKET_STATUS_LABELS[ticket.status]}
              </strong>
            </p>
            <div className="flex flex-col gap-2">
              {allowedTransitions.map((nextStatus) => (
                <Button
                  key={nextStatus}
                  variant={
                    nextStatus === "resolved"
                      ? "primary"
                      : nextStatus === "closed"
                        ? "outline"
                        : "outline"
                  }
                  size="sm"
                  onClick={() => setSelectedStatusConfirm(nextStatus)}
                  className="w-full justify-center"
                >
                  {getTransitionLabel(nextStatus)}
                </Button>
              ))}
            </div>
          </SurfaceCard>

          {/* Priority & Category Controls */}
          <SurfaceCard className="space-y-4 bg-surface">
            <h2 className="text-sm font-semibold text-foreground">
              Classification
            </h2>
            <Select
              label="Priority"
              value={ticket.priority}
              onChange={(e) =>
                changeTicketPriority(
                  ticket.id,
                  e.target.value as TicketPriority,
                )
              }
              options={TICKET_PRIORITY_OPTIONS}
            />
            <Select
              label="Category"
              value={ticket.category}
              onChange={(e) =>
                changeTicketCategory(
                  ticket.id,
                  e.target.value as TicketCategory,
                )
              }
              options={TICKET_CATEGORY_OPTIONS}
            />
          </SurfaceCard>

          {/* Customer & Property Context */}
          <SurfaceCard className="space-y-3 bg-surface">
            <h2 className="text-sm font-semibold text-foreground">
              Customer &amp; Property
            </h2>
            {customer ? (
              <div className="space-y-1.5 text-xs">
                <p className="text-sm font-medium text-foreground">
                  {customer.ownerName}
                </p>
                <p className="text-muted-foreground">{customer.businessName}</p>
                <p className="font-mono text-muted-foreground">
                  {customer.phone} · {customer.email}
                </p>
                <Link
                  href={`/customers/${customer.id}?tab=support`}
                  className="inline-flex items-center gap-1 pt-1 font-medium text-brand hover:underline"
                >
                  Open Customer Support Tab
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{ticket.customerId}</p>
            )}

            {property ? (
              <div className="space-y-1 border-t border-border pt-3 text-xs">
                <p className="text-[11px] text-muted-foreground">
                  Related Property
                </p>
                <p className="font-medium text-foreground">{property.name}</p>
                <Link
                  href={`/properties/${property.id}`}
                  className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
                >
                  View Property
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </SurfaceCard>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(selectedStatusConfirm)}
        title={`Change ticket status to ${selectedStatusConfirm ? TICKET_STATUS_LABELS[selectedStatusConfirm] : ""}?`}
        description="This update will be recorded permanently in the ticket activity timeline. All prior history remains preserved."
        confirmLabel="Confirm Status Change"
        onConfirm={() => {
          if (selectedStatusConfirm) {
            changeTicketStatus(ticket.id, selectedStatusConfirm);
          }
        }}
        onClose={() => setSelectedStatusConfirm(null)}
      />
    </PageContainer>
  );
}
