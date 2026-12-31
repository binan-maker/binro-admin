"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Pencil,
  RotateCcw,
} from "lucide-react";
import {
  Button,
  EmptyState,
  PageContainer,
  SearchInput,
  SectionHeading,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  SETUP_STATUS_FILTER_OPTIONS,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_VARIANTS,
  computeAllCustomerSetupSummaries,
  computeCustomerSummary,
  formatShortDate,
} from "@/lib";
import type {
  Customer,
  CustomerAccountStatus,
  CustomerSortField,
  CustomerSubscriptionStatus,
  SetupStatus,
  SortDirection,
} from "@/types";
import { useCustomers } from "./CustomersProvider";
import { CustomerSummaryCards } from "./CustomerSummaryCards";
import { SetupAttentionCard } from "./SetupAttentionCard";
import { CustomerFormModal } from "./CustomerFormModal";
import {
  CustomerStatusConfirm,
  type PendingStatusChange,
} from "./CustomerStatusConfirm";

const PAGE_SIZE = 8;

const ACCOUNT_FILTER_OPTIONS = [
  { value: "all", label: "Account: All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "suspended", label: "Suspended" },
] as const;

const SUBSCRIPTION_FILTER_OPTIONS = [
  { value: "all", label: "Subscription: All" },
  { value: "active", label: "Active" },
  { value: "expired", label: "Expired" },
  { value: "pending", label: "Pending" },
  { value: "not_assigned", label: "Not Assigned" },
] as const;

type SetupFilterValue = "all" | "incomplete" | SetupStatus;

function isValidSetupFilter(value: string | null): value is SetupFilterValue {
  return (
    value === "incomplete" ||
    value === "property_not_created" ||
    value === "rooms_not_added" ||
    value === "beds_not_configured" ||
    value === "tenants_not_added" ||
    value === "setup_complete"
  );
}

function SortIcon({
  field,
  activeField,
  direction,
}: {
  field: CustomerSortField;
  activeField: CustomerSortField;
  direction: SortDirection;
}) {
  if (activeField !== field) {
    return (
      <ArrowUpDown className="h-3 w-3 text-subtle-foreground" aria-hidden="true" />
    );
  }
  return direction === "asc" ? (
    <ArrowUp className="h-3 w-3 text-brand" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3 w-3 text-brand" aria-hidden="true" />
  );
}

function RowActionMenu({
  customer,
  onEdit,
  onStatusChange,
}: {
  customer: Customer;
  onEdit: (customer: Customer) => void;
  onStatusChange: (pending: PendingStatusChange) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-flex items-center justify-end gap-1">
      <Link
        href={`/customers/${customer.id}`}
        className="inline-flex h-7 items-center rounded-md px-2 text-xs font-medium text-brand transition-colors hover:bg-brand-subtle"
      >
        View
      </Link>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          aria-label={`More actions for ${customer.ownerName}`}
          aria-expanded={open}
          aria-haspopup="menu"
          className="flex h-7 w-7 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>

        {open ? (
          <div
            role="menu"
            className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-xl border border-border bg-surface p-1 shadow-[var(--shadow-popover)]"
          >
            <button
              type="button"
              role="menuitem"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setOpen(false);
                onEdit(customer);
              }}
              className="flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              <Pencil className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              Edit details
            </button>

            <Link
              href={`/customers/${customer.id}?tab=properties`}
              role="menuitem"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setOpen(false)}
              className="flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              <Building2 className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              View properties
            </Link>

            <div className="my-1 h-px bg-border" />

            {customer.accountStatus === "active" ? (
              <>
                <button
                  type="button"
                  role="menuitem"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setOpen(false);
                    onStatusChange({ customer, nextStatus: "inactive" });
                  }}
                  className="flex h-8 w-full items-center rounded-lg px-2.5 text-left text-xs font-medium text-warning transition-colors hover:bg-warning-subtle"
                >
                  Deactivate account
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setOpen(false);
                    onStatusChange({ customer, nextStatus: "suspended" });
                  }}
                  className="flex h-8 w-full items-center rounded-lg px-2.5 text-left text-xs font-medium text-error transition-colors hover:bg-error-subtle"
                >
                  Suspend account
                </button>
              </>
            ) : (
              <button
                type="button"
                role="menuitem"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setOpen(false);
                  onStatusChange({ customer, nextStatus: "active" });
                }}
                className="flex h-8 w-full items-center rounded-lg px-2.5 text-left text-xs font-medium text-success transition-colors hover:bg-success-subtle"
              >
                {customer.accountStatus === "suspended"
                  ? "Reactivate account"
                  : "Activate account"}
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function CustomerListView() {
  const searchParams = useSearchParams();
  const initialSetupParam = searchParams.get("setup");

  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    updateCustomer,
    changeAccountStatus,
  } = useCustomers();

  const [searchQuery, setSearchQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState<"all" | CustomerAccountStatus>("all");
  const [subscriptionFilter, setSubscriptionFilter] = useState<
    "all" | CustomerSubscriptionStatus
  >("all");
  const [setupFilter, setSetupFilter] = useState<SetupFilterValue>(() =>
    isValidSetupFilter(initialSetupParam) ? initialSetupParam : "all",
  );
  const [sortField, setSortField] = useState<CustomerSortField>("joinedDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [pendingStatus, setPendingStatus] = useState<PendingStatusChange | null>(null);

  const setupSummaries = useMemo(
    () =>
      computeAllCustomerSetupSummaries(
        customers,
        propertyRecords,
        floors,
        rooms,
        beds,
        tenants,
      ),
    [customers, propertyRecords, floors, rooms, beds, tenants],
  );

  const summary = useMemo(
    () => computeCustomerSummary(customers, setupSummaries),
    [customers, setupSummaries],
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    accountFilter !== "all" ||
    subscriptionFilter !== "all" ||
    setupFilter !== "all";

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = customers.filter((customer) => {
      if (accountFilter !== "all" && customer.accountStatus !== accountFilter) {
        return false;
      }
      if (
        subscriptionFilter !== "all" &&
        customer.subscriptionStatus !== subscriptionFilter
      ) {
        return false;
      }
      if (setupFilter !== "all") {
        const setup = setupSummaries.get(customer.id);
        if (!setup) return false;
        if (setupFilter === "incomplete") {
          if (setup.status === "setup_complete") return false;
        } else if (setup.status !== setupFilter) {
          return false;
        }
      }

      if (!q) return true;

      return (
        customer.id.toLowerCase().includes(q) ||
        customer.ownerName.toLowerCase().includes(q) ||
        customer.businessName.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.phone.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const multiplier = sortDirection === "asc" ? 1 : -1;
      switch (sortField) {
        case "properties": {
          const countA = setupSummaries.get(a.id)?.propertiesCount ?? 0;
          const countB = setupSummaries.get(b.id)?.propertiesCount ?? 0;
          return (countA - countB) * multiplier;
        }
        case "id":
          return a.id.localeCompare(b.id) * multiplier;
        case "ownerName":
          return a.ownerName.localeCompare(b.ownerName) * multiplier;
        case "businessName":
          return a.businessName.localeCompare(b.businessName) * multiplier;
        case "joinedDate":
        default:
          return a.joinedDate.localeCompare(b.joinedDate) * multiplier;
      }
    });
  }, [
    customers,
    searchQuery,
    accountFilter,
    subscriptionFilter,
    setupFilter,
    setupSummaries,
    sortField,
    sortDirection,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCustomers = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const toggleSort = (field: CustomerSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(field === "joinedDate" || field === "properties" ? "desc" : "asc");
    }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setAccountFilter("all");
    setSubscriptionFilter("all");
    setSetupFilter("all");
    setCurrentPage(1);
  };

  return (
    <PageContainer className="space-y-6">
      {/* Header */}
      <SectionHeading as="h1" title="Customers" />

      {/* 5 Live Summary Cards */}
      <CustomerSummaryCards summary={summary} />

      {/* Search, Filters & Table */}
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        {/* Toolbar */}
        <div className="border-b border-border px-4 py-3.5 sm:px-5">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <div className="lg:max-w-sm lg:flex-1">
              <SearchInput
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                onClear={() => {
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                placeholder="Search customers..."
                aria-label="Search customers"
                className="h-9"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:ml-auto lg:flex lg:items-center">
              <Select
                aria-label="Filter by account status"
                value={accountFilter}
                options={ACCOUNT_FILTER_OPTIONS}
                onChange={(e) => {
                  setAccountFilter(
                    e.target.value as "all" | CustomerAccountStatus,
                  );
                  setCurrentPage(1);
                }}
                className="h-9 text-[13px] lg:w-[144px]"
              />
              <Select
                aria-label="Filter by subscription status"
                value={subscriptionFilter}
                options={SUBSCRIPTION_FILTER_OPTIONS}
                onChange={(e) => {
                  setSubscriptionFilter(
                    e.target.value as "all" | CustomerSubscriptionStatus,
                  );
                  setCurrentPage(1);
                }}
                className="h-9 text-[13px] lg:w-[160px]"
              />
              <Select
                aria-label="Filter by setup status"
                value={setupFilter === "incomplete" ? "all" : setupFilter}
                options={SETUP_STATUS_FILTER_OPTIONS.filter(
                  (opt) => opt.value !== "incomplete",
                )}
                onChange={(e) => {
                  setSetupFilter(e.target.value as SetupFilterValue);
                  setCurrentPage(1);
                }}
                className="h-9 text-[13px] lg:w-[186px]"
              />
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-brand transition-colors hover:bg-brand-subtle"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Empty State */}
        {paginatedCustomers.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No matching customers found"
            description="Try adjusting your search query or clearing the status filters."
            action={
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            {/* Desktop / Tablet Data Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[920px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-surface text-[11.5px] font-medium text-muted-foreground">
                    <th className="whitespace-nowrap px-4 py-3 sm:pl-5">
                      <button
                        type="button"
                        onClick={() => toggleSort("id")}
                        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                      >
                        Customer ID
                        <SortIcon
                          field="id"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("ownerName")}
                        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                      >
                        Owner Name
                        <SortIcon
                          field="ownerName"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("businessName")}
                        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                      >
                        Business Name
                        <SortIcon
                          field="businessName"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-4 py-3">Email</th>
                    <th className="whitespace-nowrap px-4 py-3">Phone</th>
                    <th className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("properties")}
                        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                      >
                        Properties
                        <SortIcon
                          field="properties"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-4 py-3">Subscription</th>
                    <th className="whitespace-nowrap px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("joinedDate")}
                        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                      >
                        Joined Date
                        <SortIcon
                          field="joinedDate"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-right sm:pr-5">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {paginatedCustomers.map((customer) => {
                    const propertyCount =
                      setupSummaries.get(customer.id)?.propertiesCount ?? 0;

                    return (
                      <tr
                        key={customer.id}
                        className="bg-surface transition-colors hover:bg-[#f7f9fc]"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-muted-foreground tabular-nums sm:pl-5">
                          {customer.id}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <Link
                            href={`/customers/${customer.id}`}
                            className="font-medium text-foreground transition-colors hover:text-brand"
                          >
                            {customer.ownerName}
                          </Link>
                        </td>
                        <td className="max-w-[190px] truncate px-4 py-3 text-foreground/90">
                          {customer.businessName}
                        </td>
                        <td className="max-w-[200px] truncate px-4 py-3 text-[12.5px] text-muted-foreground">
                          {customer.email || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-muted-foreground tabular-nums">
                          {customer.phone || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[12.5px] font-medium text-foreground tabular-nums">
                          {propertyCount}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <StatusTag
                            variant={
                              SUBSCRIPTION_STATUS_VARIANTS[
                                customer.subscriptionStatus
                              ]
                            }
                          >
                            {SUBSCRIPTION_STATUS_LABELS[
                              customer.subscriptionStatus
                            ]}
                          </StatusTag>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-muted-foreground tabular-nums">
                          {formatShortDate(customer.joinedDate)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right sm:pr-5">
                          <RowActionMenu
                            customer={customer}
                            onEdit={(c) => setEditingCustomer(c)}
                            onStatusChange={(pending) =>
                              setPendingStatus(pending)
                            }
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Responsive Card List */}
            <ul className="divide-y divide-border/70 md:hidden">
              {paginatedCustomers.map((customer) => {
                const propertyCount =
                  setupSummaries.get(customer.id)?.propertiesCount ?? 0;

                return (
                  <li key={customer.id} className="space-y-3 bg-surface p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/customers/${customer.id}`}
                          className="text-sm font-medium text-foreground transition-colors hover:text-brand"
                        >
                          {customer.ownerName}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          {customer.businessName} ·{" "}
                          <span className="font-mono">{customer.id}</span>
                        </p>
                      </div>
                      <StatusTag
                        variant={
                          SUBSCRIPTION_STATUS_VARIANTS[
                            customer.subscriptionStatus
                          ]
                        }
                      >
                        {SUBSCRIPTION_STATUS_LABELS[customer.subscriptionStatus]}
                      </StatusTag>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                      <div className="truncate">{customer.email || "—"}</div>
                      <div className="text-right font-mono tabular-nums">
                        {customer.phone || "—"}
                      </div>
                      <div>
                        Properties:{" "}
                        <span className="font-mono font-medium text-foreground tabular-nums">
                          {propertyCount}
                        </span>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        {formatShortDate(customer.joinedDate)}
                      </div>
                    </div>

                    <div className="flex items-center justify-end pt-0.5">
                      <RowActionMenu
                        customer={customer}
                        onEdit={(c) => setEditingCustomer(c)}
                        onStatusChange={(pending) => setPendingStatus(pending)}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Minimal Pagination Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-border bg-surface px-4 py-3 text-xs text-muted-foreground sm:px-5">
              <span>
                Page{" "}
                <strong className="font-medium text-foreground tabular-nums">
                  {safePage}
                </strong>{" "}
                of{" "}
                <strong className="font-medium text-foreground tabular-nums">
                  {totalPages}
                </strong>
              </span>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="h-8 px-2.5 text-xs"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="h-8 px-2.5 text-xs"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </SurfaceCard>

      {/* Setup Attention Section */}
      <SetupAttentionCard
        customers={customers}
        setupSummaries={setupSummaries}
      />

      {/* Edit Customer Modal */}
      <CustomerFormModal
        open={Boolean(editingCustomer)}
        mode="edit"
        initialCustomer={editingCustomer ?? undefined}
        onClose={() => setEditingCustomer(null)}
        onSubmit={(input) =>
          editingCustomer
            ? updateCustomer(editingCustomer.id, input)
            : { ok: false, error: "Customer not found." }
        }
      />

      {/* Status Confirmation Dialog */}
      <CustomerStatusConfirm
        pending={pendingStatus}
        onConfirm={(id, nextStatus) => changeAccountStatus(id, nextStatus)}
        onClose={() => setPendingStatus(null)}
      />
    </PageContainer>
  );
}
