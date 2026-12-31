"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRightLeft,
  BedDouble,
  CalendarClock,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Users,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  EmptyState,
  PageContainer,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  GENDER_LABELS,
  TENANCY_STATUS_LABELS,
  TENANCY_STATUS_VARIANTS,
  formatINR,
  formatShortDate,
} from "@/lib";
import { useCustomers } from "@/components/customers";
import { MoveTenantModal } from "./MoveTenantModal";
import { TenantFormModal } from "./TenantFormModal";

export function TenantDetailView() {
  const params = useParams<{ id: string }>();
  const tenantId = decodeURIComponent(params.id ?? "");

  const {
    customers,
    propertyRecords,
    floors,
    rooms,
    beds,
    getTenantById,
    getCustomerById,
    getPropertyById,
    getFloorById,
    getRoomById,
    getBedById,
    updateTenant,
    moveTenantBed,
    startNoticePeriod,
    markTenantMovedOut,
  } = useCustomers();

  const [editOpen, setEditOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);
  const [confirmNotice, setConfirmNotice] = useState(false);
  const [confirmMoveOut, setConfirmMoveOut] = useState(false);

  const tenant = getTenantById(tenantId);

  if (!tenant) {
    return (
      <PageContainer className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Tenants", href: "/tenants" },
            { label: "Not Found" },
          ]}
        />
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={Users}
            title="Tenant record not found"
            description={`No demo tenant matches ID "${tenantId}". Because this stage uses temporary in-memory state, newly created or imported tenants reset on full page reload.`}
            action={
              <Link
                href="/tenants"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Tenants
              </Link>
            }
          />
        </SurfaceCard>
      </PageContainer>
    );
  }

  const customer = getCustomerById(tenant.accommodation.customerId);
  const property = getPropertyById(tenant.accommodation.propertyId);
  const floor = getFloorById(tenant.accommodation.floorId);
  const room = getRoomById(tenant.accommodation.roomId);
  const bed = tenant.accommodation.bedId
    ? getBedById(tenant.accommodation.bedId)
    : undefined;

  const isClosed =
    tenant.tenancy.status === "moved_out" ||
    tenant.tenancy.status === "cancelled";

  return (
    <PageContainer className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Tenants", href: "/tenants" },
            { label: tenant.fullName },
          ]}
        />
        <Link
          href="/tenants"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Tenants
        </Link>
      </div>

      {/* Header Card */}
      <SurfaceCard className="bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {tenant.fullName}
              </h1>
              <span className="font-mono text-xs text-muted-foreground">
                {tenant.id}
              </span>
              <StatusTag variant={TENANCY_STATUS_VARIANTS[tenant.tenancy.status]}>
                {TENANCY_STATUS_LABELS[tenant.tenancy.status]}
              </StatusTag>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Phone className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
                {tenant.contact.phone || "No phone"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
                {tenant.contact.email || "No email"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
                {tenant.contact.address || "No address provided"}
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
              Edit Tenant
            </Button>
            {!isClosed ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMoveOpen(true)}
              >
                <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Move Bed
              </Button>
            ) : null}
            {tenant.tenancy.status === "active" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmNotice(true)}
              >
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                Notice Period
              </Button>
            ) : null}
            {!isClosed ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmMoveOut(true)}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Mark Moved Out
              </Button>
            ) : null}
          </div>
        </div>
      </SurfaceCard>

      {/* Profile & Accommodation Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SurfaceCard className="space-y-4 bg-surface">
          <h2 className="text-sm font-semibold text-foreground">
            Current Accommodation
          </h2>
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Customer</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {customer ? (
                  <Link
                    href={`/customers/${customer.id}`}
                    className="hover:text-brand hover:underline"
                  >
                    {customer.businessName}
                  </Link>
                ) : (
                  tenant.accommodation.customerId
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Property</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {property ? (
                  <Link
                    href={`/properties/${property.id}`}
                    className="hover:text-brand hover:underline"
                  >
                    {property.name}
                  </Link>
                ) : (
                  tenant.accommodation.propertyId
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Floor</dt>
              <dd className="mt-0.5 text-foreground">{floor?.name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Room</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {room ? (
                  <Link
                    href={`/rooms-beds/${room.id}`}
                    className="hover:text-brand hover:underline"
                  >
                    Room {room.roomNumber}
                  </Link>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Assigned Bed</dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-foreground">
                <BedDouble className="h-4 w-4 text-brand" aria-hidden="true" />
                {bed
                  ? `${bed.label} (${bed.id})`
                  : isClosed
                    ? "Released on move-out"
                    : "Unassigned"}
              </dd>
            </div>
          </dl>
        </SurfaceCard>

        <SurfaceCard className="space-y-4 bg-surface">
          <h2 className="text-sm font-semibold text-foreground">
            Tenancy &amp; Contact Details
          </h2>
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Joining Date</dt>
              <dd className="mt-0.5 font-mono text-xs text-foreground">
                {formatShortDate(tenant.tenancy.joiningDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Gender</dt>
              <dd className="mt-0.5 text-foreground">
                {GENDER_LABELS[tenant.gender]}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Monthly Rent</dt>
              <dd className="mt-0.5 font-mono text-sm font-medium text-foreground tabular-nums">
                {formatINR(tenant.tenancy.monthlyRent)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Security Deposit</dt>
              <dd className="mt-0.5 font-mono text-sm font-medium text-foreground tabular-nums">
                {formatINR(tenant.tenancy.securityDeposit)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Expected Move-out</dt>
              <dd className="mt-0.5 font-mono text-xs text-foreground">
                {tenant.tenancy.expectedMoveOutDate
                  ? formatShortDate(tenant.tenancy.expectedMoveOutDate)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Actual Move-out</dt>
              <dd className="mt-0.5 font-mono text-xs text-foreground">
                {tenant.tenancy.actualMoveOutDate
                  ? formatShortDate(tenant.tenancy.actualMoveOutDate)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Emergency Contact</dt>
              <dd className="mt-0.5 text-xs text-foreground">
                {tenant.contact.emergencyContactName || "—"}
                {tenant.contact.emergencyContactPhone
                  ? ` (${tenant.contact.emergencyContactPhone})`
                  : ""}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">ID Reference</dt>
              <dd className="mt-0.5 font-mono text-xs text-foreground">
                {tenant.idType}
                {tenant.idReference ? ` · ${tenant.idReference}` : ""}
              </dd>
            </div>
          </dl>
          {tenant.adminNotes ? (
            <div className="border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Notes: </span>
              {tenant.adminNotes}
            </div>
          ) : null}
        </SurfaceCard>
      </div>

      {/* Tenancy History */}
      <SurfaceCard padded={false} className="overflow-hidden bg-surface">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">
            Tenancy History
          </h2>
          <p className="text-xs text-muted-foreground">
            Bed transfers and move-outs preserve every historical stay record.
          </p>
        </div>

        {tenant.history.length === 0 ? (
          <EmptyState
            icon={BedDouble}
            title="No bed history recorded yet"
            description="History records are appended automatically whenever a bed is assigned, transferred, or released."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-3">Property</th>
                  <th className="px-5 py-3">Room / Bed</th>
                  <th className="px-5 py-3">Move-in</th>
                  <th className="px-5 py-3">Move-out</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tenant.history.map((entry) => (
                  <tr key={entry.id} className="bg-surface">
                    <td className="px-5 py-3 font-medium text-foreground">
                      <Link
                        href={`/properties/${entry.propertyId}`}
                        className="hover:text-brand hover:underline"
                      >
                        {entry.propertyName}
                      </Link>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-foreground">
                      Rm {entry.roomNumber} · {entry.bedLabel}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {formatShortDate(entry.moveInDate)}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {entry.moveOutDate
                        ? formatShortDate(entry.moveOutDate)
                        : "Current"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusTag variant={TENANCY_STATUS_VARIANTS[entry.status]}>
                        {TENANCY_STATUS_LABELS[entry.status]}
                      </StatusTag>
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {entry.note || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>

      <TenantFormModal
        open={editOpen}
        mode="edit"
        customers={customers}
        properties={propertyRecords}
        floors={floors}
        rooms={rooms}
        beds={beds}
        initialTenant={tenant}
        onClose={() => setEditOpen(false)}
        onSubmit={(input) => updateTenant(tenant.id, input)}
      />

      <MoveTenantModal
        tenant={moveOpen ? tenant : null}
        properties={propertyRecords}
        floors={floors}
        rooms={rooms}
        beds={beds}
        onClose={() => setMoveOpen(false)}
        onMove={moveTenantBed}
      />

      <ConfirmDialog
        open={confirmNotice}
        title={`Start notice period for ${tenant.fullName}?`}
        description="The tenant stays assigned to their bed while on notice. Expected move-out date will be set 30 days from today."
        confirmLabel="Start Notice Period"
        onConfirm={() => {
          const expected = new Date(Date.now() + 30 * 86400 * 1000)
            .toISOString()
            .slice(0, 10);
          startNoticePeriod(tenant.id, expected);
        }}
        onClose={() => setConfirmNotice(false)}
      />

      <ConfirmDialog
        open={confirmMoveOut}
        title={`Mark ${tenant.fullName} as Moved Out?`}
        description="This releases their assigned bed immediately (making it Available) and retains their complete tenancy history."
        confirmLabel="Mark Moved Out"
        confirmVariant="danger"
        onConfirm={() =>
          markTenantMovedOut(tenant.id, new Date().toISOString().slice(0, 10))
        }
        onClose={() => setConfirmMoveOut(false)}
      />
    </PageContainer>
  );
}
