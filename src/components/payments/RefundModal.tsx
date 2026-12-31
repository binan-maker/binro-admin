"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import type { PaymentRecord, RefundType } from "@/types";
import { Button, Input } from "@/components/ui";
import { useCustomers } from "@/components/customers";
import {
  formatINR,
  getRefundableBalance,
  getRefundedAmountForPayment,
  getTodayIsoDate,
} from "@/lib";

interface RefundModalProps {
  open: boolean;
  payment: PaymentRecord;
  onClose: () => void;
}

export function RefundModal({ open, payment, onClose }: RefundModalProps) {
  if (!open) return null;
  return <RefundModalBody key={payment.id} payment={payment} onClose={onClose} />;
}

function RefundModalBody({
  payment,
  onClose,
}: {
  payment: PaymentRecord;
  onClose: () => void;
}) {
  const { refundRecords, recordRefund } = useCustomers();
  const alreadyRefunded = getRefundedAmountForPayment(payment.id, refundRecords);
  const remainingRefundable = getRefundableBalance(payment, refundRecords);

  const [refundType, setRefundType] = useState<RefundType>("partial");
  const [amountInput, setAmountInput] = useState("");
  const [reason, setReason] = useState("");
  const [refundDate, setRefundDate] = useState(() => getTodayIsoDate());
  const [transactionRef, setTransactionRef] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleTypeChange = (nextType: RefundType) => {
    setRefundType(nextType);
    setError(null);
    if (nextType === "full") {
      setAmountInput(String(remainingRefundable));
    } else if (Number(amountInput) === remainingRefundable) {
      setAmountInput("");
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsedAmount = Number(amountInput);
    if (
      !amountInput.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      setError("Enter a valid refund amount greater than ₹0.");
      return;
    }
    if (parsedAmount > remainingRefundable) {
      setError(
        `Refund cannot exceed the remaining refundable balance of ${formatINR(remainingRefundable)}.`,
      );
      return;
    }
    if (!reason.trim()) {
      setError("Please provide a refund reason.");
      return;
    }
    if (!refundDate) {
      setError("Please select the refund date.");
      return;
    }

    const result = recordRefund({
      paymentId: payment.id,
      type: refundType,
      amountInr: parsedAmount,
      reason,
      refundDate,
      transactionRef,
      internalNotes,
    });

    if (!result.ok) {
      setError(result.error ?? "Unable to record refund.");
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-refund-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/15 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 my-8 w-full max-w-lg rounded-xl border border-border bg-surface shadow-[var(--shadow-popover)]">
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <h2
              id="record-refund-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Record Refund — {payment.id}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Administrative record only. Original payment details remain preserved.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close refund dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-subtle-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning/5 px-3.5 py-2.5 text-xs text-foreground">
            <AlertTriangle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning"
              aria-hidden="true"
            />
            <span>
              BinRo Admin does <strong>not</strong> transfer funds. Only record
              refunds already completed outside the application.
            </span>
          </div>

          <dl className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-surface p-3 text-xs">
            <div>
              <dt className="text-muted-foreground">Original Amount</dt>
              <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                {formatINR(payment.amountInr)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Already Refunded</dt>
              <dd className="mt-0.5 font-mono font-medium text-muted-foreground tabular-nums">
                {formatINR(alreadyRefunded)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Refundable Left</dt>
              <dd className="mt-0.5 font-mono font-semibold text-brand tabular-nums">
                {formatINR(remainingRefundable)}
              </dd>
            </div>
          </dl>

          <div className="grid grid-cols-2 gap-2">
            {(["partial", "full"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => handleTypeChange(option)}
                className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  refundType === option
                    ? "border-brand bg-brand-subtle text-brand"
                    : "border-border bg-surface text-foreground hover:bg-surface-muted"
                }`}
              >
                {option === "partial" ? "Partial Refund" : "Full Remaining Refund"}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Refund Amount (INR)"
              type="number"
              min="1"
              max={remainingRefundable}
              step="0.01"
              inputMode="decimal"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                setError(null);
              }}
              placeholder={`Max ${remainingRefundable}`}
              required
            />
            <Input
              label="Refund Date"
              type="date"
              value={refundDate}
              onChange={(e) => setRefundDate(e.target.value)}
              required
            />
          </div>

          <Input
            label="Refund Transaction Reference"
            placeholder="External IMPS / NEFT / UPI ref"
            value={transactionRef}
            onChange={(e) => setTransactionRef(e.target.value)}
          />

          <Input
            label="Refund Reason"
            placeholder="Why was this refund issued?"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError(null);
            }}
            required
          />

          <div className="space-y-1.5">
            <label
              htmlFor="refund-internal-notes"
              className="block text-sm font-medium text-foreground"
            >
              Internal Notes
            </label>
            <textarea
              id="refund-internal-notes"
              rows={2}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Optional admin-only notes..."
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

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button variant="outline" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" type="submit">
              Record Refund
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
