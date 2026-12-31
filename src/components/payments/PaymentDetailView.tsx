"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Info,
  Paperclip,
  Receipt,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  PageContainer,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import { useCustomers } from "@/components/customers";
import { EntityActivitySection } from "@/components/activity";
import { useMounted } from "@/hooks";
import {
  DEMO_REFERENCE_DATE,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_VARIANTS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_VARIANTS,
  computeSubscriptionFinancials,
  formatINR,
  formatShortDate,
  getRefundableBalance,
  getRefundedAmountForPayment,
  getTodayIsoDate,
  isPaymentOverdue,
} from "@/lib";
import { RefundModal } from "./RefundModal";

export function PaymentDetailView() {
  const mounted = useMounted();
  const params = useParams<{ id: string }>();
  const paymentId = decodeURIComponent(params.id ?? "");

  const {
    getPaymentById,
    getCustomerById,
    getSubscriptionById,
    getRefundsByPaymentId,
    getActivityLogsByPaymentId,
    paymentRecords,
    refundRecords,
    verifyPayment,
    rejectPayment,
    markPaymentFailed,
  } = useCustomers();

  const payment = getPaymentById(paymentId);

  const [verifyNotes, setVerifyNotes] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmVerifyOpen, setConfirmVerifyOpen] = useState(false);
  const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);
  const [confirmFailOpen, setConfirmFailOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);

  if (!payment) {
    return (
      <PageContainer className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Payments & Revenue", href: "/payments" },
            { label: "Not Found" },
          ]}
        />
        <SurfaceCard className="bg-surface p-0">
          <EmptyState
            icon={Receipt}
            title="Payment record not found"
            description={`No demo payment matches ID "${paymentId}". Remember Stage 10 uses in-memory demo data that resets on reload.`}
            action={
              <Link
                href="/payments"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground hover:bg-surface-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Payments
              </Link>
            }
          />
        </SurfaceCard>
      </PageContainer>
    );
  }

  const customer = getCustomerById(payment.customerId);
  const subscription = payment.subscriptionId
    ? getSubscriptionById(payment.subscriptionId)
    : undefined;
  const subscriptionFin = subscription
    ? computeSubscriptionFinancials(subscription, paymentRecords, refundRecords)
    : undefined;
  const paymentRefunds = getRefundsByPaymentId(payment.id);
  const paymentAuditLogs = getActivityLogsByPaymentId(payment.id);
  const totalRefunded = getRefundedAmountForPayment(payment.id, refundRecords);
  const remainingRefundable = getRefundableBalance(payment, refundRecords);
  const netRetained =
    payment.status === "verified" ||
    payment.status === "partially_refunded" ||
    payment.status === "refunded"
      ? Math.max(0, payment.amountInr - totalRefunded)
      : 0;
  const todayIso = mounted ? getTodayIsoDate() : DEMO_REFERENCE_DATE;
  const overdue = isPaymentOverdue(payment, todayIso);

  const canVerifyOrReject = payment.status === "pending_verification";
  const canRefund =
    (payment.status === "verified" || payment.status === "partially_refunded") &&
    remainingRefundable > 0;

  return (
    <PageContainer className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Overview", href: "/" },
            { label: "Payments & Revenue", href: "/payments" },
            { label: payment.id },
          ]}
        />
        <Link
          href="/payments"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Payments
        </Link>
      </div>

      {/* Header Card */}
      <SurfaceCard className="bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {formatINR(payment.amountInr)}
              </h1>
              <span className="font-mono text-xs text-muted-foreground">
                {payment.id} · {payment.invoiceRef}
              </span>
              <StatusTag variant={PAYMENT_STATUS_VARIANTS[payment.status]}>
                {PAYMENT_STATUS_LABELS[payment.status]}
              </StatusTag>
              {overdue ? <StatusTag variant="error">Overdue</StatusTag> : null}
            </div>
            <p className="text-sm text-muted-foreground">
              {PAYMENT_METHOD_LABELS[payment.method]} payment recorded{" "}
              {formatShortDate(payment.paymentDate)}
              {payment.transactionRef ? ` · Ref: ${payment.transactionRef}` : ""}
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
              <span>Created {formatShortDate(payment.createdAt)}</span>
              <span>Updated {formatShortDate(payment.updatedAt)}</span>
              <span>
                Net retained revenue:{" "}
                <strong className="font-mono text-foreground tabular-nums">
                  {formatINR(netRetained)}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canRefund ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRefundOpen(true)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Record Refund
              </Button>
            ) : null}
            {subscription ? (
              <Link
                href={`/subscriptions/${subscription.id}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted"
              >
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                Open Subscription
              </Link>
            ) : null}
          </div>
        </div>
      </SurfaceCard>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* Manual UPI / Payment Verification Panel */}
          {canVerifyOrReject ? (
            <SurfaceCard className="space-y-4 border-brand-border bg-surface">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Manual Payment Verification Required
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Confirm the transaction reference in your UPI/bank ledger
                    before verifying. This payment is excluded from revenue until
                    verified, and verifying will{" "}
                    <strong className="text-foreground">not</strong>{" "}
                    automatically activate or renew any subscription.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Verification Notes (Optional)"
                  placeholder="e.g. Matched in settlement report"
                  value={verifyNotes}
                  onChange={(e) => setVerifyNotes(e.target.value)}
                />
                <Input
                  label="Rejection / Failure Reason (Required to reject)"
                  placeholder="e.g. UTR not found in bank ledger"
                  value={rejectReason}
                  onChange={(e) => {
                    setRejectReason(e.target.value);
                    setActionError(null);
                  }}
                />
              </div>

              {actionError ? (
                <p
                  className="rounded-lg border border-error/30 bg-error/5 px-3 py-2 text-xs text-error"
                  role="alert"
                >
                  {actionError}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setActionError(null);
                    setConfirmVerifyOpen(true);
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Verify Payment
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    if (!rejectReason.trim()) {
                      setActionError(
                        "Enter a rejection reason before rejecting this payment.",
                      );
                      return;
                    }
                    setActionError(null);
                    setConfirmRejectOpen(true);
                  }}
                >
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Reject Payment
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActionError(null);
                    setConfirmFailOpen(true);
                  }}
                >
                  Mark Failed
                </Button>
              </div>
            </SurfaceCard>
          ) : payment.rejectionReason ? (
            <SurfaceCard className="space-y-1.5 border-error/30 bg-error/5 p-4">
              <p className="text-xs font-semibold text-error">
                {payment.status === "failed" ? "Failure Reason" : "Rejection Reason"}
              </p>
              <p className="text-sm text-foreground">{payment.rejectionReason}</p>
            </SurfaceCard>
          ) : null}

          {/* Payment Details Card */}
          <SurfaceCard className="space-y-4 bg-surface">
            <h2 className="text-sm font-semibold text-foreground">
              Payment Information
            </h2>
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Payment ID</dt>
                <dd className="mt-0.5 font-mono text-foreground">{payment.id}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Invoice Reference</dt>
                <dd className="mt-0.5 font-mono text-foreground">
                  {payment.invoiceRef}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Payment Method</dt>
                <dd className="mt-0.5 text-foreground">
                  {PAYMENT_METHOD_LABELS[payment.method]}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  Transaction Reference / UTR
                </dt>
                <dd className="mt-0.5 font-mono text-foreground">
                  {payment.transactionRef || "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Payment Date</dt>
                <dd className="mt-0.5 font-mono text-xs text-foreground">
                  {formatShortDate(payment.paymentDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Due Date</dt>
                <dd className="mt-0.5 font-mono text-xs text-foreground">
                  {payment.dueDate ? formatShortDate(payment.dueDate) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Verified By</dt>
                <dd className="mt-0.5 text-foreground">
                  {payment.verifiedBy ? (
                    <span>
                      {payment.verifiedBy}{" "}
                      <span className="text-xs text-muted-foreground">
                        (placeholder identity)
                      </span>
                    </span>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Verification Date</dt>
                <dd className="mt-0.5 font-mono text-xs text-foreground">
                  {payment.verifiedAt ? formatShortDate(payment.verifiedAt) : "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Internal Notes</dt>
                <dd className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                  {payment.internalNotes || "No internal notes recorded."}
                </dd>
              </div>
            </dl>
          </SurfaceCard>

          {/* Refund History */}
          <SurfaceCard padded={false} className="overflow-hidden bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Refund History ({paymentRefunds.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Total refunded: {formatINR(totalRefunded)} · Remaining
                  refundable: {formatINR(remainingRefundable)}
                </p>
              </div>
              {canRefund ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRefundOpen(true)}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Record Refund
                </Button>
              ) : null}
            </div>

            {paymentRefunds.length === 0 ? (
              <div className="px-5 py-6 text-xs text-muted-foreground">
                No refunds have been recorded for this payment.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-surface text-muted-foreground">
                      <th className="px-5 py-2.5 font-medium">Refund ID</th>
                      <th className="px-5 py-2.5 font-medium">Type</th>
                      <th className="px-5 py-2.5 text-right font-medium">
                        Amount
                      </th>
                      <th className="px-5 py-2.5 font-medium">Date</th>
                      <th className="px-5 py-2.5 font-medium">Reason &amp; Ref</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {paymentRefunds.map((ref) => (
                      <tr key={ref.id} className="bg-surface">
                        <td className="px-5 py-3 font-mono font-medium text-foreground">
                          {ref.id}
                        </td>
                        <td className="px-5 py-3">
                          <StatusTag
                            variant={ref.type === "full" ? "neutral" : "brand"}
                          >
                            {ref.type === "full" ? "Full" : "Partial"}
                          </StatusTag>
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-foreground tabular-nums">
                          {formatINR(ref.amountInr)}
                        </td>
                        <td className="px-5 py-3 font-mono text-muted-foreground">
                          {formatShortDate(ref.refundDate)}
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          <p className="text-foreground">{ref.reason}</p>
                          <p className="font-mono text-[11px] text-subtle-foreground">
                            {ref.transactionRef || "No external ref"} · Recorded by{" "}
                            {ref.recordedBy}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SurfaceCard>

          {/* Verification History */}
          <SurfaceCard padded={false} className="overflow-hidden bg-surface">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold text-foreground">
                Verification &amp; Status History
              </h2>
            </div>
            <ul className="divide-y divide-border">
              {payment.verificationHistory.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-col gap-1.5 px-5 py-3.5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusTag
                        variant={PAYMENT_STATUS_VARIANTS[entry.statusAfter]}
                      >
                        {PAYMENT_STATUS_LABELS[entry.statusAfter]}
                      </StatusTag>
                      <span className="text-xs font-medium text-foreground">
                        {entry.actor}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{entry.notes}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-subtle-foreground">
                    {formatShortDate(entry.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          </SurfaceCard>

          <EntityActivitySection
            title="Audit History"
            subtitle="Unified Activity Logs linked to this payment and any recorded refunds."
            logs={paymentAuditLogs}
            viewAllHref={`/activity-logs?payment=${encodeURIComponent(payment.id)}`}
            emptyTitle="No audit events linked yet"
            emptyDescription="Verification, rejection, failure, and refund events for this payment appear here automatically."
          />
        </div>

        {/* Right Sidebar Cards */}
        <div className="space-y-4">
          {/* Customer Card */}
          <SurfaceCard className="space-y-3 bg-surface">
            <h2 className="text-sm font-semibold text-foreground">Customer</h2>
            {customer ? (
              <div className="space-y-2 text-xs">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {customer.ownerName}
                  </p>
                  <p className="text-muted-foreground">{customer.businessName}</p>
                </div>
                <p className="font-mono text-muted-foreground">
                  {customer.id} · {customer.phone}
                </p>
                <p className="text-muted-foreground">{customer.email}</p>
                <Link
                  href={`/customers/${customer.id}?tab=payments`}
                  className="inline-flex items-center gap-1 pt-1 font-medium text-brand hover:underline"
                >
                  View Customer Profile
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{payment.customerId}</p>
            )}
          </SurfaceCard>

          {/* Subscription Relationship Card */}
          <SurfaceCard className="space-y-3 bg-surface">
            <h2 className="text-sm font-semibold text-foreground">
              Related Subscription
            </h2>
            {subscription && subscriptionFin ? (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {subscription.planName}
                    </p>
                    <p className="font-mono text-muted-foreground">
                      {subscription.id}
                    </p>
                  </div>
                  <StatusTag
                    variant={SUBSCRIPTION_LIFECYCLE_VARIANTS[subscription.status]}
                  >
                    {SUBSCRIPTION_LIFECYCLE_LABELS[subscription.status]}
                  </StatusTag>
                </div>
                <dl className="grid grid-cols-2 gap-2 rounded-lg border border-border p-2.5">
                  <div>
                    <dt className="text-muted-foreground">Plan Value</dt>
                    <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums">
                      {formatINR(subscriptionFin.totalDueInr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Outstanding</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                      {formatINR(subscriptionFin.outstandingInr)}
                    </dd>
                  </div>
                </dl>
                <div className="flex items-start gap-2 text-[11px] text-muted-foreground">
                  <Info
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  <span>
                    Subscription activation and renewal are performed manually in
                    the Subscriptions module.
                  </span>
                </div>
                <Link
                  href={`/subscriptions/${subscription.id}`}
                  className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
                >
                  Manage Subscription
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No subscription is linked to this payment.
              </p>
            )}
          </SurfaceCard>

          {/* Payment Proof Placeholder */}
          <SurfaceCard className="space-y-3 bg-surface">
            <div className="flex items-center gap-2">
              <Paperclip className="h-4 w-4 text-subtle-foreground" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-foreground">
                Payment Proof
              </h2>
            </div>
            {payment.proofAttachment ? (
              <div className="space-y-1.5 rounded-lg border border-dashed border-border p-3 text-xs">
                <p className="break-all font-mono font-medium text-foreground">
                  {payment.proofAttachment.fileName}
                </p>
                <p className="text-muted-foreground">
                  {payment.proofAttachment.fileSizeLabel} · Attached{" "}
                  {formatShortDate(payment.proofAttachment.uploadedAt)}
                </p>
                {payment.proofAttachment.note ? (
                  <p className="text-muted-foreground">
                    {payment.proofAttachment.note}
                  </p>
                ) : null}
                <p className="pt-1 text-[11px] text-subtle-foreground">
                  Attachment preview placeholder (no cloud storage wired yet).
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No proof attachment placeholder logged for this payment.
              </p>
            )}
          </SurfaceCard>
        </div>
      </div>

      {/* Confirm Verify */}
      <ConfirmDialog
        open={confirmVerifyOpen}
        title={`Verify payment ${payment.id}?`}
        description={`This will mark ${formatINR(payment.amountInr)} as Verified and include it in received subscription revenue. It will NOT automatically activate or renew the linked subscription.`}
        confirmLabel="Confirm Verification"
        onConfirm={() => {
          verifyPayment(payment.id, verifyNotes);
          setVerifyNotes("");
        }}
        onClose={() => setConfirmVerifyOpen(false)}
      />

      {/* Confirm Reject */}
      <ConfirmDialog
        open={confirmRejectOpen}
        title={`Reject payment ${payment.id}?`}
        description={`This payment will be marked Rejected with reason "${rejectReason.trim()}" and excluded from received revenue.`}
        confirmLabel="Reject Payment"
        confirmVariant="danger"
        onConfirm={() => {
          const res = rejectPayment(payment.id, rejectReason);
          if (!res.ok) setActionError(res.error ?? "Could not reject payment.");
          else setRejectReason("");
        }}
        onClose={() => setConfirmRejectOpen(false)}
      />

      {/* Confirm Fail */}
      <ConfirmDialog
        open={confirmFailOpen}
        title={`Mark payment ${payment.id} as failed?`}
        description="The payment will be marked Failed and excluded from received revenue. Original details remain preserved."
        confirmLabel="Mark Failed"
        confirmVariant="danger"
        onConfirm={() => {
          markPaymentFailed(
            payment.id,
            rejectReason.trim() || "Payment reported failed by bank/UPI provider.",
          );
          setRejectReason("");
        }}
        onClose={() => setConfirmFailOpen(false)}
      />

      {/* Refund Modal */}
      <RefundModal
        open={refundOpen}
        payment={payment}
        onClose={() => setRefundOpen(false)}
      />
    </PageContainer>
  );
}
