import type { StatusTagVariant } from "@/components/ui";
import type {
  SubscriptionBillingCycle,
  SubscriptionLifecycleStatus,
} from "@/types";

export const SUBSCRIPTION_LIFECYCLE_LABELS: Record<
  SubscriptionLifecycleStatus,
  string
> = {
  active: "Active",
  pending: "Pending",
  expired: "Expired",
  cancelled: "Cancelled",
};

export const SUBSCRIPTION_LIFECYCLE_VARIANTS: Record<
  SubscriptionLifecycleStatus,
  StatusTagVariant
> = {
  active: "success",
  pending: "warning",
  expired: "error",
  cancelled: "neutral",
};

export const SUBSCRIPTION_BILLING_CYCLE_LABELS: Record<
  SubscriptionBillingCycle,
  string
> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  annual: "Annual",
};

export const SUBSCRIPTION_LIFECYCLE_OPTIONS = (
  Object.keys(SUBSCRIPTION_LIFECYCLE_LABELS) as SubscriptionLifecycleStatus[]
).map((value) => ({
  value,
  label: SUBSCRIPTION_LIFECYCLE_LABELS[value],
}));
