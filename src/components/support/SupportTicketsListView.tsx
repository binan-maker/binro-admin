"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Info,
  LifeBuoy,
  Plus,
} from "lucide-react";
import type {
  SortDirection,
  TicketCategory,
  TicketPriority,
  TicketSortField,
  TicketStatus,
} from "@/types";
import {
  Button,
  EmptyState,
  Input,
  PageContainer,
  SearchInput,
  SectionHeading,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import { useCustomers } from "@/components/customers";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_CATEGORY_OPTIONS,
  TICKET_PRIORITY_LABELS,
  TICKET_PRIORITY_OPTIONS,
  TICKET_PRIORITY_VARIANTS,
  TICKET_PRIORITY_WEIGHT,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_OPTIONS,
  TICKET_STATUS_VARIANTS,
  computeSupportTicketsSummary,
  formatShortDate,
} from "@/lib";
import { CreateTicketModal } from "./CreateTicketModal";
import { SupportSummaryCards } from "./SupportSummaryCards";

const PAGE_SIZE = 10;

function SortIcon({
  field,
  activeField,
  direction,
}: {
  field: TicketSortField;
  activeField: TicketSortField;
  direction: SortDirection;
}) {
  if (field !== activeField) {
    return (
      <ArrowUpDown
        className="h-3.5 w-3.5 text-subtle-foreground"
        aria-hidden="true"
      />
    );
  }
  return direction === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
  );
}

export function SupportTicketsListView() {
  const searchParams = useSearchParams();
  const initialCreateOpen = searchParams.get("create") === "1";
  const presetCustomerId = searchParams.get("customer") ?? "";

  const { customers, propertyRecords, supportTickets, supportAdmins } =
    useCustomers();

  const [createOpen, setCreateOpen] = useState(initialCreateOpen);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TicketStatus>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | TicketPriority>(
    "all",
  );
  const [categoryFilter, setCategoryFilter] = useState<"all" | TicketCategory>(
    "all",
  );
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortField, setSortField] = useState<TicketSortField>("updatedAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);

  const summary = computeSupportTicketsSummary(supportTickets);
  const customerMap = new Map(customers.map((c) => [c.id, c]));
  const propertyMap = new Map(propertyRecords.map((p) => [p.id, p]));
  const adminMap = new Map(supportAdmins.map((a) => [a.id, a]));

  const filtered = supportTickets.filter((ticket) => {
    const customer = customerMap.get(ticket.customerId);
    const createdDate = ticket.createdAt.slice(0, 10);

    if (statusFilter !== "all" && ticket.status !== statusFilter) return false;
    if (priorityFilter !== "all" && ticket.priority !== priorityFilter)
      return false;
    if (categoryFilter !== "all" && ticket.category !== categoryFilter)
      return false;
    if (assigneeFilter === "unassigned" && ticket.assignedAdminId !== null)
      return false;
    if (
      assigneeFilter !== "all" &&
      assigneeFilter !== "unassigned" &&
      ticket.assignedAdminId !== assigneeFilter
    ) {
      return false;
    }
    if (dateFrom && createdDate < dateFrom) return false;
    if (dateTo && createdDate > dateTo) return false;

    const q = search.trim().toLowerCase();
    if (q) {
      const hay = [
        ticket.id,
        ticket.subject,
        customer?.ownerName ?? "",
        customer?.businessName ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const ca = customerMap.get(a.customerId);
    const cb = customerMap.get(b.customerId);
    const aa = a.assignedAdminId ? adminMap.get(a.assignedAdminId)?.name ?? "" : "";
    const ab = b.assignedAdminId ? adminMap.get(b.assignedAdminId)?.name ?? "" : "";
    let cmp = 0;

    switch (sortField) {
      case "id":
        cmp = a.id.localeCompare(b.id);
        break;
      case "subject":
        cmp = a.subject.localeCompare(b.subject);
        break;
      case "customer":
        cmp = (ca?.ownerName ?? "").localeCompare(cb?.ownerName ?? "");
        break;
      case "business":
        cmp = (ca?.businessName ?? "").localeCompare(cb?.businessName ?? "");
        break;
      case "category":
        cmp = TICKET_CATEGORY_LABELS[a.category].localeCompare(
          TICKET_CATEGORY_LABELS[b.category],
        );
        break;
      case "priority":
        cmp =
          TICKET_PRIORITY_WEIGHT[a.priority] -
          TICKET_PRIORITY_WEIGHT[b.priority];
        break;
      case "assigned":
        cmp = aa.localeCompare(ab);
        break;
      case "createdAt":
        cmp = a.createdAt.localeCompare(b.createdAt);
        break;
      case "status":
        cmp = a.status.localeCompare(b.status);
        break;
      case "updatedAt":
      default:
        cmp = a.updatedAt.localeCompare(b.updatedAt);
        break;
    }

    return sortDirection === "asc" ? cmp : -cmp;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = sorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasFilters = Boolean(
    search.trim() ||
      statusFilter !== "all" ||
      priorityFilter !== "all" ||
      categoryFilter !== "all" ||
      assigneeFilter !== "all" ||
      dateFrom ||
      dateTo,
  );

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setCategoryFilter("all");
    setAssigneeFilter("all");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const handleSort = (field: TicketSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(
        field === "updatedAt" || field === "createdAt" || field === "priority"
          ? "desc"
          : "asc",
      );
    }
    setPage(1);
  };

  return (
    <PageContainer className="space-y-6">
      <SectionHeading
        as="h1"
        title="Support Tickets"
        description="Triage, assign, track, and resolve customer support requests for BinRo PG owners."
        action={
          <Button
            variant="primary"
            size="md"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Ticket
          </Button>
        }
      />

      <SurfaceCard className="flex items-start gap-2.5 bg-surface px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <span>
          Internal admin support workspace using simulated demo data only. No
          email, WhatsApp, push notifications, or customer support portal are
          connected. Internal notes stay strictly separated from customer-facing
          replies.
        </span>
      </SurfaceCard>

      <SupportSummaryCards summary={summary} />

      {/* Filters */}
      <SurfaceCard className="space-y-3 bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <SearchInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ticket ID, subject, customer, or business name..."
              aria-label="Search support tickets"
            />
          </div>

          <Select
            aria-label="Filter by ticket status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | TicketStatus);
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Statuses" },
              ...TICKET_STATUS_OPTIONS,
            ]}
          />

          <Select
            aria-label="Filter by ticket priority"
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value as "all" | TicketPriority);
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Priorities" },
              ...TICKET_PRIORITY_OPTIONS,
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as "all" | TicketCategory);
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Categories" },
              ...TICKET_CATEGORY_OPTIONS,
            ]}
          />

          <Select
            aria-label="Filter by assigned admin"
            value={assigneeFilter}
            onChange={(e) => {
              setAssigneeFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Assignees" },
              { value: "unassigned", label: "Unassigned" },
              ...supportAdmins.map((a) => ({ value: a.id, label: a.name })),
            ]}
          />

          <Input
            type="date"
            aria-label="Created date from"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
          />

          <Input
            type="date"
            aria-label="Created date to"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
          />

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <span className="text-xs text-muted-foreground tabular-nums">
              {sorted.length} ticket{sorted.length === 1 ? "" : "s"}
            </span>
            {hasFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear
              </Button>
            ) : null}
          </div>
        </div>
      </SurfaceCard>

      {/* Tickets Table & Mobile Cards */}
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        {sorted.length === 0 ? (
          <EmptyState
            icon={LifeBuoy}
            title="No matching support tickets"
            description="Adjust your filters or create a new ticket for an existing customer."
            action={
              hasFilters ? (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setCreateOpen(true)}
                >
                  Create Ticket
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[1220px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface font-medium text-muted-foreground">
                    {(
                      [
                        ["id", "Ticket ID"],
                        ["subject", "Subject"],
                        ["customer", "Customer"],
                        ["business", "Business Name"],
                      ] as const
                    ).map(([field, label]) => (
                      <th key={field} className="px-3.5 py-3">
                        <button
                          type="button"
                          onClick={() => handleSort(field)}
                          className="inline-flex items-center gap-1 hover:text-foreground"
                        >
                          {label}
                          <SortIcon
                            field={field}
                            activeField={sortField}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                    ))}
                    <th className="px-3.5 py-3">Property</th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("category")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Category
                        <SortIcon
                          field="category"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("priority")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Priority
                        <SortIcon
                          field="priority"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("assigned")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Assigned Admin
                        <SortIcon
                          field="assigned"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("createdAt")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Created
                        <SortIcon
                          field="createdAt"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("updatedAt")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Last Updated
                        <SortIcon
                          field="updatedAt"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("status")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Status
                        <SortIcon
                          field="status"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="px-3.5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pageItems.map((ticket) => {
                    const customer = customerMap.get(ticket.customerId);
                    const property = ticket.propertyId
                      ? propertyMap.get(ticket.propertyId)
                      : undefined;
                    const assignee = ticket.assignedAdminId
                      ? adminMap.get(ticket.assignedAdminId)
                      : undefined;

                    return (
                      <tr
                        key={ticket.id}
                        className="bg-surface transition-colors hover:bg-surface-muted/60"
                      >
                        <td className="px-3.5 py-3 font-mono font-medium text-brand">
                          <Link
                            href={`/support/${ticket.id}`}
                            className="hover:underline"
                          >
                            {ticket.id}
                          </Link>
                        </td>
                        <td className="max-w-[210px] px-3.5 py-3">
                          <Link
                            href={`/support/${ticket.id}`}
                            className="line-clamp-2 font-medium text-foreground hover:text-brand hover:underline"
                          >
                            {ticket.subject}
                          </Link>
                        </td>
                        <td className="px-3.5 py-3 text-foreground">
                          {customer ? (
                            <Link
                              href={`/customers/${customer.id}?tab=support`}
                              className="hover:text-brand hover:underline"
                            >
                              {customer.ownerName}
                            </Link>
                          ) : (
                            ticket.customerId
                          )}
                        </td>
                        <td className="px-3.5 py-3 text-muted-foreground">
                          {customer?.businessName ?? "—"}
                        </td>
                        <td className="px-3.5 py-3 text-muted-foreground">
                          {property ? (
                            <Link
                              href={`/properties/${property.id}`}
                              className="hover:text-brand hover:underline"
                            >
                              {property.name}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-3.5 py-3 text-muted-foreground">
                          {TICKET_CATEGORY_LABELS[ticket.category]}
                        </td>
                        <td className="px-3.5 py-3">
                          <StatusTag
                            variant={TICKET_PRIORITY_VARIANTS[ticket.priority]}
                          >
                            {TICKET_PRIORITY_LABELS[ticket.priority]}
                          </StatusTag>
                        </td>
                        <td className="px-3.5 py-3">
                          {assignee ? (
                            <span className="text-foreground">
                              {assignee.name}
                            </span>
                          ) : (
                            <span className="italic text-subtle-foreground">
                              Unassigned
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 font-mono text-muted-foreground">
                          {formatShortDate(ticket.createdAt.slice(0, 10))}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 font-mono text-muted-foreground">
                          {formatShortDate(ticket.updatedAt.slice(0, 10))}
                        </td>
                        <td className="px-3.5 py-3">
                          <StatusTag
                            variant={TICKET_STATUS_VARIANTS[ticket.status]}
                          >
                            {TICKET_STATUS_LABELS[ticket.status]}
                          </StatusTag>
                        </td>
                        <td className="px-3.5 py-3 text-right">
                          <Link
                            href={`/support/${ticket.id}`}
                            className="inline-flex h-7 items-center rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-foreground hover:bg-surface-muted hover:text-brand"
                          >
                            Open
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Tablet & Mobile Cards */}
            <div className="divide-y divide-border xl:hidden">
              {pageItems.map((ticket) => {
                const customer = customerMap.get(ticket.customerId);
                const property = ticket.propertyId
                  ? propertyMap.get(ticket.propertyId)
                  : undefined;
                const assignee = ticket.assignedAdminId
                  ? adminMap.get(ticket.assignedAdminId)
                  : undefined;

                return (
                  <div key={ticket.id} className="space-y-2.5 bg-surface p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/support/${ticket.id}`}
                          className="font-mono text-xs font-semibold text-brand hover:underline"
                        >
                          {ticket.id}
                        </Link>
                        <p className="mt-0.5 text-sm font-medium text-foreground">
                          {ticket.subject}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {customer?.ownerName ?? ticket.customerId} ·{" "}
                          {customer?.businessName ?? "—"}
                          {property ? ` · ${property.name}` : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusTag
                          variant={TICKET_PRIORITY_VARIANTS[ticket.priority]}
                        >
                          {TICKET_PRIORITY_LABELS[ticket.priority]}
                        </StatusTag>
                        <StatusTag
                          variant={TICKET_STATUS_VARIANTS[ticket.status]}
                        >
                          {TICKET_STATUS_LABELS[ticket.status]}
                        </StatusTag>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>
                        {TICKET_CATEGORY_LABELS[ticket.category]} ·{" "}
                        {assignee ? assignee.name : "Unassigned"} · Updated{" "}
                        {formatShortDate(ticket.updatedAt.slice(0, 10))}
                      </span>
                      <Link
                        href={`/support/${ticket.id}`}
                        className="inline-flex h-8 items-center rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted hover:text-brand"
                      >
                        Open Ticket
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground">
              <span className="tabular-nums">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, sorted.length)} of{" "}
                {sorted.length}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Prev
                </Button>
                <span className="font-mono tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </SurfaceCard>

      <CreateTicketModal
        open={createOpen}
        defaultCustomerId={presetCustomerId}
        onClose={() => setCreateOpen(false)}
      />
    </PageContainer>
  );
}
