"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Home,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  User,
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
  PROPERTY_STATUS_LABELS,
  PROPERTY_STATUS_OPTIONS,
  PROPERTY_STATUS_VARIANTS,
  PROPERTY_TYPE_LABELS,
  PROPERTY_TYPE_OPTIONS,
  computePropertySummary,
  getAvailableBeds,
} from "@/lib";
import { AccessDeniedView } from "@/components/shared";
import { useCustomers } from "@/components/customers";
import type {
  Property,
  PropertySortField,
  PropertyStatus,
  PropertyType,
  SortDirection,
} from "@/types";
import { PropertySummaryCards } from "./PropertySummaryCards";
import { PropertyFormModal } from "./PropertyFormModal";
import {
  PropertyStatusConfirm,
  type PendingPropertyStatusChange,
} from "./PropertyStatusConfirm";

const PAGE_SIZE = 8;

const TYPE_FILTER_OPTIONS = [
  { value: "all", label: "All Property Types" },
  ...PROPERTY_TYPE_OPTIONS,
] as const;

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Statuses" },
  ...PROPERTY_STATUS_OPTIONS,
] as const;

function SortIcon({
  field,
  activeField,
  direction,
}: {
  field: PropertySortField;
  activeField: PropertySortField;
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

function PropertyRowActions({
  property,
  canEdit,
  canChangeStatus,
  onEdit,
  onStatusChange,
}: {
  property: Property;
  canEdit: boolean;
  canChangeStatus: boolean;
  onEdit: (property: Property) => void;
  onStatusChange: (pending: PendingPropertyStatusChange) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-flex items-center gap-1">
      <Link
        href={`/properties/${property.id}`}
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
          aria-label={`More actions for ${property.name}`}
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
            {canEdit ? (
              <button
                type="button"
                role="menuitem"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setOpen(false);
                  onEdit(property);
                }}
                className="flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                <Pencil className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                Edit property
              </button>
            ) : null}
            <Link
              href={`/customers/${property.customerId}`}
              role="menuitem"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setOpen(false)}
              className="flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              <User className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              View customer
            </Link>

            {canChangeStatus ? (
              <>
                <div className="my-1 h-px bg-border" />

                {property.status !== "active" ? (
                  <button
                    type="button"
                    role="menuitem"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setOpen(false);
                      onStatusChange({ property, nextStatus: "active" });
                    }}
                    className="flex h-8 w-full items-center rounded-lg px-2.5 text-left text-xs font-medium text-success transition-colors hover:bg-success-subtle"
                  >
                    Activate property
                  </button>
                ) : null}

                {property.status !== "under_setup" ? (
                  <button
                    type="button"
                    role="menuitem"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setOpen(false);
                      onStatusChange({ property, nextStatus: "under_setup" });
                    }}
                    className="flex h-8 w-full items-center rounded-lg px-2.5 text-left text-xs font-medium text-warning transition-colors hover:bg-warning-subtle"
                  >
                    Mark under setup
                  </button>
                ) : null}

                {property.status !== "inactive" ? (
                  <button
                    type="button"
                    role="menuitem"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setOpen(false);
                      onStatusChange({ property, nextStatus: "inactive" });
                    }}
                    className="flex h-8 w-full items-center rounded-lg px-2.5 text-left text-xs font-medium text-error transition-colors hover:bg-error-subtle"
                  >
                    Deactivate property
                  </button>
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function PropertyListView() {
  const searchParams = useSearchParams();
  const initialCustomerParam = searchParams.get("customer") ?? "all";

  const {
    customers,
    propertyRecords,
    beds,
    getCustomerById,
    addProperty,
    updateProperty,
    changePropertyStatus,
    canDo,
  } = useCustomers();

  const canView = canDo("properties", "view");
  const canCreate = canDo("properties", "create");
  const canEdit = canDo("properties", "edit");
  const canChangeStatus = canDo("properties", "suspend_activate");

  const [searchQuery, setSearchQuery] = useState("");
  const [customerFilter, setCustomerFilter] = useState<string>(initialCustomerParam);
  const [typeFilter, setTypeFilter] = useState<"all" | PropertyType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | PropertyStatus>("all");
  const [sortField, setSortField] = useState<PropertySortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [pendingStatus, setPendingStatus] =
    useState<PendingPropertyStatusChange | null>(null);

  const summary = useMemo(
    () => computePropertySummary(propertyRecords, beds),
    [propertyRecords, beds],
  );

  const customerFilterOptions = useMemo(
    () => [
      { value: "all", label: "All Customers" },
      ...customers.map((customer) => ({
        value: customer.id,
        label: `${customer.ownerName} (${customer.businessName})`,
      })),
    ],
    [customers],
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    customerFilter !== "all" ||
    typeFilter !== "all" ||
    statusFilter !== "all";

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = propertyRecords.filter((property) => {
      if (customerFilter !== "all" && property.customerId !== customerFilter) {
        return false;
      }
      if (typeFilter !== "all" && property.propertyType !== typeFilter) {
        return false;
      }
      if (statusFilter !== "all" && property.status !== statusFilter) {
        return false;
      }

      if (!q) return true;

      const owner = getCustomerById(property.customerId);
      const ownerText = `${owner?.ownerName ?? ""} ${owner?.businessName ?? ""}`.toLowerCase();
      const addressText = `${property.address.line1} ${property.address.line2} ${property.address.city} ${property.address.state}`.toLowerCase();

      return (
        property.id.toLowerCase().includes(q) ||
        property.name.toLowerCase().includes(q) ||
        ownerText.includes(q) ||
        addressText.includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const mul = sortDirection === "asc" ? 1 : -1;
      switch (sortField) {
        case "id":
          return a.id.localeCompare(b.id) * mul;
        case "name":
          return a.name.localeCompare(b.name) * mul;
        case "customerName": {
          const nameA = getCustomerById(a.customerId)?.ownerName ?? "";
          const nameB = getCustomerById(b.customerId)?.ownerName ?? "";
          return nameA.localeCompare(nameB) * mul;
        }
        case "city":
          return a.address.city.localeCompare(b.address.city) * mul;
        case "floors":
          return (a.floors - b.floors) * mul;
        case "roomCount":
          return (a.roomCount - b.roomCount) * mul;
        case "totalBeds":
          return (a.totalBeds - b.totalBeds) * mul;
        case "occupiedBeds":
          return (a.occupiedBeds - b.occupiedBeds) * mul;
        case "status":
          return a.status.localeCompare(b.status) * mul;
      }
    });
  }, [
    propertyRecords,
    searchQuery,
    customerFilter,
    typeFilter,
    statusFilter,
    sortField,
    sortDirection,
    getCustomerById,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const toggleSort = (field: PropertySortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(
        field === "totalBeds" || field === "occupiedBeds" || field === "roomCount"
          ? "desc"
          : "asc",
      );
    }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setCustomerFilter("all");
    setTypeFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  if (!canView) {
    return <AccessDeniedView moduleKey="properties" />;
  }

  return (
    <PageContainer className="space-y-6">
      {/* Header */}
      <SectionHeading
        as="h1"
        title="Properties"
        action={
          canCreate ? (
            <Button
              variant="primary"
              size="md"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Property
            </Button>
          ) : undefined
        }
      />

      {/* 7 Summary Cards */}
      <PropertySummaryCards summary={summary} />

      {/* Filters & Table */}
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        <div className="space-y-3 border-b border-border p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-4">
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
                placeholder="Search property, ID, owner, city, or address..."
                aria-label="Search properties"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 md:col-span-8">
              <Select
                aria-label="Filter by customer"
                value={customerFilter}
                options={customerFilterOptions}
                onChange={(e) => {
                  setCustomerFilter(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <Select
                aria-label="Filter by property type"
                value={typeFilter}
                options={TYPE_FILTER_OPTIONS}
                onChange={(e) => {
                  setTypeFilter(e.target.value as "all" | PropertyType);
                  setCurrentPage(1);
                }}
              />
              <Select
                aria-label="Filter by property status"
                value={statusFilter}
                options={STATUS_FILTER_OPTIONS}
                onChange={(e) => {
                  setStatusFilter(e.target.value as "all" | PropertyStatus);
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
                {propertyRecords.length}
              </strong>{" "}
              demo properties · Every property belongs to a registered BinRo
              customer.
            </span>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 font-medium text-brand hover:opacity-80"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear filters
              </button>
            ) : null}
          </div>
        </div>

        {paginated.length === 0 ? (
          <EmptyState
            icon={Home}
            title="No matching properties found"
            description="Try adjusting your search query or clearing the customer, type, or status filters."
            action={
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            {/* Desktop / Tablet 13-Column Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1220px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                    <th className="whitespace-nowrap px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("id")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Property ID
                        <SortIcon field="id" activeField={sortField} direction={sortDirection} />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("name")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Property Name
                        <SortIcon field="name" activeField={sortField} direction={sortDirection} />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("customerName")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Customer / Owner
                        <SortIcon
                          field="customerName"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("city")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        City
                        <SortIcon field="city" activeField={sortField} direction={sortDirection} />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-3.5 py-3">State</th>
                    <th className="whitespace-nowrap px-3.5 py-3">Type</th>
                    <th className="whitespace-nowrap px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("floors")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Floors
                        <SortIcon field="floors" activeField={sortField} direction={sortDirection} />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("roomCount")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Rooms
                        <SortIcon
                          field="roomCount"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("totalBeds")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Total Beds
                        <SortIcon
                          field="totalBeds"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("occupiedBeds")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Occupied
                        <SortIcon
                          field="occupiedBeds"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-right">
                      Available
                    </th>
                    <th className="whitespace-nowrap px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("status")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Status
                        <SortIcon field="status" activeField={sortField} direction={sortDirection} />
                      </button>
                    </th>
                    <th className="whitespace-nowrap px-3.5 py-3 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginated.map((property) => {
                    const owner = getCustomerById(property.customerId);
                    const available = getAvailableBeds(property, beds);

                    return (
                      <tr
                        key={property.id}
                        className="bg-surface transition-colors hover:bg-surface-muted/60"
                      >
                        <td className="whitespace-nowrap px-3.5 py-3 font-mono text-xs font-medium text-foreground tabular-nums">
                          {property.id}
                        </td>
                        <td className="max-w-[200px] truncate px-3.5 py-3">
                          <Link
                            href={`/properties/${property.id}`}
                            className="font-medium text-foreground hover:text-brand hover:underline"
                          >
                            {property.name}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3">
                          {owner ? (
                            <div>
                              <Link
                                href={`/customers/${owner.id}`}
                                className="text-xs font-medium text-foreground hover:text-brand hover:underline"
                              >
                                {owner.ownerName}
                              </Link>
                              <p className="text-[11px] text-subtle-foreground">
                                {owner.businessName}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              {property.customerId}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-xs text-muted-foreground">
                          {property.address.city}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-xs text-muted-foreground">
                          {property.address.state}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-xs text-foreground">
                          {PROPERTY_TYPE_LABELS[property.propertyType]}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs text-muted-foreground tabular-nums">
                          {property.floors}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs text-foreground tabular-nums">
                          {property.roomCount}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-medium text-foreground tabular-nums">
                          {property.totalBeds}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs text-foreground tabular-nums">
                          {property.occupiedBeds}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs text-success tabular-nums">
                          {available}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3">
                          <StatusTag variant={PROPERTY_STATUS_VARIANTS[property.status]}>
                            {PROPERTY_STATUS_LABELS[property.status]}
                          </StatusTag>
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-right">
                          <PropertyRowActions
                            property={property}
                            canEdit={canEdit}
                            canChangeStatus={canChangeStatus}
                            onEdit={(p) => {
                              if (canEdit) setEditingProperty(p);
                            }}
                            onStatusChange={(pending) => {
                              if (canChangeStatus) setPendingStatus(pending);
                            }}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <ul className="divide-y divide-border md:hidden">
              {paginated.map((property) => {
                const owner = getCustomerById(property.customerId);
                const available = getAvailableBeds(property, beds);

                return (
                  <li key={property.id} className="space-y-3 bg-surface p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/properties/${property.id}`}
                          className="text-sm font-semibold text-foreground hover:text-brand"
                        >
                          {property.name}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          <span className="font-mono">{property.id}</span> ·{" "}
                          {property.address.city}, {property.address.state}
                        </p>
                      </div>
                      <StatusTag variant={PROPERTY_STATUS_VARIANTS[property.status]}>
                        {PROPERTY_STATUS_LABELS[property.status]}
                      </StatusTag>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Owner:{" "}
                      {owner ? (
                        <Link
                          href={`/customers/${owner.id}`}
                          className="font-medium text-foreground hover:text-brand"
                        >
                          {owner.ownerName} ({owner.businessName})
                        </Link>
                      ) : (
                        property.customerId
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                      <div>
                        Rooms:{" "}
                        <span className="font-mono font-medium text-foreground tabular-nums">
                          {property.roomCount}
                        </span>
                      </div>
                      <div>
                        Occupied:{" "}
                        <span className="font-mono font-medium text-foreground tabular-nums">
                          {property.occupiedBeds}/{property.totalBeds}
                        </span>
                      </div>
                      <div className="text-right">
                        Avail:{" "}
                        <span className="font-mono font-medium text-success tabular-nums">
                          {available}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-subtle-foreground">
                        {PROPERTY_TYPE_LABELS[property.propertyType]} ·{" "}
                        {property.floors} floors
                      </span>
                      <PropertyRowActions
                        property={property}
                        canEdit={canEdit}
                        canChangeStatus={canChangeStatus}
                        onEdit={(p) => {
                          if (canEdit) setEditingProperty(p);
                        }}
                        onStatusChange={(pending) => {
                          if (canChangeStatus) setPendingStatus(pending);
                        }}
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

      {/* Add Property Modal */}
      {canCreate ? (
        <PropertyFormModal
          open={createOpen}
          mode="create"
          customers={customers}
          initialCustomerId={
            customerFilter !== "all" ? customerFilter : undefined
          }
          onClose={() => setCreateOpen(false)}
          onSubmit={(input) => addProperty(input)}
        />
      ) : null}

      {/* Edit Property Modal */}
      {canEdit ? (
        <PropertyFormModal
          open={Boolean(editingProperty)}
          mode="edit"
          customers={customers}
          initialProperty={editingProperty ?? undefined}
          onClose={() => setEditingProperty(null)}
          onSubmit={(input) =>
            editingProperty
              ? updateProperty(editingProperty.id, input)
              : { ok: false, error: "Property not found." }
          }
        />
      ) : null}

      {/* Status Confirmation */}
      {canChangeStatus ? (
        <PropertyStatusConfirm
          pending={pendingStatus}
          onConfirm={(id, nextStatus) => changePropertyStatus(id, nextStatus)}
          onClose={() => setPendingStatus(null)}
        />
      ) : null}
    </PageContainer>
  );
}
