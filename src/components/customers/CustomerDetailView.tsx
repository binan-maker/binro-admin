"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  CreditCard,
  Home,
  LifeBuoy,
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
  BUSINESS_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_VARIANTS,
  SETUP_STATUS_LABELS,
  SETUP_STATUS_VARIANTS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_VARIANTS,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_VARIANTS,
  TENANCY_STATUS_LABELS,
  TENANCY_STATUS_VARIANTS,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_PRIORITY_VARIANTS,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_VARIANTS,
  cn,
  computeCustomerSetupSummary,
  computeCustomerTotals,
  computeSubscriptionFinancials,
  computeSupportTicketsSummary,
  formatINR,
  formatShortDate,
} from "@/lib";
import { useCustomers } from "./CustomersProvider";
import { EntityActivitySection } from "@/components/activity";
import { CustomerFormModal } from "./CustomerFormModal";
import {
  CustomerStatusConfirm,
  type PendingStatusChange,
} from "./CustomerStatusConfirm";

type DetailTabId =
  | "overview"
  | "properties"
  | "tenants"
  | "subscriptions"
  | "payments"
  | "support"
  | "activity";

const DETAIL_TABS: ReadonlyArray<{ id: DetailTabId; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "properties", label: "Properties" },
  { id: "tenants", label: "Tenants" },
  { id: "subscriptions", label: "Subscriptions" },
  { id: "payments", label: "Payments" },
  { id: "support", label: "Support History" },
  { id: "activity", label: "Activity" },
];

export function CustomerDetailView() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab") as DetailTabId | null;
  const validInitialTab: DetailTabId = DETAIL_TABS.some(
    (tab) => tab.id === initialTabParam,
  )
    ? (initialTabParam as DetailTabId)
    : "overview";

  const {
    getCustomerById,
    getPropertiesByCustomerId,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
    getTenantsByCustomerId,
    getPaymentsByCustomerId,
    getSubscriptionsByCustomerId,
    getSubscriptionById,
    paymentRecords,
    refundRecords,
    getSupportByCustomerId,
    getActivityLogsByCustomerId,
    updateCustomer,
    changeAccountStatus,
  } = useCustomers();

  const [activeTab, setActiveTab] = useState<DetailTabId>(validInitialTab);
  const [editOpen, setEditOpen] = useState(false);
  const [pendingStatus, setPendingStatus] =
    useState<PendingStatusChange | null>(null);

  const customerId = decodeURIComponent(params.id ?? "");
  const customer = getCustomerById(customerId);

  if (!customer) {
    return (
      <PageContainer className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Customers", href: "/customers" },
            { label: "Not Found" },
          ]}
        />
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={Building2}
            title="Customer record not found"
            description={`No customer matches ID "${customerId}".`}
            action={
              <Link
                href="/customers"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Customers
              </Link>
            }
          />
        </SurfaceCard>
      </PageContainer>
    );
  }

  const properties = getPropertiesByCustomerId(customer.id);
  const customerTenants = getTenantsByCustomerId(customer.id);
  const totals = computeCustomerTotals(properties);
  const payments = getPaymentsByCustomerId(customer.id);
  const customerSubscriptions = getSubscriptionsByCustomerId(customer.id);
  const supportItems = getSupportByCustomerId(customer.id);
  const customerAuditLogs = getActivityLogsByCustomerId(customer.id);
  const setupSummary = computeCustomerSetupSummary(
    customer.id,
    propertyRecords,
    floors,
    rooms,
    beds,
    tenants,
  );

  const fullAddress = [
    customer.businessAddress,
    customer.city,
    customer.state,
    customer.pinCode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <PageContainer className="space-y-6">
      {/* Top breadcrumb + back link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Customers", href: "/customers" },
            { label: customer.ownerName },
          ]}
        />
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Customers
        </Link>
      </div>

      {/* Customer Profile Card */}
      <SurfaceCard className="bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {customer.ownerName}
              </h1>
              <span className="font-mono text-xs text-muted-foreground">
                {customer.id}
              </span>
            </div>

            <p className="text-sm text-muted-foreground">
              {customer.businessName} ·{" "}
              {BUSINESS_TYPE_LABELS[customer.businessType]}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <StatusTag
                variant={ACCOUNT_STATUS_VARIANTS[customer.accountStatus]}
              >
                Account: {ACCOUNT_STATUS_LABELS[customer.accountStatus]}
              </StatusTag>
              <StatusTag
                variant={
                  SUBSCRIPTION_STATUS_VARIANTS[customer.subscriptionStatus]
                }
              >
                Subscription:{" "}
                {SUBSCRIPTION_STATUS_LABELS[customer.subscriptionStatus]}
              </StatusTag>
              <StatusTag variant={SETUP_STATUS_VARIANTS[setupSummary.status]}>
                {SETUP_STATUS_LABELS[setupSummary.status]}
              </StatusTag>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
                {customer.email || "No email provided"}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Phone className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
                {customer.phone || "No phone provided"}
                {customer.altPhone ? ` / ${customer.altPhone}` : ""}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
                {fullAddress || "No address provided"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Customer
            </Button>

            {customer.accountStatus === "active" ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPendingStatus({ customer, nextStatus: "inactive" })
                  }
                >
                  Deactivate
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    setPendingStatus({ customer, nextStatus: "suspended" })
                  }
                >
                  Suspend
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  setPendingStatus({ customer, nextStatus: "active" })
                }
              >
                {customer.accountStatus === "suspended"
                  ? "Reactivate"
                  : "Activate"}
              </Button>
            )}
          </div>
        </div>
      </SurfaceCard>

      {/* Business Overview Strip */}
      <section aria-label="Customer business overview">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Properties", value: totals.properties, icon: Home },
            { label: "Total Rooms", value: totals.rooms, icon: Building2 },
            { label: "Total Beds", value: totals.beds, icon: BedDouble },
            { label: "Total Tenants", value: totals.tenants, icon: Users },
          ].map((metric) => {
            const Icon = metric.icon;
            return (
              <SurfaceCard key={metric.label} className="bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    {metric.label}
                  </span>
                  <Icon
                    className="h-4 w-4 text-subtle-foreground"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-1 text-[11px] text-subtle-foreground">
                  Summary
                </p>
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
            aria-label="Customer detail sections"
            className="flex min-w-max items-center gap-1"
          >
            {DETAIL_TABS.map((tab) => {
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
                  {tab.id === "properties" ? (
                    <span className="ml-1.5 font-mono text-xs text-subtle-foreground tabular-nums">
                      ({properties.length})
                    </span>
                  ) : null}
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

        {/* Tab Panels */}
        {activeTab === "overview" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SurfaceCard className="space-y-4 bg-surface">
              <h2 className="text-sm font-semibold text-foreground">
                Profile &amp; Registration
              </h2>
              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Customer ID</dt>
                  <dd className="mt-0.5 font-mono text-foreground">{customer.id}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Joined Date</dt>
                  <dd className="mt-0.5 text-foreground">
                    {formatShortDate(customer.joinedDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Business Type</dt>
                  <dd className="mt-0.5 text-foreground">
                    {BUSINESS_TYPE_LABELS[customer.businessType]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Setup Status</dt>
                  <dd className="mt-0.5 text-foreground">
                    {SETUP_STATUS_LABELS[setupSummary.status]}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">
                    Business Address
                  </dt>
                  <dd className="mt-0.5 text-foreground">
                    {fullAddress || "Not provided"}
                  </dd>
                </div>
              </dl>
            </SurfaceCard>

            <SurfaceCard className="space-y-4 bg-surface">
              <h2 className="text-sm font-semibold text-foreground">
                Admin Notes &amp; Quick Links
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {customer.adminNotes || "No internal notes recorded for this customer."}
              </p>
              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("properties")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  View Properties ({properties.length})
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <Link
                  href={`/properties?customer=${customer.id}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-brand transition-colors hover:bg-surface-muted"
                >
                  Manage Properties
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </SurfaceCard>

            <SurfaceCard className="space-y-5 bg-surface lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-foreground">
                  Setup Overview
                </h2>
                <StatusTag variant={SETUP_STATUS_VARIANTS[setupSummary.status]}>
                  {SETUP_STATUS_LABELS[setupSummary.status]}
                </StatusTag>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  {
                    label: "PROPERTY",
                    count: setupSummary.propertiesCount,
                    filledText: `${setupSummary.propertiesCount} created`,
                    emptyText: "Property not created yet",
                    done: setupSummary.propertiesCount > 0,
                  },
                  {
                    label: "FLOORS",
                    count: setupSummary.floorsCount,
                    filledText: `${setupSummary.floorsCount} configured`,
                    emptyText:
                      setupSummary.propertiesCount === 0
                        ? "Property not created yet"
                        : "Floors have not been added yet",
                    done: setupSummary.floorsCount > 0,
                  },
                  {
                    label: "ROOMS",
                    count: setupSummary.roomsCount,
                    filledText: `${setupSummary.roomsCount} created`,
                    emptyText:
                      setupSummary.propertiesCount === 0
                        ? "Property not created yet"
                        : "Rooms have not been configured yet",
                    done: setupSummary.roomsCount > 0,
                  },
                  {
                    label: "BEDS",
                    count: setupSummary.bedsCount,
                    filledText: `${setupSummary.bedsCount} configured`,
                    emptyText:
                      setupSummary.propertiesCount === 0
                        ? "Property not created yet"
                        : setupSummary.roomsCount === 0
                          ? "Rooms have not been configured yet"
                          : "Beds have not been configured yet",
                    done: setupSummary.bedsCount > 0,
                  },
                  {
                    label: "TENANTS",
                    count: setupSummary.tenantsCount,
                    filledText: `${setupSummary.tenantsCount} added`,
                    emptyText:
                      setupSummary.propertiesCount === 0
                        ? "Property not created yet"
                        : setupSummary.roomsCount === 0
                          ? "Rooms have not been configured yet"
                          : setupSummary.bedsCount === 0
                            ? "Beds have not been configured yet"
                            : "No tenants have been added yet",
                    done: setupSummary.tenantsCount > 0,
                  },
                ].map((step) => (
                  <div
                    key={step.label}
                    className="rounded-xl border border-border bg-surface px-4 py-3.5"
                  >
                    <p className="text-[11px] font-medium tracking-[0.06em] text-muted-foreground">
                      {step.label}
                    </p>
                    <p className="mt-2 text-sm font-medium text-foreground tabular-nums">
                      {step.done ? step.filledText : step.emptyText}
                    </p>
                  </div>
                ))}
              </div>

              {setupSummary.properties.length > 0 ? (
                <div className="space-y-2.5 border-t border-border pt-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    Property-level status
                  </p>
                  <ul className="divide-y divide-border/70 rounded-xl border border-border">
                    {setupSummary.properties.map((prop) => (
                      <li
                        key={prop.propertyId}
                        className="flex flex-col gap-2.5 bg-surface px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/properties/${prop.propertyId}`}
                            className="text-[13px] font-medium text-foreground transition-colors hover:text-brand"
                          >
                            {prop.propertyName}
                          </Link>
                          <p className="mt-0.5 text-muted-foreground tabular-nums">
                            {prop.floorsCount} floors · {prop.roomsCount} rooms ·{" "}
                            {prop.bedsCount} beds · {prop.tenantsCount} tenants
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <StatusTag variant={SETUP_STATUS_VARIANTS[prop.status]}>
                            {SETUP_STATUS_LABELS[prop.status]}
                          </StatusTag>
                          <Link
                            href={`/properties/${prop.propertyId}`}
                            className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
                          >
                            Open
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <Link
                  href={`/properties?customer=${customer.id}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  Properties
                </Link>
                <Link
                  href={`/rooms-beds`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  Rooms &amp; Beds
                </Link>
                <Link
                  href={`/tenants?customer=${customer.id}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  Tenants
                </Link>
                <Link
                  href={`/tenants/import`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-brand transition-colors hover:bg-brand-subtle"
                >
                  Import Tenants
                </Link>
              </div>
            </SurfaceCard>
          </div>
        ) : null}

        {activeTab === "properties" ? (
          <SurfaceCard padded={false} className="overflow-hidden bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Associated Properties
                </h2>
                <p className="text-xs text-muted-foreground">
                  One customer can own multiple PG properties.
                </p>
              </div>
              <Link
                href={`/properties?customer=${customer.id}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:opacity-80"
              >
                Open Properties Module
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {properties.length === 0 ? (
              <EmptyState
                icon={Home}
                title="No properties linked yet"
                description="This customer does not have any PG properties registered yet."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                      <th className="px-5 py-3">Property ID</th>
                      <th className="px-5 py-3">Property Name</th>
                      <th className="px-5 py-3">Location</th>
                      <th className="px-5 py-3 text-right">Rooms</th>
                      <th className="px-5 py-3 text-right">Beds</th>
                      <th className="px-5 py-3 text-right">Tenants</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {properties.map((prop) => (
                      <tr key={prop.id} className="bg-surface hover:bg-surface-muted/60">
                        <td className="px-5 py-3 font-mono text-xs text-foreground">
                          {prop.id}
                        </td>
                        <td className="px-5 py-3 font-medium text-foreground">
                          <Link
                            href={`/properties/${prop.id}`}
                            className="hover:text-brand hover:underline"
                          >
                            {prop.name}
                          </Link>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {prop.area}, {prop.city}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-xs tabular-nums">
                          {prop.roomCount}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-xs tabular-nums">
                          {prop.bedCount}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-xs tabular-nums">
                          {prop.tenantCount}
                        </td>
                        <td className="px-5 py-3">
                          <StatusTag
                            variant={
                              prop.status === "active"
                                ? "success"
                                : prop.status === "setup_pending"
                                  ? "warning"
                                  : "neutral"
                            }
                          >
                            {prop.status === "active"
                              ? "Active"
                              : prop.status === "setup_pending"
                                ? "Setup Pending"
                                : "Inactive"}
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

        {activeTab === "tenants" ? (
          <SurfaceCard padded={false} className="overflow-hidden bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Registered Tenants ({customerTenants.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Live tenant records across {properties.length} linked property(s).
                </p>
              </div>
              <Link
                href={`/tenants?customer=${customer.id}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:opacity-80"
              >
                Open in Tenants Module
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            {customerTenants.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No tenants assigned yet"
                description="Add tenants individually or run a spreadsheet bulk import from the Tenants module."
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
                    {customerTenants.slice(0, 12).map((tenant) => (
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

        {activeTab === "subscriptions" ? (
          <SurfaceCard className="space-y-4 bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-brand" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-foreground">
                  Subscription Summary
                </h2>
              </div>
              <StatusTag
                variant={
                  SUBSCRIPTION_STATUS_VARIANTS[customer.subscriptionStatus]
                }
              >
                {SUBSCRIPTION_STATUS_LABELS[customer.subscriptionStatus]}
              </StatusTag>
            </div>
            <p className="text-xs text-muted-foreground">
              Changing this customer&apos;s account status (Active / Inactive /
              Suspended) never automatically cancels or alters their subscription.
              Verifying a payment also never activates or renews a subscription automatically.
            </p>
            {customerSubscriptions.length === 0 ? (
              <p className="border-t border-border pt-4 text-xs text-muted-foreground">
                No subscription records are linked to this customer yet.
              </p>
            ) : (
              <ul className="divide-y divide-border rounded-lg border border-border">
                {customerSubscriptions.map((sub) => {
                  const fin = computeSubscriptionFinancials(
                    sub,
                    paymentRecords,
                    refundRecords,
                  );
                  return (
                    <li
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-3 bg-surface px-4 py-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/subscriptions/${sub.id}`}
                            className="font-mono font-semibold text-brand hover:underline"
                          >
                            {sub.id}
                          </Link>
                          <span className="font-medium text-foreground">
                            {sub.planName}
                          </span>
                          <StatusTag
                            variant={SUBSCRIPTION_LIFECYCLE_VARIANTS[sub.status]}
                          >
                            {SUBSCRIPTION_LIFECYCLE_LABELS[sub.status]}
                          </StatusTag>
                        </div>
                        <p className="text-muted-foreground">
                          Plan value: {formatINR(fin.totalDueInr)} · Verified net:{" "}
                          {formatINR(fin.netPaidInr)} · Renewal:{" "}
                          {sub.renewalDate
                            ? formatShortDate(sub.renewalDate)
                            : "Not scheduled"}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="block text-[11px] text-muted-foreground">
                            Outstanding
                          </span>
                          <span className="font-mono font-semibold text-foreground tabular-nums">
                            {formatINR(fin.outstandingInr)}
                          </span>
                        </div>
                        <Link
                          href={`/subscriptions/${sub.id}`}
                          className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
                        >
                          Manage
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </SurfaceCard>
        ) : null}

        {activeTab === "payments" ? (
          <SurfaceCard padded={false} className="overflow-hidden bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Subscription Payment History ({payments.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  BinRo software subscription payments only (excludes PG tenant rent).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/payments?record=1&customer=${customer.id}`}
                  className="inline-flex h-8 items-center rounded-lg bg-brand px-3 text-xs font-medium text-white hover:bg-brand-hover"
                >
                  Record Payment
                </Link>
                <Link
                  href={`/payments?customer=${customer.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:opacity-80"
                >
                  Open Ledger
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
            {payments.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="No subscription payments recorded"
                description="Record a manual UPI, bank transfer, or cash payment for this customer from Payments & Revenue."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                      <th className="px-5 py-3">Payment ID</th>
                      <th className="px-5 py-3">Subscription</th>
                      <th className="px-5 py-3">Method &amp; Ref</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {payments.map((pay) => {
                      const sub = pay.subscriptionId
                        ? getSubscriptionById(pay.subscriptionId)
                        : undefined;
                      return (
                        <tr
                          key={pay.id}
                          className="bg-surface hover:bg-surface-muted/60"
                        >
                          <td className="px-5 py-3 font-mono text-xs font-medium text-brand">
                            <Link
                              href={`/payments/${pay.id}`}
                              className="hover:underline"
                            >
                              {pay.id}
                            </Link>
                            <div className="text-[11px] font-normal text-subtle-foreground">
                              {pay.invoiceRef}
                            </div>
                          </td>
                          <td className="px-5 py-3 text-xs text-foreground">
                            {sub ? (
                              <Link
                                href={`/subscriptions/${sub.id}`}
                                className="hover:text-brand hover:underline"
                              >
                                {sub.planName}
                                <span className="block font-mono text-[11px] text-subtle-foreground">
                                  {sub.id}
                                </span>
                              </Link>
                            ) : (
                              <span className="text-subtle-foreground">
                                Unlinked
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-xs text-muted-foreground">
                            <span className="text-foreground">
                              {PAYMENT_METHOD_LABELS[pay.method]}
                            </span>
                            <span className="block font-mono text-[11px] text-subtle-foreground">
                              {pay.transactionRef || "—"}
                            </span>
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                            {formatShortDate(pay.paymentDate)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
                            {formatINR(pay.amountInr)}
                          </td>
                          <td className="px-5 py-3">
                            <StatusTag
                              variant={PAYMENT_STATUS_VARIANTS[pay.status]}
                            >
                              {PAYMENT_STATUS_LABELS[pay.status]}
                            </StatusTag>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </SurfaceCard>
        ) : null}

        {activeTab === "support" ? (() => {
          const ticketSummary = computeSupportTicketsSummary(supportItems);
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <SurfaceCard className="bg-surface p-4">
                  <span className="text-xs text-muted-foreground">Total Tickets</span>
                  <p className="mt-1.5 text-xl font-semibold text-foreground tabular-nums">
                    {ticketSummary.total}
                  </p>
                </SurfaceCard>
                <SurfaceCard className="bg-surface p-4">
                  <span className="text-xs text-muted-foreground">Open / Active</span>
                  <p className="mt-1.5 text-xl font-semibold text-brand tabular-nums">
                    {ticketSummary.activeOpen}
                  </p>
                </SurfaceCard>
                <SurfaceCard className="bg-surface p-4">
                  <span className="text-xs text-muted-foreground">Resolved</span>
                  <p className="mt-1.5 text-xl font-semibold text-success tabular-nums">
                    {ticketSummary.resolved}
                  </p>
                </SurfaceCard>
              </div>

              <SurfaceCard padded={false} className="overflow-hidden bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      Support Ticket History ({supportItems.length})
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Recent and historical support requests linked to this customer.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/support?create=1&customer=${customer.id}`}
                      className="inline-flex h-8 items-center rounded-lg bg-brand px-3 text-xs font-medium text-white hover:bg-brand-hover"
                    >
                      Create Ticket
                    </Link>
                    <Link
                      href="/support"
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:opacity-80"
                    >
                      Open Tickets Module
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                {supportItems.length === 0 ? (
                  <EmptyState
                    icon={LifeBuoy}
                    title="No support tickets logged"
                    description="Create a ticket to track support conversations and resolutions for this customer."
                  />
                ) : (
                  <ul className="divide-y divide-border">
                    {supportItems.map((ticket) => (
                      <li
                        key={ticket.id}
                        className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-0.5">
                          <Link
                            href={`/support/${ticket.id}`}
                            className="text-sm font-medium text-foreground hover:text-brand hover:underline"
                          >
                            {ticket.subject}
                          </Link>
                          <p className="font-mono text-xs text-muted-foreground">
                            {ticket.id} · {TICKET_CATEGORY_LABELS[ticket.category]} · Updated{" "}
                            {formatShortDate(ticket.updatedAt.slice(0, 10))}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusTag variant={TICKET_PRIORITY_VARIANTS[ticket.priority]}>
                            {TICKET_PRIORITY_LABELS[ticket.priority]}
                          </StatusTag>
                          <StatusTag variant={TICKET_STATUS_VARIANTS[ticket.status]}>
                            {TICKET_STATUS_LABELS[ticket.status]}
                          </StatusTag>
                          <Link
                            href={`/support/${ticket.id}`}
                            className="inline-flex h-7 items-center rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground hover:bg-surface-muted hover:text-brand"
                          >
                            Open
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </SurfaceCard>
            </div>
          );
        })() : null}

        {activeTab === "activity" ? (
          <EntityActivitySection
            title="Customer Activity History"
            subtitle="Only events linked to this customer (properties, tenant imports, subscriptions, payments, and support tickets)."
            logs={customerAuditLogs}
            viewAllHref={`/activity-logs?customer=${encodeURIComponent(customer.id)}`}
            emptyTitle="No activity recorded yet"
            emptyDescription="Edits, imports, payments, and status changes for this customer will appear here."
          />
        ) : null}
      </div>

      {/* Edit Modal */}
      <CustomerFormModal
        open={editOpen}
        mode="edit"
        initialCustomer={customer}
        onClose={() => setEditOpen(false)}
        onSubmit={(input) => updateCustomer(customer.id, input)}
      />

      {/* Status Confirmation */}
      <CustomerStatusConfirm
        pending={pendingStatus}
        onConfirm={(id, nextStatus) => changeAccountStatus(id, nextStatus)}
        onClose={() => setPendingStatus(null)}
      />
    </PageContainer>
  );
}
