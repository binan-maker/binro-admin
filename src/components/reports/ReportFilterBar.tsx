"use client";

import { RotateCcw } from "lucide-react";
import type {
  Customer,
  PaymentMethod,
  PaymentStatus,
  Property,
  ReportCategoryKey,
  ReportFilters,
  SubscriptionLifecycleStatus,
  TicketPriority,
  TicketStatus,
} from "@/types";
import { Button, Select } from "@/components/ui";
import {
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  SUBSCRIPTION_LIFECYCLE_OPTIONS,
  TICKET_PRIORITY_OPTIONS,
  TICKET_STATUS_OPTIONS,
} from "@/lib";

interface ReportFilterBarProps {
  category: ReportCategoryKey;
  filters: ReportFilters;
  customers: readonly Customer[];
  properties: readonly Property[];
  hasActiveFilters: boolean;
  onChange: (patch: Partial<ReportFilters>) => void;
  onReset: () => void;
}

export function ReportFilterBar({
  category,
  filters,
  customers,
  properties,
  hasActiveFilters,
  onChange,
  onReset,
}: ReportFilterBarProps) {
  const showPropertyFilter =
    category === "overview" ||
    category === "properties" ||
    category === "tenants" ||
    category === "support";
  const showSubscriptionStatus =
    category === "customers" || category === "subscriptions";
  const showPaymentFilters = category === "revenue";
  const showTicketFilters = category === "support";

  const filteredProperties = filters.customerId
    ? properties.filter((p) => p.customerId === filters.customerId)
    : properties;

  const customerOptions = [
    { value: "", label: "All Customers" },
    ...customers.map((c) => ({
      value: c.id,
      label: c.ownerName,
    })),
  ];

  const propertyOptions = [
    { value: "", label: "All Properties" },
    ...filteredProperties.map((p) => ({
      value: p.id,
      label: p.name,
    })),
  ];

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <div className="w-[170px]">
        <Select
          aria-label="Customer"
          className="h-9 text-xs"
          value={filters.customerId}
          options={customerOptions}
          onChange={(e) => {
            const nextCustomerId = e.target.value;
            const currentPropValid =
              !filters.propertyId ||
              !nextCustomerId ||
              properties.some(
                (p) =>
                  p.id === filters.propertyId &&
                  p.customerId === nextCustomerId,
              );
            onChange({
              customerId: nextCustomerId,
              propertyId: currentPropValid ? filters.propertyId : "",
            });
          }}
        />
      </div>

      {showPropertyFilter ? (
        <div className="w-[180px]">
          <Select
            aria-label="Property"
            className="h-9 text-xs"
            value={filters.propertyId}
            options={propertyOptions}
            onChange={(e) => onChange({ propertyId: e.target.value })}
          />
        </div>
      ) : null}

      {showSubscriptionStatus ? (
        <div className="w-[155px]">
          <Select
            aria-label="Subscription Status"
            className="h-9 text-xs"
            value={filters.subscriptionStatus}
            options={[
              { value: "", label: "All Statuses" },
              ...SUBSCRIPTION_LIFECYCLE_OPTIONS,
            ]}
            onChange={(e) =>
              onChange({
                subscriptionStatus: e.target.value as
                  | ""
                  | SubscriptionLifecycleStatus,
              })
            }
          />
        </div>
      ) : null}

      {showPaymentFilters ? (
        <>
          <div className="w-[160px]">
            <Select
              aria-label="Payment Status"
              className="h-9 text-xs"
              value={filters.paymentStatus}
              options={[
                { value: "", label: "All Statuses" },
                ...PAYMENT_STATUS_OPTIONS,
              ]}
              onChange={(e) =>
                onChange({
                  paymentStatus: e.target.value as "" | PaymentStatus,
                })
              }
            />
          </div>
          <div className="w-[150px]">
            <Select
              aria-label="Payment Method"
              className="h-9 text-xs"
              value={filters.paymentMethod}
              options={[
                { value: "", label: "All Methods" },
                ...PAYMENT_METHOD_OPTIONS,
              ]}
              onChange={(e) =>
                onChange({
                  paymentMethod: e.target.value as "" | PaymentMethod,
                })
              }
            />
          </div>
        </>
      ) : null}

      {showTicketFilters ? (
        <>
          <div className="w-[155px]">
            <Select
              aria-label="Status"
              className="h-9 text-xs"
              value={filters.ticketStatus}
              options={[
                { value: "", label: "All Statuses" },
                ...TICKET_STATUS_OPTIONS,
              ]}
              onChange={(e) =>
                onChange({
                  ticketStatus: e.target.value as "" | TicketStatus,
                })
              }
            />
          </div>
          <div className="w-[145px]">
            <Select
              aria-label="Priority"
              className="h-9 text-xs"
              value={filters.ticketPriority}
              options={[
                { value: "", label: "All Priorities" },
                ...TICKET_PRIORITY_OPTIONS,
              ]}
              onChange={(e) =>
                onChange({
                  ticketPriority: e.target.value as "" | TicketPriority,
                })
              }
            />
          </div>
        </>
      ) : null}

      {hasActiveFilters ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </Button>
      ) : null}
    </div>
  );
}
