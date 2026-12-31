"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRightLeft,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Upload,
  Users,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  PageContainer,
  SearchInput,
  SectionHeading,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  TENANCY_STATUS_LABELS,
  TENANCY_STATUS_OPTIONS,
  TENANCY_STATUS_VARIANTS,
  computeTenantSummary,
  formatINR,
  formatShortDate,
} from "@/lib";
import { useCustomers } from "@/components/customers";
import type { TenancyStatus, Tenant, TenantSortField } from "@/types";
import { MoveTenantModal } from "./MoveTenantModal";
import { TenantFormModal } from "./TenantFormModal";
import { TenantSummaryCards } from "./TenantSummaryCards";

const PAGE_SIZE = 10;

export function TenantListView() {
  const searchParams = useSearchParams();
  const initialCustomer = searchParams.get("customer") ?? "all";
  const initialProperty = searchParams.get("property") ?? "all";

  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    addTenant,
    updateTenant,
    moveTenantBed,
    startNoticePeriod,
    markTenantMovedOut,
  } = useCustomers();

  const [query, setQuery] = useState("");
  const [customerFilter, setCustomerFilter] = useState(initialCustomer);
  const [propertyFilter, setPropertyFilter] = useState(initialProperty);
  const [statusFilter, setStatusFilter] = useState<TenancyStatus | "all">("all");
  const [joinDateFrom, setJoinDateFrom] = useState("");
  const [sortField, setSortField] = useState<TenantSortField>("joiningDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [movingTenant, setMovingTenant] = useState<Tenant | null>(null);
  const [moveOutTarget, setMoveOutTarget] = useState<Tenant | null>(null);
  const [noticeTarget, setNoticeTarget] = useState<Tenant | null>(null);

  const customerMap = useMemo(
    () => new Map(customers.map((c) => [c.id, c])),
    [customers],
  );
  const propertyMap = useMemo(
    () => new Map(propertyRecords.map((p) => [p.id, p])),
    [propertyRecords],
  );
  const roomMap = useMemo(() => new Map(rooms.map((r) => [r.id, r])), [rooms]);
  const bedMap = useMemo(() => new Map(beds.map((b) => [b.id, b])), [beds]);

  const summary = useMemo(
    () => computeTenantSummary(tenants, beds),
    [tenants, beds],
  );

  const availablePropertyOptions = useMemo(() => {
    return customerFilter === "all"
      ? propertyRecords
      : propertyRecords.filter((p) => p.customerId === customerFilter);
  }, [propertyRecords, customerFilter]);

  const filteredTenants = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tenants
      .filter((t) => {
        if (customerFilter !== "all" && t.accommodation.customerId !== customerFilter) {
          return false;
        }
        if (propertyFilter !== "all" && t.accommodation.propertyId !== propertyFilter) {
          return false;
        }
        if (statusFilter !== "all" && t.tenancy.status !== statusFilter) {
          return false;
        }
        if (joinDateFrom && t.tenancy.joiningDate < joinDateFrom) {
          return false;
        }
        if (!q) return true;
        const prop = propertyMap.get(t.accommodation.propertyId);
        const cust = customerMap.get(t.accommodation.customerId);
        const room = roomMap.get(t.accommodation.roomId);
        const bed = t.accommodation.bedId
          ? bedMap.get(t.accommodation.bedId)
          : undefined;
        return (
          t.id.toLowerCase().includes(q) ||
          t.fullName.toLowerCase().includes(q) ||
          t.contact.phone.toLowerCase().includes(q) ||
          t.contact.email.toLowerCase().includes(q) ||
          (prop?.name.toLowerCase().includes(q) ?? false) ||
          (cust?.businessName.toLowerCase().includes(q) ?? false) ||
          (room?.roomNumber.toLowerCase().includes(q) ?? false) ||
          (bed?.label.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => {
        const mult = sortDir === "asc" ? 1 : -1;
        switch (sortField) {
          case "id":
            return a.id.localeCompare(b.id) * mult;
          case "fullName":
            return a.fullName.localeCompare(b.fullName) * mult;
          case "property":
            return (
              (propertyMap.get(a.accommodation.propertyId)?.name ?? "").localeCompare(
                propertyMap.get(b.accommodation.propertyId)?.name ?? "",
              ) * mult
            );
          case "monthlyRent":
            return (a.tenancy.monthlyRent - b.tenancy.monthlyRent) * mult;
          case "status":
            return a.tenancy.status.localeCompare(b.tenancy.status) * mult;
          case "joiningDate":
          default:
            return (
              a.tenancy.joiningDate.localeCompare(b.tenancy.joiningDate) * mult
            );
        }
      });
  }, [
    tenants,
    customerFilter,
    propertyFilter,
    statusFilter,
    joinDateFrom,
    query,
    sortField,
    sortDir,
    propertyMap,
    customerMap,
    roomMap,
    bedMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredTenants.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedTenants = filteredTenants.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const toggleSort = (field: TenantSortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setPage(1);
  };

  const hasFilters =
    Boolean(query.trim()) ||
    customerFilter !== "all" ||
    propertyFilter !== "all" ||
    statusFilter !== "all" ||
    Boolean(joinDateFrom);

  const clearFilters = () => {
    setQuery("");
    setCustomerFilter("all");
    setPropertyFilter("all");
    setStatusFilter("all");
    setJoinDateFrom("");
    setPage(1);
  };

  return (
    <PageContainer className="space-y-6">
      <div className="space-y-3">
        <Breadcrumbs
          items={[{ label: "Overview", href: "/" }, { label: "Tenants" }]}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title="Tenants"
            description="Manage PG residents across all customer properties, assign available beds, track tenancy history, and bulk import spreadsheets."
          />
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/tenants/import"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted hover:border-border-strong"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Bulk Import
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingTenant(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Tenant
            </Button>
          </div>
        </div>
      </div>

      <TenantSummaryCards summary={summary} />

      {/* Search & Filters */}
      <SurfaceCard className="space-y-3 bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Search Tenants
            </label>
            <SearchInput
              placeholder="Name, ID, phone, email, property, room, bed..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            label="Customer"
            value={customerFilter}
            onChange={(e) => {
              setCustomerFilter(e.target.value);
              setPropertyFilter("all");
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Customers" },
              ...customers.map((c) => ({
                value: c.id,
                label: c.businessName,
              })),
            ]}
          />
          <Select
            label="Property"
            value={propertyFilter}
            onChange={(e) => {
              setPropertyFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Properties" },
              ...availablePropertyOptions.map((p) => ({
                value: p.id,
                label: p.name,
              })),
            ]}
          />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as TenancyStatus | "all");
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Statuses" },
              ...TENANCY_STATUS_OPTIONS,
            ]}
          />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
          <div className="w-full max-w-[200px]">
            <Input
              label="Joined on or after"
              type="date"
              value={joinDateFrom}
              onChange={(e) => {
                setJoinDateFrom(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="font-mono tabular-nums">
              {filteredTenants.length} matching tenant(s)
            </span>
            {hasFilters ? (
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
      </SurfaceCard>

      {/* Responsive Table / Mobile Cards */}
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        {pagedTenants.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No tenants found"
            description="Adjust your search or filters, add an individual tenant, or import a spreadsheet via Bulk Import."
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1080px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("id")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        ID
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("fullName")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Tenant Name
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("property")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Property
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">Room / Bed</th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("joiningDate")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Joining Date
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("monthlyRent")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Rent
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("status")}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        Status
                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pagedTenants.map((tenant) => {
                    const cust = customerMap.get(tenant.accommodation.customerId);
                    const prop = propertyMap.get(tenant.accommodation.propertyId);
                    const room = roomMap.get(tenant.accommodation.roomId);
                    const bed = tenant.accommodation.bedId
                      ? bedMap.get(tenant.accommodation.bedId)
                      : undefined;
                    const isClosed =
                      tenant.tenancy.status === "moved_out" ||
                      tenant.tenancy.status === "cancelled";

                    return (
                      <tr
                        key={tenant.id}
                        className="bg-surface transition-colors hover:bg-surface-muted/60"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                          {tenant.id}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/tenants/${tenant.id}`}
                            className="font-medium text-foreground hover:text-brand hover:underline"
                          >
                            {tenant.fullName}
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                          {tenant.contact.phone || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {cust ? (
                            <Link
                              href={`/customers/${cust.id}`}
                              className="hover:text-brand hover:underline"
                            >
                              {cust.businessName}
                            </Link>
                          ) : (
                            tenant.accommodation.customerId
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-foreground">
                          {prop ? (
                            <Link
                              href={`/properties/${prop.id}`}
                              className="hover:text-brand hover:underline"
                            >
                              {prop.name}
                            </Link>
                          ) : (
                            tenant.accommodation.propertyId
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-foreground">
                          {room ? `Rm ${room.roomNumber}` : "—"}
                          {bed ? ` · ${bed.label}` : " · Unassigned"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                          {formatShortDate(tenant.tenancy.joiningDate)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-medium text-foreground tabular-nums">
                          {formatINR(tenant.tenancy.monthlyRent)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusTag
                            variant={TENANCY_STATUS_VARIANTS[tenant.tenancy.status]}
                          >
                            {TENANCY_STATUS_LABELS[tenant.tenancy.status]}
                          </StatusTag>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              href={`/tenants/${tenant.id}`}
                              title="View tenant details"
                              className="flex h-7 w-7 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              title="Edit tenant"
                              onClick={() => {
                                setEditingTenant(tenant);
                                setFormOpen(true);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            {!isClosed ? (
                              <button
                                type="button"
                                title="Move bed"
                                onClick={() => setMovingTenant(tenant)}
                                className="flex h-7 w-7 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-brand"
                              >
                                <ArrowRightLeft
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            ) : null}
                            {tenant.tenancy.status === "active" ? (
                              <button
                                type="button"
                                onClick={() => setNoticeTarget(tenant)}
                                className="rounded-md px-2 py-1 text-[11px] font-medium text-warning transition-colors hover:bg-warning-subtle"
                              >
                                Notice
                              </button>
                            ) : null}
                            {!isClosed ? (
                              <button
                                type="button"
                                onClick={() => setMoveOutTarget(tenant)}
                                className="rounded-md px-2 py-1 text-[11px] font-medium text-error transition-colors hover:bg-error-subtle"
                              >
                                Move Out
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-border lg:hidden">
              {pagedTenants.map((tenant) => {
                const prop = propertyMap.get(tenant.accommodation.propertyId);
                const room = roomMap.get(tenant.accommodation.roomId);
                const bed = tenant.accommodation.bedId
                  ? bedMap.get(tenant.accommodation.bedId)
                  : undefined;

                return (
                  <div key={tenant.id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/tenants/${tenant.id}`}
                          className="text-sm font-semibold text-foreground hover:text-brand"
                        >
                          {tenant.fullName}
                        </Link>
                        <p className="font-mono text-xs text-muted-foreground">
                          {tenant.id} · {tenant.contact.phone}
                        </p>
                      </div>
                      <StatusTag
                        variant={TENANCY_STATUS_VARIANTS[tenant.tenancy.status]}
                      >
                        {TENANCY_STATUS_LABELS[tenant.tenancy.status]}
                      </StatusTag>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {prop?.name ?? tenant.accommodation.propertyId} ·{" "}
                      {room ? `Rm ${room.roomNumber}` : "—"}
                      {bed ? ` · ${bed.label}` : " · Unassigned"}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="font-mono font-medium text-foreground tabular-nums">
                        {formatINR(tenant.tenancy.monthlyRent)} / mo
                      </span>
                      <Link
                        href={`/tenants/${tenant.id}`}
                        className="font-medium text-brand hover:underline"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
              <span className="font-mono tabular-nums">
                Page {safePage} of {totalPages} ({filteredTenants.length} total)
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Prev
                </Button>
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

      <TenantFormModal
        open={formOpen}
        mode={editingTenant ? "edit" : "create"}
        customers={customers}
        properties={propertyRecords}
        floors={floors}
        rooms={rooms}
        beds={beds}
        defaultCustomerId={
          customerFilter !== "all" ? customerFilter : undefined
        }
        defaultPropertyId={
          propertyFilter !== "all" ? propertyFilter : undefined
        }
        initialTenant={editingTenant}
        onClose={() => {
          setFormOpen(false);
          setEditingTenant(null);
        }}
        onSubmit={(input) =>
          editingTenant ? updateTenant(editingTenant.id, input) : addTenant(input)
        }
      />

      <MoveTenantModal
        tenant={movingTenant}
        properties={propertyRecords}
        floors={floors}
        rooms={rooms}
        beds={beds}
        onClose={() => setMovingTenant(null)}
        onMove={moveTenantBed}
      />

      <ConfirmDialog
        open={Boolean(noticeTarget)}
        title={`Start notice period for ${noticeTarget?.fullName ?? ""}?`}
        description="The tenant remains assigned to their current bed during the notice period. Expected move-out date will default to 30 days from today."
        confirmLabel="Start Notice Period"
        onConfirm={() => {
          if (noticeTarget) {
            const expected = new Date(Date.now() + 30 * 86400 * 1000)
              .toISOString()
              .slice(0, 10);
            startNoticePeriod(noticeTarget.id, expected);
          }
        }}
        onClose={() => setNoticeTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(moveOutTarget)}
        title={`Mark ${moveOutTarget?.fullName ?? ""} as Moved Out?`}
        description="This releases their assigned bed immediately (making it Available again) while preserving the complete tenancy history. No historical records are deleted."
        confirmLabel="Mark Moved Out"
        confirmVariant="danger"
        onConfirm={() => {
          if (moveOutTarget) {
            markTenantMovedOut(
              moveOutTarget.id,
              new Date().toISOString().slice(0, 10),
            );
          }
        }}
        onClose={() => setMoveOutTarget(null)}
      />
    </PageContainer>
  );
}
