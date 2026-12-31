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
      label: `${c.ownerName} (${c.businessName})`,
    })),
  ];

  const propertyOptions = [
    { value: "", label: "All Properties" },
    ...filteredProperties.map((p) => ({
      value: p.id,
      label: `${p.name} (${p.address.city})`,
    })),
  ];

  return (
    <div className="no-print rounded-xl border border-border bg-surface p-4 shadow-subtle">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <Select
            label="Customer"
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

          {showPropertyFilter ? (
            <Select
              label="Property"
              value={filters.propertyId}
              options={propertyOptions}
              onChange={(e) => onChange({ propertyId: e.target.value })}
            />
          ) : null}

          {showSubscriptionStatus ? (
            <Select
              label="Subscription Status"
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
          ) : null}

          {showPaymentFilters ? (
            <>
              <Select
                label="Payment Status"
                value={filters.paymentStatus}
                options={[
                  { value: "", label: "All Payment Statuses" },
                  ...PAYMENT_STATUS_OPTIONS,
                ]}
                onChange={(e) =>
                  onChange({
                    paymentStatus: e.target.value as "" | PaymentStatus,
                  })
                }
              />
              <Select
                label="Payment Method"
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
            </>
          ) : null}

          {showTicketFilters ? (
            <>
              <Select
                label="Ticket Status"
                value={filters.ticketStatus}
                options={[
                  { value: "", label: "All Ticket Statuses" },
                  ...TICKET_STATUS_OPTIONS,
                ]}
                onChange={(e) =>
                  onChange({
                    ticketStatus: e.target.value as "" | TicketStatus,
                  })
                }
              />
              <Select
                label="Ticket Priority"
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
            </>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center justify-end">
          <Button
            variant="outline"
            size="md"
            onClick={onReset}
            disabled={!hasActiveFilters}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Filters
          </Button>
        </div>
      </div>
    </div>
  );
}
