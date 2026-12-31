"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { TicketCategory, TicketPriority } from "@/types";
import { Button, Input, Select } from "@/components/ui";
import { useCustomers } from "@/components/customers";
import { TICKET_CATEGORY_OPTIONS, TICKET_PRIORITY_OPTIONS } from "@/lib";

interface CreateTicketModalProps {
  open: boolean;
  defaultCustomerId?: string;
  onClose: () => void;
  onCreated?: (ticketId: string) => void;
}

export function CreateTicketModal({
  open,
  defaultCustomerId = "",
  onClose,
  onCreated,
}: CreateTicketModalProps) {
  if (!open) return null;
  return (
    <CreateTicketModalBody
      key={defaultCustomerId}
      defaultCustomerId={defaultCustomerId}
      onClose={onClose}
      onCreated={onCreated}
    />
  );
}

function CreateTicketModalBody({
  defaultCustomerId,
  onClose,
  onCreated,
}: Omit<CreateTicketModalProps, "open">) {
  const {
    customers,
    propertyRecords,
    supportAdmins,
    createSupportTicket,
    canDo,
  } = useCustomers();
  const canAssignTicket = canDo("support", "assign");

  const [customerId, setCustomerId] = useState(defaultCustomerId);
  const [propertyId, setPropertyId] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TicketCategory>("technical_issue");
  const [priority, setPriority] = useState<TicketPriority>("medium");
  const [assignedAdminId, setAssignedAdminId] = useState("");
  const [initialInternalNote, setInitialInternalNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const customerProperties = customerId
    ? propertyRecords.filter((p) => p.customerId === customerId)
    : [];

  const handleCustomerChange = (nextCustomerId: string) => {
    setCustomerId(nextCustomerId);
    setPropertyId("");
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!customerId) {
      setError("Please select an existing customer.");
      return;
    }
    if (!subject.trim()) {
      setError("Ticket subject is required.");
      return;
    }
    if (!description.trim()) {
      setError("Please enter a detailed ticket description.");
      return;
    }

    const res = createSupportTicket({
      customerId,
      propertyId: propertyId || null,
      subject,
      description,
      category,
      priority,
      assignedAdminId: assignedAdminId || null,
      initialInternalNote: initialInternalNote || undefined,
    });

    if (!res.ok || !res.data) {
      setError(res.error ?? "Unable to create ticket.");
      return;
    }

    onCreated?.(res.data.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-ticket-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 my-8 w-full max-w-2xl rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]">
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <h2
              id="create-ticket-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Create Support Ticket
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Log a new internal support request for an existing BinRo customer.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-subtle-foreground hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Customer *"
              value={customerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              options={[
                { value: "", label: "Select existing customer..." },
                ...customers.map((c) => ({
                  value: c.id,
                  label: `${c.ownerName} — ${c.businessName}`,
                })),
              ]}
              required
            />

            <Select
              label="Related Property (Optional)"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              disabled={!customerId}
              options={[
                {
                  value: "",
                  label: !customerId
                    ? "Select customer first"
                    : customerProperties.length === 0
                      ? "No properties linked"
                      : "Not property-specific",
                },
                ...customerProperties.map((p) => ({
                  value: p.id,
                  label: `${p.id} · ${p.name}`,
                })),
              ]}
            />
          </div>

          <Input
            label="Subject *"
            placeholder="Brief summary of the customer issue"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setError(null);
            }}
            required
          />

          <div className="space-y-1.5">
            <label
              htmlFor="ticket-description"
              className="block text-sm font-medium text-foreground"
            >
              Description *
            </label>
            <textarea
              id="ticket-description"
              rows={3}
              required
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError(null);
              }}
              placeholder="Provide detailed context, steps to reproduce, or customer request..."
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TicketCategory)}
              options={TICKET_CATEGORY_OPTIONS}
            />
            <Select
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              options={TICKET_PRIORITY_OPTIONS}
            />
            <Select
              label="Assign Admin (Optional)"
              value={assignedAdminId}
              disabled={!canAssignTicket}
              helperText={
                !canAssignTicket
                  ? "Your current role cannot assign tickets."
                  : undefined
              }
              onChange={(e) => setAssignedAdminId(e.target.value)}
              options={[
                { value: "", label: "Unassigned" },
                ...supportAdmins.map((a) => ({
                  value: a.id,
                  label: `${a.name} (${a.role})`,
                })),
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ticket-initial-note"
              className="block text-sm font-medium text-foreground"
            >
              Initial Internal Note (Optional)
            </label>
            <textarea
              id="ticket-initial-note"
              rows={2}
              value={initialInternalNote}
              onChange={(e) => setInitialInternalNote(e.target.value)}
              placeholder="Admin-only note hidden from customer replies..."
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
            />
          </div>

          {error ? (
            <p
              className="rounded-lg border border-error/30 bg-error/5 px-3 py-2 text-xs text-error"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button variant="outline" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Create Ticket
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
