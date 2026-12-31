"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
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
  ACCOUNT_STATUS_LABELS,
  ACCOUNT_STATUS_VARIANTS,
  ONBOARDING_STATUS_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_VARIANTS,
  computeCustomerSummary,
  formatShortDate,
} from "@/lib";
import type {
  Customer,
  CustomerAccountStatus,
  CustomerOnboardingStatus,
  CustomerSortField,
  CustomerSubscriptionStatus,
  SortDirection,
} from "@/types";
import { useCustomers } from "./CustomersProvider";
import { CustomerSummaryCards } from "./CustomerSummaryCards";
import { CustomerFormModal } from "./CustomerFormModal";
import {
  CustomerStatusConfirm,
  type PendingStatusChange,
} from "./CustomerStatusConfirm";

const PAGE_SIZE = 8;

const ACCOUNT_FILTER_OPTIONS = [
  { value: "all", label: "All Account Statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "suspended", label: "Suspended" },
] as const;

const SUBSCRIPTION_FILTER_OPTIONS = [
  { value: "all", label: "All Subscriptions" },
  { value: "active", label: "Active" },
  { value: "expired", label: "Expired" },
  { value: "pending", label: "Pending" },
  { value: "not_assigned", label: "Not Assigned" },
] as const;

const ONBOARDING_FILTER_OPTIONS = [
  { value: "all", label: "All Onboarding" },
  { value: "completed", label: "Completed" },
  { value: "in_progress", label: "In Progress" },
  { value: "pending", label: "Pending" },
] as const;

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
      <ArrowUpDown className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
    );
  }
  return direction === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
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
    <div className="relative inline-flex items-center gap-1">
      <Link
        href={`/customers/${customer.id}`}
        className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
      >
        <Eye className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        <span>View</span>
      </Link>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          aria-label={`More actions for ${customer.ownerName}`}
          aria-expanded={open}
          aria-haspopup="menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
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
  const {
    customers,
    getPropertiesByCustomerId,
    addCustomer,
    updateCustomer,
    changeAccountStatus,
  } = useCustomers();

  const [searchQuery, setSearchQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState<"all" | CustomerAccountStatus>("all");
  const [subscriptionFilter, setSubscriptionFilter] = useState<
    "all" | CustomerSubscriptionStatus
  >("all");
  const [onboardingFilter, setOnboardingFilter] = useState<
    "all" | CustomerOnboardingStatus
  >("all");
  const [sortField, setSortField] = useState<CustomerSortField>("joinedDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [pendingStatus, setPendingStatus] = useState<PendingStatusChange | null>(null);

  const summary = useMemo(() => computeCustomerSummary(customers), [customers]);

  const propertyCountByCustomer = useMemo(() => {
    const map = new Map<string, number>();
    for (const customer of customers) {
      map.set(customer.id, getPropertiesByCustomerId(customer.id).length);
    }
    return map;
  }, [customers, getPropertiesByCustomerId]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    accountFilter !== "all" ||
    subscriptionFilter !== "all" ||
    onboardingFilter !== "all";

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
      if (
        onboardingFilter !== "all" &&
        customer.onboardingStatus !== onboardingFilter
      ) {
        return false;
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
          const countA = propertyCountByCustomer.get(a.id) ?? 0;
          const countB = propertyCountByCustomer.get(b.id) ?? 0;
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
    onboardingFilter,
    sortField,
    sortDirection,
    propertyCountByCustomer,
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
    setOnboardingFilter("all");
    setCurrentPage(1);
  };

  return (
    <PageContainer className="space-y-6">
      {/* Header */}
      <SectionHeading
        as="h1"
        title="Customers"
        description="Manage PG owners and businesses registered with BinRo."
        action={
          <Button
            variant="primary"
            size="md"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Customer
          </Button>
        }
      />

      {/* 5 Dynamic Summary Cards */}
      <CustomerSummaryCards summary={summary} />

      {/* Search, Filters & Table */}
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        {/* Toolbar */}
        <div className="space-y-3 border-b border-border p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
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
                placeholder="Search by owner, business, email, phone, or ID..."
                aria-label="Search customers"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 md:col-span-7">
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
              />
              <Select
                aria-label="Filter by onboarding status"
                value={onboardingFilter}
                options={ONBOARDING_FILTER_OPTIONS}
                onChange={(e) => {
                  setOnboardingFilter(
                    e.target.value as "all" | CustomerOnboardingStatus,
                  );
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Showing{" "}
              <strong className="font-semibold text-foreground tabular-nums">
                {filteredAndSorted.length}
              </strong>{" "}
              of{" "}
              <strong className="font-semibold text-foreground tabular-nums">
                {customers.length}
              </strong>{" "}
              demo customers · Account status and subscription status are tracked
              independently.
            </span>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 font-medium text-brand transition-opacity hover:opacity-80"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear filters
              </button>
            ) : null}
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
              <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                    <th className="whitespace-nowrap px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("id")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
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
                        className="inline-flex items-center gap-1 hover:text-foreground"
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
                        className="inline-flex items-center gap-1 hover:text-foreground"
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
                        className="inline-flex items-center gap-1 hover:text-foreground"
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
                    <th className="whitespace-nowrap px-4 py-3">Account</th>
                    <th className="whitespace-nowrap px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("joinedDate")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Joined Date
                        <SortIcon
                          field="joinedDate"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedCustomers.map((customer) => {
                    const propertyCount =
                      propertyCountByCustomer.get(customer.id) ?? 0;

                    return (
                      <tr
                        key={customer.id}
                        className="bg-surface transition-colors hover:bg-surface-muted/60"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-foreground tabular-nums">
                          {customer.id}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <Link
                            href={`/customers/${customer.id}`}
                            className="font-medium text-foreground hover:text-brand hover:underline"
                          >
                            {customer.ownerName}
                          </Link>
                          <p className="text-[11px] text-subtle-foreground">
                            Onboarding: {ONBOARDING_STATUS_LABELS[customer.onboardingStatus]}
                          </p>
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-3 text-muted-foreground">
                          {customer.businessName}
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-3 text-xs text-muted-foreground">
                          {customer.email || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                          {customer.phone || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs font-medium text-foreground tabular-nums">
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
                        <td className="whitespace-nowrap px-4 py-3">
                          <StatusTag
                            variant={
                              ACCOUNT_STATUS_VARIANTS[customer.accountStatus]
                            }
                          >
                            {ACCOUNT_STATUS_LABELS[customer.accountStatus]}
                          </StatusTag>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                          {formatShortDate(customer.joinedDate)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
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
            <ul className="divide-y divide-border md:hidden">
              {paginatedCustomers.map((customer) => {
                const propertyCount =
                  propertyCountByCustomer.get(customer.id) ?? 0;

                return (
                  <li key={customer.id} className="space-y-3 bg-surface p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/customers/${customer.id}`}
                          className="text-sm font-semibold text-foreground hover:text-brand"
                        >
                          {customer.ownerName}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          {customer.businessName} ·{" "}
                          <span className="font-mono">{customer.id}</span>
                        </p>
                      </div>
                      <StatusTag
                        variant={ACCOUNT_STATUS_VARIANTS[customer.accountStatus]}
                      >
                        {ACCOUNT_STATUS_LABELS[customer.accountStatus]}
                      </StatusTag>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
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
                      <div className="text-right">
                        Joined: {formatShortDate(customer.joinedDate)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <StatusTag
                        variant={
                          SUBSCRIPTION_STATUS_VARIANTS[
                            customer.subscriptionStatus
                          ]
                        }
                      >
                        Sub: {SUBSCRIPTION_STATUS_LABELS[customer.subscriptionStatus]}
                      </StatusTag>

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

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-border bg-surface px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:px-5">
              <span>
                Page{" "}
                <strong className="font-semibold text-foreground tabular-nums">
                  {safePage}
                </strong>{" "}
                of{" "}
                <strong className="font-semibold text-foreground tabular-nums">
                  {totalPages}
                </strong>
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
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
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </SurfaceCard>

      {/* Add Customer Modal */}
      <CustomerFormModal
        open={createOpen}
        mode="create"
        onClose={() => setCreateOpen(false)}
        onSubmit={(input) => addCustomer(input)}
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
