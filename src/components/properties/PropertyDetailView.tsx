"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  DoorOpen,
  Home,
  Layers,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Receipt,
  Users,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  EmptyState,
  PageContainer,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  ACCOUNT_STATUS_LABELS,
  ACCOUNT_STATUS_VARIANTS,
  PROPERTY_STATUS_LABELS,
  PROPERTY_STATUS_VARIANTS,
  PROPERTY_TYPE_LABELS,
  TENANCY_STATUS_LABELS,
  TENANCY_STATUS_VARIANTS,
  cn,
  formatFullAddress,
  formatShortDate,
  getAvailableBeds,
} from "@/lib";
import { useCustomers } from "@/components/customers";
import { EntityActivitySection } from "@/components/activity";
import { PropertyFormModal } from "./PropertyFormModal";
import {
  PropertyStatusConfirm,
  type PendingPropertyStatusChange,
} from "./PropertyStatusConfirm";

type PropertyTabId = "overview" | "rooms" | "tenants" | "finance" | "activity";

const PROPERTY_TABS: ReadonlyArray<{ id: PropertyTabId; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "rooms", label: "Rooms & Beds" },
  { id: "tenants", label: "Tenants" },
  { id: "finance", label: "Finance" },
  { id: "activity", label: "Activity" },
];

export function PropertyDetailView() {
  const params = useParams<{ id: string }>();
  const {
    customers,
    getPropertyById,
    getCustomerById,
    getActivityLogsByPropertyId,
    getTenantsByPropertyId,
    updateProperty,
    changePropertyStatus,
  } = useCustomers();

  const [activeTab, setActiveTab] = useState<PropertyTabId>("overview");
  const [editOpen, setEditOpen] = useState(false);
  const [pendingStatus, setPendingStatus] =
    useState<PendingPropertyStatusChange | null>(null);

  const propertyId = decodeURIComponent(params.id ?? "");
  const property = getPropertyById(propertyId);

  if (!property) {
    return (
      <PageContainer className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Properties", href: "/properties" },
            { label: "Not Found" },
          ]}
        />
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={Home}
            title="Property record not found"
            description={`No demo property matches ID "${propertyId}". Because Stage 5 uses temporary in-memory demo data, newly added properties reset on a full browser reload.`}
            action={
              <Link
                href="/properties"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Properties
              </Link>
            }
          />
        </SurfaceCard>
      </PageContainer>
    );
  }

  const owner = getCustomerById(property.customerId);
  const propertyTenants = getTenantsByPropertyId(property.id);
  const availableBeds = getAvailableBeds(property);
  const propertyAuditLogs = getActivityLogsByPropertyId(property.id);
  const fullAddress = formatFullAddress(property.address);

  const stats = [
    { label: "Total Floors", value: property.floors, icon: Layers },
    { label: "Total Rooms", value: property.roomCount, icon: DoorOpen },
    { label: "Total Beds", value: property.totalBeds, icon: BedDouble },
    { label: "Occupied Beds", value: property.occupiedBeds, icon: Users },
    { label: "Available Beds", value: availableBeds, icon: Home },
    { label: "Active Tenants", value: property.occupiedBeds, icon: Building2 },
  ];

  return (
    <PageContainer className="space-y-6">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Properties", href: "/properties" },
            { label: property.name },
          ]}
        />
        <Link
          href="/properties"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Properties
        </Link>
      </div>

      {/* Property Profile & Owning Customer */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SurfaceCard className="bg-surface p-5 sm:p-6 lg:col-span-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                  {property.name}
                </h1>
                <span className="font-mono text-xs text-muted-foreground">
                  {property.id}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusTag variant={PROPERTY_STATUS_VARIANTS[property.status]}>
                  {PROPERTY_STATUS_LABELS[property.status]}
                </StatusTag>
                <StatusTag variant="brand">
                  {PROPERTY_TYPE_LABELS[property.propertyType]}
                </StatusTag>
              </div>

              {property.description ? (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {property.description}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
                  {fullAddress}
                </span>
                {property.contactPhone ? (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Phone className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
                    {property.contactPhone}
                  </span>
                ) : null}
                {property.contactEmail ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
                    {property.contactEmail}
                  </span>
                ) : null}
              </div>

              <p className="pt-1 text-[11px] text-subtle-foreground">
                Created {formatShortDate(property.createdAt)} · Last updated{" "}
                {formatShortDate(property.updatedAt)}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Property
              </Button>

              {property.status !== "active" ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    setPendingStatus({ property, nextStatus: "active" })
                  }
                >
                  Activate
                </Button>
              ) : (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    setPendingStatus({ property, nextStatus: "inactive" })
                  }
                >
                  Deactivate
                </Button>
              )}
            </div>
          </div>
        </SurfaceCard>

        {/* Owning Customer Card */}
        <SurfaceCard className="flex flex-col justify-between bg-surface p-5 lg:col-span-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Owning Customer
              </h2>
              {owner ? (
                <StatusTag variant={ACCOUNT_STATUS_VARIANTS[owner.accountStatus]}>
                  {ACCOUNT_STATUS_LABELS[owner.accountStatus]}
                </StatusTag>
              ) : null}
            </div>

            {owner ? (
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Owner Name</dt>
                  <dd className="font-medium text-foreground">{owner.ownerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Business Name</dt>
                  <dd className="text-foreground">{owner.businessName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Customer ID</dt>
                  <dd className="font-mono text-xs text-foreground">{owner.id}</dd>
                </div>
                <div className="grid grid-cols-1 gap-1.5 pt-1 text-xs text-muted-foreground">
                  <span>{owner.email || "No email"}</span>
                  <span className="font-mono">{owner.phone || "No phone"}</span>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-muted-foreground">
                Customer ID: {property.customerId}
              </p>
            )}
          </div>

          {owner ? (
            <div className="mt-4 border-t border-border pt-3">
              <Link
                href={`/customers/${owner.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:opacity-80"
              >
                View Customer Details
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </SurfaceCard>
      </div>

      {/* 6 Property Statistics */}
      <section aria-label="Property statistics">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <SurfaceCard key={stat.label} className="bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </span>
                  <Icon
                    className="h-3.5 w-3.5 text-subtle-foreground"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] text-subtle-foreground">Demo data</p>
              </SurfaceCard>
            );
          })}
        </div>
      </section>

      {/* Tabs */}
      <div className="space-y-4">
        <div className="overflow-x-auto border-b border-border">
          <div
            role="tablist"
            aria-label="Property detail sections"
            className="flex min-w-max items-center gap-1"
          >
            {PROPERTY_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative whitespace-nowrap px-3.5 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "text-brand"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label}
                  {isActive ? (
                    <span
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-brand"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "overview" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SurfaceCard className="space-y-4 bg-surface">
              <h2 className="text-sm font-semibold text-foreground">
                Property Configuration &amp; Address
              </h2>
              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Property Type</dt>
                  <dd className="mt-0.5 text-foreground">
                    {PROPERTY_TYPE_LABELS[property.propertyType]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Floors</dt>
                  <dd className="mt-0.5 font-mono text-foreground tabular-nums">
                    {property.floors}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">City / State</dt>
                  <dd className="mt-0.5 text-foreground">
                    {property.address.city}, {property.address.state}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">PIN Code</dt>
                  <dd className="mt-0.5 font-mono text-foreground">
                    {property.address.pinCode}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Full Address</dt>
                  <dd className="mt-0.5 text-foreground">{fullAddress}</dd>
                </div>
              </dl>
            </SurfaceCard>

            <SurfaceCard className="space-y-4 bg-surface">
              <h2 className="text-sm font-semibold text-foreground">
                Internal Admin Notes &amp; Quick Links
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {property.adminNotes || "No internal notes added for this property."}
              </p>
              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <Link
                  href={`/rooms-beds?property=${property.id}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  View Rooms &amp; Beds
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={`/tenants?property=${property.id}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  View Tenants
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                {property.status !== "under_setup" ? (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingStatus({ property, nextStatus: "under_setup" })
                    }
                    className="inline-flex h-8 items-center rounded-lg border border-border bg-surface px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                  >
                    Mark Under Setup
                  </button>
                ) : null}
              </div>
            </SurfaceCard>
          </div>
        ) : null}

        {activeTab === "rooms" ? (
          <SurfaceCard className="bg-surface p-0">
            <EmptyState
              icon={BedDouble}
              title={`${property.roomCount} rooms · ${property.totalBeds} beds (${availableBeds} available)`}
              description="Manage floors, room capacities, bed labels, and live bed occupancy inside the Rooms & Beds module."
              action={
                <Link
                  href={`/rooms-beds?property=${property.id}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  Open Rooms &amp; Beds
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          </SurfaceCard>
        ) : null}

        {activeTab === "tenants" ? (
          <SurfaceCard padded={false} className="overflow-hidden bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Property Tenants ({propertyTenants.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Residents currently assigned or historically linked to {property.name}.
                </p>
              </div>
              <Link
                href={`/tenants?property=${property.id}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:opacity-80"
              >
                Manage in Tenants Module
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            {propertyTenants.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No tenants assigned to this property"
                description="Add an individual tenant or bulk import a spreadsheet from the Tenants module."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                      <th className="px-5 py-3">Tenant ID</th>
                      <th className="px-5 py-3">Name</th>
                      <th className="px-5 py-3">Phone</th>
                      <th className="px-5 py-3">Joining Date</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {propertyTenants.map((tenant) => (
                      <tr key={tenant.id} className="bg-surface hover:bg-surface-muted/60">
                        <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                          {tenant.id}
                        </td>
                        <td className="px-5 py-3 font-medium text-foreground">
                          <Link
                            href={`/tenants/${tenant.id}`}
                            className="hover:text-brand hover:underline"
                          >
                            {tenant.fullName}
                          </Link>
                        </td>
                        <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                          {tenant.contact.phone || "—"}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                          {formatShortDate(tenant.tenancy.joiningDate)}
                        </td>
                        <td className="px-5 py-3">
                          <StatusTag variant={TENANCY_STATUS_VARIANTS[tenant.tenancy.status]}>
                            {TENANCY_STATUS_LABELS[tenant.tenancy.status]}
                          </StatusTag>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SurfaceCard>
        ) : null}

        {activeTab === "finance" ? (
          <SurfaceCard className="bg-surface p-0">
            <EmptyState
              icon={Receipt}
              title="No property-level finance summary yet"
              description="BinRo tracks verified subscription billing at the customer account level. Tenant rent records remain separate and are not mixed into BinRo subscription revenue."
              action={
                <Link
                  href="/payments"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  Open Payments &amp; Revenue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          </SurfaceCard>
        ) : null}

        {activeTab === "activity" ? (
          <EntityActivitySection
            title="Property Activity History"
            subtitle="Unified audit events linked to this property, its rooms, beds, tenants, and imports."
            logs={propertyAuditLogs}
            viewAllHref={`/activity-logs?property=${encodeURIComponent(property.id)}`}
            emptyTitle="No property activity logged yet"
            emptyDescription="Property edits, room/bed changes, and status updates made during this demo session will appear here."
          />
        ) : null}
      </div>

      {/* Edit Modal */}
      <PropertyFormModal
        open={editOpen}
        mode="edit"
        customers={customers}
        initialProperty={property}
        onClose={() => setEditOpen(false)}
        onSubmit={(input) => updateProperty(property.id, input)}
      />

      {/* Status Confirmation */}
      <PropertyStatusConfirm
        pending={pendingStatus}
        onConfirm={(id, nextStatus) => changePropertyStatus(id, nextStatus)}
        onClose={() => setPendingStatus(null)}
      />
    </PageContainer>
  );
}
