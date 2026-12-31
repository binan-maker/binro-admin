"use client";

import { useEffect, useState } from "react";
import { Info, Paperclip, X } from "lucide-react";
import type { PaymentMethod, RecordPaymentInput } from "@/types";
import { Button, Input, Select, StatusTag } from "@/components/ui";
import { useCustomers } from "@/components/customers";
import {
  PAYMENT_METHOD_OPTIONS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_VARIANTS,
  computeSubscriptionFinancials,
  formatINR,
  getTodayIsoDate,
} from "@/lib";

interface RecordPaymentModalProps {
  open: boolean;
  defaultCustomerId?: string;
  defaultSubscriptionId?: string;
  onClose: () => void;
  onCreated?: (paymentId: string) => void;
}

export function RecordPaymentModal({
  open,
  defaultCustomerId = "",
  defaultSubscriptionId = "",
  onClose,
  onCreated,
}: RecordPaymentModalProps) {
  if (!open) return null;
  return (
    <RecordPaymentModalBody
      key={`${defaultCustomerId}-${defaultSubscriptionId}`}
      defaultCustomerId={defaultCustomerId}
      defaultSubscriptionId={defaultSubscriptionId}
      onClose={onClose}
      onCreated={onCreated}
    />
  );
}

function RecordPaymentModalBody({
  defaultCustomerId,
  defaultSubscriptionId,
  onClose,
  onCreated,
}: Omit<RecordPaymentModalProps, "open">) {
  const {
    customers,
    subscriptions,
    paymentRecords,
    refundRecords,
    recordPayment,
  } = useCustomers();

  const [customerId, setCustomerId] = useState(defaultCustomerId);
  const [subscriptionId, setSubscriptionId] = useState(defaultSubscriptionId);
  const [amountInput, setAmountInput] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [transactionRef, setTransactionRef] = useState("");
  const [paymentDate, setPaymentDate] = useState(() => getTodayIsoDate());
  const [dueDate, setDueDate] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [proofNote, setProofNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const customerSubscriptions = customerId
    ? subscriptions.filter((sub) => sub.customerId === customerId)
    : [];

  const selectedSubscription = subscriptionId
    ? customerSubscriptions.find((sub) => sub.id === subscriptionId)
    : undefined;

  const selectedFinancials = selectedSubscription
    ? computeSubscriptionFinancials(
        selectedSubscription,
        paymentRecords,
        refundRecords,
      )
    : undefined;

  const handleCustomerChange = (nextCustomerId: string) => {
    setCustomerId(nextCustomerId);
    const matching = subscriptions.filter((s) => s.customerId === nextCustomerId);
    setSubscriptionId(matching.length === 1 ? matching[0].id : "");
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!customerId) {
      setError("Please select an existing customer.");
      return;
    }

    const parsedAmount = Number(amountInput);
    if (!amountInput.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Enter a valid payment amount greater than ₹0.");
      return;
    }

    if (method === "upi" && !transactionRef.trim()) {
      setError("Enter the UPI transaction reference / UTR number.");
      return;
    }

    if (!paymentDate) {
      setError("Please select the payment date.");
      return;
    }

    const payload: RecordPaymentInput = {
      customerId,
      subscriptionId: subscriptionId || null,
      amountInr: parsedAmount,
      method,
      transactionRef,
      paymentDate,
      dueDate: dueDate || null,
      internalNotes,
      proofFileName: proofFileName || undefined,
      proofNote: proofNote || undefined,
    };

    const result = recordPayment(payload);
    if (!result.ok || !result.data) {
      setError(result.error ?? "Unable to record payment.");
      return;
    }

    onCreated?.(result.data.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-payment-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 my-8 w-full max-w-2xl rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]">
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <h2
              id="record-payment-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Record Subscription Payment
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Log a manual BinRo software subscription payment. Tenant rent is excluded.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="flex items-start gap-2.5 rounded-lg border border-brand-border bg-brand-subtle/60 px-3.5 py-2.5 text-xs text-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
            <span>
              All newly recorded payments start as{" "}
              <strong>Pending Verification</strong>. Verify manually after
              confirming settlement. Verifying a payment never automatically
              activates or renews a subscription.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Customer"
              value={customerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              options={[
                { value: "", label: "Select existing customer..." },
                ...customers.map((c) => ({
                  value: c.id,
                  label: `${c.ownerName} — ${c.businessName}`,
                })),
              ]}
              required
            />

            <Select
              label="Related Subscription"
              value={subscriptionId}
              onChange={(e) => {
                setSubscriptionId(e.target.value);
                setError(null);
              }}
              disabled={!customerId}
              options={[
                {
                  value: "",
                  label: !customerId
                    ? "Select customer first"
                    : customerSubscriptions.length === 0
                      ? "No subscriptions linked"
                      : "Optional / unlinked payment",
                },
                ...customerSubscriptions.map((sub) => ({
                  value: sub.id,
                  label: `${sub.id} · ${sub.planName} (${formatINR(sub.amountInr)})`,
                })),
              ]}
            />
          </div>

          {/* Live Subscription Context */}
          {customerId && customerSubscriptions.length > 0 ? (
            <div className="rounded-lg border border-border bg-surface p-3.5">
              {selectedSubscription && selectedFinancials ? (
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-medium text-foreground">
                        {selectedSubscription.id}
                      </span>
                      <span className="font-medium text-foreground">
                        {selectedSubscription.planName}
                      </span>
                      <StatusTag
                        variant={
                          SUBSCRIPTION_LIFECYCLE_VARIANTS[
                            selectedSubscription.status
                          ]
                        }
                      >
                        {
                          SUBSCRIPTION_LIFECYCLE_LABELS[
                            selectedSubscription.status
                          ]
                        }
                      </StatusTag>
                    </div>
                    <p className="text-muted-foreground">
                      Plan value: {formatINR(selectedFinancials.totalDueInr)} ·
                      Verified net paid:{" "}
                      {formatINR(selectedFinancials.netPaidInr)}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="block text-[11px] text-muted-foreground">
                      Outstanding Amount
                    </span>
                    <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                      {formatINR(selectedFinancials.outstandingInr)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p className="font-medium text-foreground">
                    Customer has {customerSubscriptions.length} subscription
                    {customerSubscriptions.length === 1 ? "" : "s"}:
                  </p>
                  <p>
                    {customerSubscriptions
                      .map(
                        (s) =>
                          `${s.id} (${s.planName} · ${SUBSCRIPTION_LIFECYCLE_LABELS[s.status]})`,
                      )
                      .join(", ")}
                  </p>
                </div>
              )}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Payment Amount (INR)"
              type="number"
              min="1"
              step="0.01"
              inputMode="decimal"
              placeholder="e.g. 18000"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                setError(null);
              }}
              required
            />

            <Select
              label="Payment Method"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
              options={PAYMENT_METHOD_OPTIONS}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label={
                method === "upi"
                  ? "Transaction Ref / UTR *"
                  : "Transaction Reference"
              }
              placeholder={
                method === "upi" ? "e.g. UTR635012345678" : "NEFT / receipt ref"
              }
              value={transactionRef}
              onChange={(e) => {
                setTransactionRef(e.target.value);
                setError(null);
              }}
              className="sm:col-span-1"
            />
            <Input
              label="Payment Date"
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              required
            />
            <Input
              label="Due Date (Optional)"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-surface p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground">
              <Paperclip className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
              <span>Payment Proof Attachment (Placeholder)</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="File Name"
                placeholder="e.g. upi-receipt-dec.png"
                value={proofFileName}
                onChange={(e) => setProofFileName(e.target.value)}
              />
              <Input
                label="Proof Note"
                placeholder="Optional screenshot note"
                value={proofNote}
                onChange={(e) => setProofNote(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="payment-internal-notes"
              className="block text-sm font-medium text-foreground"
            >
              Internal Notes
            </label>
            <textarea
              id="payment-internal-notes"
              rows={2}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Admin-only notes about this payment..."
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
            />
          </div>

          {error ? (
            <p
              className="rounded-lg border border-error/30 bg-error/5 px-3 py-2 text-xs text-error"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button variant="outline" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Record Payment
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
