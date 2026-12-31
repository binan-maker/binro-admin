import {
  DEFAULT_SYSTEM_SETTINGS,
  SETTINGS_EXPORT_HISTORY_KEY,
  SETTINGS_SECTIONS,
  SETTINGS_STORAGE_KEY,
} from "@/constants/defaultSettings";
import type {
  ActivityLogRecord,
  Bed,
  Customer,
  EditableSettingsSectionKey,
  ExportDatasetType,
  ExportHistoryRecord,
  Floor,
  PaymentRecord,
  Property,
  RegionalSettings,
  Room,
  SettingsSectionKey,
  SettingsSectionMeta,
  SettingsValidationErrors,
  SubscriptionRecord,
  SystemSettings,
  Tenant,
} from "@/types";
import { ACTIVITY_ACTION_TYPE_LABELS, ACTIVITY_MODULE_LABELS } from "./activityLogs";
import {
  ACCOUNT_STATUS_LABELS,
  BUSINESS_TYPE_LABELS,
  SETUP_STATUS_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
  computeAllCustomerSetupSummaries,
} from "./customers";
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from "./payments";
import { PROPERTY_STATUS_LABELS, PROPERTY_TYPE_LABELS } from "./properties";
import {
  SUBSCRIPTION_BILLING_CYCLE_LABELS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
} from "./subscriptions";
import { TENANCY_STATUS_LABELS } from "./tenants";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s()-]{6,18}$/;
const PIN_RE = /^\d{6}$/;
const GSTIN_RE =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export function getSettingsSectionMeta(
  key: SettingsSectionKey,
): SettingsSectionMeta {
  return (
    SETTINGS_SECTIONS.find((s) => s.key === key) ?? SETTINGS_SECTIONS[0]
  );
}

export function cloneSystemSettings(settings: SystemSettings): SystemSettings {
  return {
    general: { ...settings.general },
    business: { ...settings.business },
    regional: { ...settings.regional },
    notifications: { ...settings.notifications },
    customer_onboarding: { ...settings.customer_onboarding },
    subscriptions: { ...settings.subscriptions },
    payments: {
      ...settings.payments,
      acceptedMethods: [...settings.payments.acceptedMethods],
    },
    support: {
      ...settings.support,
      availableCategories: [...settings.support.availableCategories],
    },
    updatedAt: settings.updatedAt,
  };
}

export function mergeWithDefaultSettings(
  partial: unknown,
): SystemSettings {
  const base = cloneSystemSettings(DEFAULT_SYSTEM_SETTINGS);
  if (!partial || typeof partial !== "object") return base;
  const raw = partial as Partial<SystemSettings>;

  return {
    general: {
      ...base.general,
      ...(raw.general && typeof raw.general === "object" ? raw.general : {}),
    },
    business: {
      ...base.business,
      ...(raw.business && typeof raw.business === "object" ? raw.business : {}),
    },
    regional: {
      ...base.regional,
      ...(raw.regional && typeof raw.regional === "object" ? raw.regional : {}),
    },
    notifications: {
      ...base.notifications,
      ...(raw.notifications && typeof raw.notifications === "object"
        ? raw.notifications
        : {}),
    },
    customer_onboarding: {
      ...base.customer_onboarding,
      ...(raw.customer_onboarding && typeof raw.customer_onboarding === "object"
        ? raw.customer_onboarding
        : {}),
    },
    subscriptions: {
      ...base.subscriptions,
      ...(raw.subscriptions && typeof raw.subscriptions === "object"
        ? raw.subscriptions
        : {}),
    },
    payments: {
      ...base.payments,
      ...(raw.payments && typeof raw.payments === "object" ? raw.payments : {}),
      acceptedMethods:
        Array.isArray(raw.payments?.acceptedMethods) &&
        raw.payments.acceptedMethods.length > 0
          ? [...raw.payments.acceptedMethods]
          : [...base.payments.acceptedMethods],
    },
    support: {
      ...base.support,
      ...(raw.support && typeof raw.support === "object" ? raw.support : {}),
      availableCategories:
        Array.isArray(raw.support?.availableCategories) &&
        raw.support.availableCategories.length > 0
          ? [...raw.support.availableCategories]
          : [...base.support.availableCategories],
    },
    updatedAt:
      typeof raw.updatedAt === "string" && raw.updatedAt.trim()
        ? raw.updatedAt
        : base.updatedAt,
  };
}

export function loadSettingsFromStorage(): SystemSettings {
  if (typeof window === "undefined") {
    return cloneSystemSettings(DEFAULT_SYSTEM_SETTINGS);
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return cloneSystemSettings(DEFAULT_SYSTEM_SETTINGS);
    return mergeWithDefaultSettings(JSON.parse(raw));
  } catch {
    return cloneSystemSettings(DEFAULT_SYSTEM_SETTINGS);
  }
}

export function saveSettingsToStorage(settings: SystemSettings): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function loadExportHistoryFromStorage(): ExportHistoryRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SETTINGS_EXPORT_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 25) : [];
  } catch {
    return [];
  }
}

export function saveExportHistoryToStorage(
  history: readonly ExportHistoryRecord[],
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SETTINGS_EXPORT_HISTORY_KEY,
      JSON.stringify(history.slice(0, 25)),
    );
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

const settingsListeners = new Set<() => void>();
let cachedSettingsRaw: string | null | undefined;
let cachedSettingsValue: SystemSettings = DEFAULT_SYSTEM_SETTINGS;

function notifySettingsListeners() {
  for (const listener of settingsListeners) {
    listener();
  }
}

export function subscribeSettingsStore(listener: () => void): () => void {
  settingsListeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      settingsListeners.delete(listener);
    };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === SETTINGS_STORAGE_KEY || event.key === null) {
      cachedSettingsRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    settingsListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getSettingsClientSnapshot(): SystemSettings {
  if (typeof window === "undefined") return DEFAULT_SYSTEM_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw === cachedSettingsRaw) return cachedSettingsValue;
    cachedSettingsRaw = raw;
    cachedSettingsValue = raw
      ? mergeWithDefaultSettings(JSON.parse(raw))
      : DEFAULT_SYSTEM_SETTINGS;
    return cachedSettingsValue;
  } catch {
    return DEFAULT_SYSTEM_SETTINGS;
  }
}

export function getSettingsServerSnapshot(): SystemSettings {
  return DEFAULT_SYSTEM_SETTINGS;
}

export function commitSettingsToStore(settings: SystemSettings): boolean {
  const ok = saveSettingsToStorage(settings);
  cachedSettingsRaw = ok ? JSON.stringify(settings) : undefined;
  cachedSettingsValue = settings;
  notifySettingsListeners();
  return ok;
}

const exportHistoryListeners = new Set<() => void>();
const EMPTY_EXPORT_HISTORY: readonly ExportHistoryRecord[] = [];
let cachedExportRaw: string | null | undefined;
let cachedExportValue: readonly ExportHistoryRecord[] = EMPTY_EXPORT_HISTORY;

function notifyExportHistoryListeners() {
  for (const listener of exportHistoryListeners) {
    listener();
  }
}

export function subscribeExportHistoryStore(listener: () => void): () => void {
  exportHistoryListeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      exportHistoryListeners.delete(listener);
    };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === SETTINGS_EXPORT_HISTORY_KEY || event.key === null) {
      cachedExportRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    exportHistoryListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getExportHistoryClientSnapshot(): readonly ExportHistoryRecord[] {
  if (typeof window === "undefined") return EMPTY_EXPORT_HISTORY;
  try {
    const raw = window.localStorage.getItem(SETTINGS_EXPORT_HISTORY_KEY);
    if (raw === cachedExportRaw) return cachedExportValue;
    cachedExportRaw = raw;
    if (!raw) {
      cachedExportValue = EMPTY_EXPORT_HISTORY;
      return cachedExportValue;
    }
    const parsed = JSON.parse(raw);
    cachedExportValue = Array.isArray(parsed)
      ? (parsed.slice(0, 25) as ExportHistoryRecord[])
      : EMPTY_EXPORT_HISTORY;
    return cachedExportValue;
  } catch {
    return EMPTY_EXPORT_HISTORY;
  }
}

export function getExportHistoryServerSnapshot(): readonly ExportHistoryRecord[] {
  return EMPTY_EXPORT_HISTORY;
}

export function commitExportHistoryToStore(
  history: readonly ExportHistoryRecord[],
): void {
  const sliced = history.slice(0, 25);
  saveExportHistoryToStorage(sliced);
  cachedExportRaw = JSON.stringify(sliced);
  cachedExportValue = sliced;
  notifyExportHistoryListeners();
}

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const candidate = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(candidate);
    return parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

export function validateSettingsSection<K extends EditableSettingsSectionKey>(
  section: K,
  value: SystemSettings[K],
): SettingsValidationErrors {
  const errors: SettingsValidationErrors = {};

  if (section === "general") {
    const g = value as SystemSettings["general"];
    if (!g.applicationName.trim()) {
      errors.applicationName = "Application name is required.";
    } else if (g.applicationName.trim().length > 48) {
      errors.applicationName = "Keep application name under 48 characters.";
    }
    if (!g.companyName.trim()) {
      errors.companyName = "Company name is required.";
    }
    if (g.logoPlaceholderLabel.trim().length > 4) {
      errors.logoPlaceholderLabel = "Logo monogram can be at most 4 characters.";
    }
    if (g.supportEmail.trim() && !EMAIL_RE.test(g.supportEmail.trim())) {
      errors.supportEmail = "Enter a valid support email address.";
    }
    if (g.supportPhone.trim() && !PHONE_RE.test(g.supportPhone.trim())) {
      errors.supportPhone = "Enter a valid phone number.";
    }
  }

  if (section === "business") {
    const b = value as SystemSettings["business"];
    if (!b.businessName.trim()) {
      errors.businessName = "Business name is required.";
    }
    if (b.businessEmail.trim() && !EMAIL_RE.test(b.businessEmail.trim())) {
      errors.businessEmail = "Enter a valid business email address.";
    }
    if (b.contactPhone.trim() && !PHONE_RE.test(b.contactPhone.trim())) {
      errors.contactPhone = "Enter a valid contact phone number.";
    }
    if (!isValidOptionalUrl(b.website)) {
      errors.website = "Enter a valid website URL (e.g. https://binro.example).";
    }
    if (
      b.pinCode.trim() &&
      b.country.trim().toLowerCase() === "india" &&
      !PIN_RE.test(b.pinCode.trim())
    ) {
      errors.pinCode = "Indian PIN code must be exactly 6 digits.";
    }
    if (
      b.gstin.trim() &&
      !GSTIN_RE.test(b.gstin.trim().toUpperCase())
    ) {
      errors.gstin = "Enter a valid 15-character GSTIN or leave blank.";
    }
    if (b.businessLogoLabel.trim().length > 4) {
      errors.businessLogoLabel = "Logo monogram can be at most 4 characters.";
    }
  }

  if (section === "regional") {
    const r = value as SystemSettings["regional"];
    if (!r.country.trim()) errors.country = "Country is required.";
    if (!r.currency.trim()) errors.currency = "Currency is required.";
    if (!r.currencySymbol.trim()) {
      errors.currencySymbol = "Currency symbol is required.";
    }
    if (!r.timeZone.trim()) errors.timeZone = "Time zone is required.";
  }

  if (section === "subscriptions") {
    const s = value as SystemSettings["subscriptions"];
    if (
      !Number.isFinite(s.expiryReminderDaysBefore) ||
      s.expiryReminderDaysBefore < 1 ||
      s.expiryReminderDaysBefore > 90
    ) {
      errors.expiryReminderDaysBefore =
        "Reminder window must be between 1 and 90 days.";
    }
  }

  if (section === "payments") {
    const p = value as SystemSettings["payments"];
    if (p.acceptedMethods.length === 0) {
      errors.acceptedMethods = "Select at least one accepted payment method.";
    } else if (!p.acceptedMethods.includes(p.defaultMethod)) {
      errors.defaultMethod =
        "Default payment method must be one of the accepted methods.";
    }
  }

  if (section === "support") {
    const s = value as SystemSettings["support"];
    if (s.availableCategories.length === 0) {
      errors.availableCategories =
        "Enable at least one support ticket category.";
    }
  }

  return errors;
}

export function formatDateWithSettings(
  isoDate: string,
  regional: Pick<RegionalSettings, "dateFormat">,
): string {
  if (!isoDate) return "—";
  const datePart = isoDate.slice(0, 10);
  const parts = datePart.split("-");
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  if (!y || !m || !d) return isoDate;

  switch (regional.dateFormat) {
    case "MM/DD/YYYY":
      return `${m}/${d}/${y}`;
    case "YYYY-MM-DD":
      return `${y}-${m}-${d}`;
    case "DD/MM/YYYY":
    default:
      return `${d}/${m}/${y}`;
  }
}

export function formatTimeWithSettings(
  hhmm: string,
  regional: Pick<RegionalSettings, "timeFormat">,
): string {
  if (!hhmm) return "";
  const [hourStr, minStr] = hhmm.split(":");
  const hour = Number(hourStr);
  const minute = Number(minStr);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return hhmm;
  const mm = String(minute).padStart(2, "0");

  if (regional.timeFormat === "24h") {
    return `${String(hour).padStart(2, "0")}:${mm}`;
  }
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(hour12).padStart(2, "0")}:${mm} ${period}`;
}

export function formatDateTimeWithSettings(
  timestamp: string,
  regional: Pick<RegionalSettings, "dateFormat" | "timeFormat">,
): string {
  if (!timestamp) return "—";
  const [datePart, timePart] = timestamp.split(" ");
  const formattedDate = formatDateWithSettings(datePart, regional);
  if (!timePart) return formattedDate;
  return `${formattedDate}, ${formatTimeWithSettings(timePart, regional)}`;
}

export function formatCurrencyWithSettings(
  amount: number,
  regional: Pick<RegionalSettings, "currency" | "currencySymbol" | "numberFormat">,
): string {
  const formattedNum = new Intl.NumberFormat(regional.numberFormat, {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${regional.currencySymbol}${formattedNum}`;
}

export function formatNumberWithSettings(
  value: number,
  regional: Pick<RegionalSettings, "numberFormat">,
): string {
  return new Intl.NumberFormat(regional.numberFormat).format(value);
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  return `••••••${digits.slice(-4)}`;
}

export interface ExportDataSources {
  customers: readonly Customer[];
  properties: readonly Property[];
  floors: readonly Floor[];
  rooms: readonly Room[];
  beds: readonly Bed[];
  tenants: readonly Tenant[];
  subscriptions: readonly SubscriptionRecord[];
  payments: readonly PaymentRecord[];
  activityLogs: readonly ActivityLogRecord[];
}

export function buildSettingsExportRows(
  datasetType: ExportDatasetType,
  sources: ExportDataSources,
): Record<string, string | number>[] {
  const customerMap = new Map(sources.customers.map((c) => [c.id, c]));
  const propertyMap = new Map(sources.properties.map((p) => [p.id, p]));

  switch (datasetType) {
    case "customers": {
      const setupSummaries = computeAllCustomerSetupSummaries(
        sources.customers,
        sources.properties,
        sources.floors,
        sources.rooms,
        sources.beds,
        sources.tenants,
      );
      return sources.customers.map((c) => ({
        "Customer ID": c.id,
        "Full Name": c.ownerName,
        "Business Name": c.businessName,
        "Business Type": BUSINESS_TYPE_LABELS[c.businessType],
        City: c.city,
        "Account Status": ACCOUNT_STATUS_LABELS[c.accountStatus],
        "Setup Status":
          SETUP_STATUS_LABELS[
            setupSummaries.get(c.id)?.status ?? "property_not_created"
          ],
        "Subscription Status": SUBSCRIPTION_STATUS_LABELS[c.subscriptionStatus],
        "Joined Date": c.joinedDate,
      }));
    }

    case "properties":
      return sources.properties.map((p) => {
        const owner = customerMap.get(p.customerId);
        return {
          "Property ID": p.id,
          "Property Name": p.name,
          "Customer ID": p.customerId,
          "Owner Name": owner?.ownerName ?? p.customerId,
          Type: PROPERTY_TYPE_LABELS[p.propertyType],
          City: p.address.city,
          State: p.address.state,
          Floors: p.floors,
          Rooms: p.roomCount,
          "Total Beds": p.totalBeds,
          "Occupied Beds": p.occupiedBeds,
          Status: PROPERTY_STATUS_LABELS[p.status],
        };
      });

    case "tenants":
      return sources.tenants.map((t) => {
        const property = propertyMap.get(t.accommodation.propertyId);
        return {
          "Tenant ID": t.id,
          Name: t.fullName,
          "Phone (Masked)": maskPhone(t.contact.phone),
          "Property Name": property?.name ?? t.accommodation.propertyId,
          "Room ID": t.accommodation.roomId ?? "",
          "Bed ID": t.accommodation.bedId ?? "",
          "Joining Date": t.tenancy.joiningDate,
          Status: TENANCY_STATUS_LABELS[t.tenancy.status],
        };
      });

    case "subscriptions":
      return sources.subscriptions.map((s) => {
        const owner = customerMap.get(s.customerId);
        return {
          "Subscription ID": s.id,
          "Customer ID": s.customerId,
          Customer: owner?.businessName ?? s.customerId,
          "Plan Name": s.planName,
          "Billing Cycle": SUBSCRIPTION_BILLING_CYCLE_LABELS[s.billingCycle],
          "Amount (INR)": s.amountInr,
          "Start Date": s.startDate,
          "Renewal Date": s.renewalDate ?? "",
          Status: SUBSCRIPTION_LIFECYCLE_LABELS[s.status],
        };
      });

    case "payments":
      return sources.payments.map((p) => {
        const owner = customerMap.get(p.customerId);
        return {
          "Payment ID": p.id,
          "Invoice Ref": p.invoiceRef,
          "Customer ID": p.customerId,
          Customer: owner?.businessName ?? p.customerId,
          "Subscription ID": p.subscriptionId ?? "",
          "Amount (INR)": p.amountInr,
          Method: PAYMENT_METHOD_LABELS[p.method],
          "Payment Date": p.paymentDate,
          "Due Date": p.dueDate ?? "",
          Status: PAYMENT_STATUS_LABELS[p.status],
          "Verified Date": p.verifiedAt ?? "",
        };
      });

    case "activity_logs":
      return sources.activityLogs.map((entry) => ({
        "Activity ID": entry.id,
        Action: entry.action,
        Description: entry.description,
        "Performed By": entry.actorName,
        Module: ACTIVITY_MODULE_LABELS[entry.module],
        "Related Record": `${entry.entityLabel} (${entry.entityId})`,
        "Date & Time": entry.timestamp,
        "Action Type": ACTIVITY_ACTION_TYPE_LABELS[entry.actionType],
      }));
  }
}
