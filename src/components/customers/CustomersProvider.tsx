"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  INITIAL_CUSTOMER_ACTIVITIES,
  INITIAL_DEMO_CUSTOMERS,
} from "@/constants/demoCustomers";
import { INITIAL_DEMO_SUBSCRIPTIONS } from "@/constants/demoSubscriptions";
import {
  INITIAL_DEMO_PAYMENTS,
  INITIAL_DEMO_REFUNDS,
} from "@/constants/demoPayments";
import { INITIAL_DEMO_TICKETS } from "@/constants/demoSupport";
import {
  INITIAL_DEMO_ADMIN_ROLES,
  INITIAL_DEMO_ADMIN_USERS,
} from "@/constants/demoAdmin";
import { INITIAL_DEMO_ACTIVITY_LOGS } from "@/constants/demoActivityLogs";
import {
  INITIAL_DEMO_PROPERTIES,
  INITIAL_PROPERTY_ACTIVITIES,
} from "@/constants/demoProperties";
import {
  INITIAL_DEMO_FLOORS,
  INITIAL_DEMO_ROOMS,
} from "@/constants/demoRoomsBeds";
import {
  INITIAL_DEMO_TENANTS,
  INITIAL_SYNCED_DEMO_BEDS,
} from "@/constants/demoTenants";
import { APP_CONFIG, DEFAULT_SYSTEM_SETTINGS } from "@/constants";
import {
  ACCOUNT_STATUS_LABELS,
  ALLOWED_TICKET_TRANSITIONS,
  BED_STATUS_LABELS,
  PROPERTY_STATUS_LABELS,
  ROOM_STATUS_LABELS,
  SUBSCRIPTION_LIFECYCLE_LABELS,
  TENANCY_STATUS_LABELS,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  computePropertyRoomRelationship,
  findDuplicateCustomer,
  findDuplicateProperty,
  generateBedLabels,
  generateNextCustomerId,
  generateNextId,
  generateNextPropertyId,
  getFloorDisplayName,
  getNowTimestamp,
  getRefundableBalance,
  getRefundedAmountForPayment,
  getTodayIsoDate,
  isOccupyingStatus,
  ADMIN_STATUS_LABELS,
  adminHasPermission,
  arePermissionsEqual,
  clonePermissionsMap,
  generateInitials,
  summarizeFieldDiff,
  cloneSystemSettings,
  commitExportHistoryToStore,
  commitSettingsToStore,
  getExportHistoryClientSnapshot,
  getExportHistoryServerSnapshot,
  getSettingsClientSnapshot,
  getSettingsSectionMeta,
  getSettingsServerSnapshot,
  subscribeExportHistoryStore,
  subscribeSettingsStore,
  validateSettingsSection,
} from "@/lib";
import type {
  AddTicketMessageInput,
  Bed,
  BedFormInput,
  BedStatus,
  CreateTicketInput,
  Customer,
  CustomerAccountStatus,
  CustomerActivityEntry,
  CustomerFormInput,
  CustomerPropertyRecord,
  DemoSupportAdmin,
  Floor,
  FloorFormInput,
  PaymentRecord,
  Property,
  PropertyActivityEntry,
  PropertyFormInput,
  PropertyRoomRelationship,
  PropertyStatus,
  RecordPaymentInput,
  RecordRefundInput,
  RefundRecord,
  Room,
  RoomFormInput,
  RoomStatus,
  SubscriptionLifecycleStatus,
  SubscriptionRecord,
  SupportTicket,
  TenancyHistoryRecord,
  Tenant,
  TenantFormInput,
  TenantImportJob,
  TenantImportRow,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  AdminAccessStatus,
  AdminActivityCategory,
  AdminActivityEntry,
  AdminRoleFormInput,
  AdminRoleRecord,
  AdminUserFormInput,
  AdminUserRecord,
  ModulePermissionsMap,
  PermissionAction,
  PermissionModuleKey,
  ActivityLogRecord,
  RecordActivityInput,
  EditableSettingsSectionKey,
  ExportHistoryRecord,
  SystemSettings,
} from "@/types";
import { ToastBanner } from "./ToastBanner";

interface MutationResult<T = Customer> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface CustomersContextValue {
  // Customers
  customers: readonly Customer[];
  getCustomerById: (id: string) => Customer | undefined;
  getPropertiesByCustomerId: (customerId: string) => CustomerPropertyRecord[];
  getPaymentsByCustomerId: (customerId: string) => PaymentRecord[];
  getSupportByCustomerId: (customerId: string) => SupportTicket[];
  getActivitiesByCustomerId: (customerId: string) => CustomerActivityEntry[];
  addCustomer: (input: CustomerFormInput) => MutationResult<Customer>;
  updateCustomer: (
    id: string,
    input: CustomerFormInput,
  ) => MutationResult<Customer>;
  changeAccountStatus: (
    id: string,
    nextStatus: CustomerAccountStatus,
  ) => MutationResult<Customer>;

  // Properties (with live counts derived from floors, rooms, and beds)
  properties: readonly CustomerPropertyRecord[];
  propertyRecords: readonly Property[];
  getPropertyById: (id: string) => Property | undefined;
  getPropertiesFullByCustomerId: (customerId: string) => Property[];
  getPropertyActivities: (propertyId: string) => PropertyActivityEntry[];
  getPropertyRelationship: (
    propertyId: string,
  ) => PropertyRoomRelationship | undefined;
  addProperty: (input: PropertyFormInput) => MutationResult<Property>;
  updateProperty: (
    id: string,
    input: PropertyFormInput,
  ) => MutationResult<Property>;
  changePropertyStatus: (
    id: string,
    nextStatus: PropertyStatus,
  ) => MutationResult<Property>;

  // Floors
  floors: readonly Floor[];
  getFloorsByPropertyId: (propertyId: string) => Floor[];
  getFloorById: (id: string) => Floor | undefined;
  addFloor: (input: FloorFormInput) => MutationResult<Floor>;
  updateFloor: (id: string, input: FloorFormInput) => MutationResult<Floor>;
  deleteEmptyFloor: (id: string) => MutationResult<Floor>;

  // Rooms
  rooms: readonly Room[];
  getRoomsByPropertyId: (propertyId: string) => Room[];
  getRoomsByFloorId: (floorId: string) => Room[];
  getRoomById: (id: string) => Room | undefined;
  addRoom: (input: RoomFormInput) => MutationResult<Room>;
  updateRoom: (id: string, input: RoomFormInput) => MutationResult<Room>;
  changeRoomStatus: (
    id: string,
    nextStatus: RoomStatus,
  ) => MutationResult<Room>;
  deleteEmptyRoom: (id: string) => MutationResult<Room>;

  // Beds
  beds: readonly Bed[];
  getBedsByRoomId: (roomId: string) => Bed[];
  getAvailableBedsByRoomId: (roomId: string) => Bed[];
  getBedById: (id: string) => Bed | undefined;
  addBed: (roomId: string, input: BedFormInput) => MutationResult<Bed>;
  generateBedsForRoom: (roomId: string) => MutationResult<Bed[]>;
  updateBed: (id: string, input: BedFormInput) => MutationResult<Bed>;
  changeBedStatus: (id: string, nextStatus: BedStatus) => MutationResult<Bed>;
  deleteUnusedBed: (id: string) => MutationResult<Bed>;

  // Tenants & Bulk Import
  tenants: readonly Tenant[];
  importJobs: readonly TenantImportJob[];
  getTenantById: (id: string) => Tenant | undefined;
  getTenantsByCustomerId: (customerId: string) => Tenant[];
  getTenantsByPropertyId: (propertyId: string) => Tenant[];
  getTenantsByRoomId: (roomId: string) => Tenant[];
  addTenant: (input: TenantFormInput) => MutationResult<Tenant>;
  updateTenant: (id: string, input: TenantFormInput) => MutationResult<Tenant>;
  moveTenantBed: (
    tenantId: string,
    targetPropertyId: string,
    targetFloorId: string,
    targetRoomId: string,
    targetBedId: string,
  ) => MutationResult<Tenant>;
  startNoticePeriod: (
    tenantId: string,
    expectedMoveOutDate: string,
  ) => MutationResult<Tenant>;
  markTenantMovedOut: (
    tenantId: string,
    actualMoveOutDate: string,
  ) => MutationResult<Tenant>;
  executeBulkImport: (params: {
    fileName: string;
    customerId: string;
    propertyId: string;
    rowsToImport: readonly TenantImportRow[];
    skippedCount: number;
    failedCount: number;
    duplicateWarnings: number;
  }) => MutationResult<TenantImportJob>;

  // Subscriptions (minimal shared bridge for Payments & Revenue)
  subscriptions: readonly SubscriptionRecord[];
  getSubscriptionById: (id: string) => SubscriptionRecord | undefined;
  getSubscriptionsByCustomerId: (customerId: string) => SubscriptionRecord[];
  updateSubscriptionStatus: (
    subscriptionId: string,
    nextStatus: SubscriptionLifecycleStatus,
  ) => MutationResult<SubscriptionRecord>;

  // Payments & Refunds (Stage 10 — BinRo subscription revenue only)
  paymentRecords: readonly PaymentRecord[];
  refundRecords: readonly RefundRecord[];
  getPaymentById: (id: string) => PaymentRecord | undefined;
  getPaymentsBySubscriptionId: (subscriptionId: string) => PaymentRecord[];
  getRefundsByPaymentId: (paymentId: string) => RefundRecord[];
  recordPayment: (input: RecordPaymentInput) => MutationResult<PaymentRecord>;
  verifyPayment: (
    paymentId: string,
    notes?: string,
  ) => MutationResult<PaymentRecord>;
  rejectPayment: (
    paymentId: string,
    reason: string,
    notes?: string,
  ) => MutationResult<PaymentRecord>;
  markPaymentFailed: (
    paymentId: string,
    reason: string,
  ) => MutationResult<PaymentRecord>;
  recordRefund: (input: RecordRefundInput) => MutationResult<RefundRecord>;

  // Support Tickets (Stage 11 — internal admin workflow, simulated demo data)
  supportTickets: readonly SupportTicket[];
  supportAdmins: readonly DemoSupportAdmin[];
  getTicketById: (id: string) => SupportTicket | undefined;
  createSupportTicket: (input: CreateTicketInput) => MutationResult<SupportTicket>;
  addTicketMessage: (input: AddTicketMessageInput) => MutationResult<SupportTicket>;
  assignTicket: (
    ticketId: string,
    nextAdminId: string | null,
    note?: string,
  ) => MutationResult<SupportTicket>;
  changeTicketStatus: (
    ticketId: string,
    nextStatus: TicketStatus,
    note?: string,
  ) => MutationResult<SupportTicket>;
  changeTicketPriority: (
    ticketId: string,
    nextPriority: TicketPriority,
    note?: string,
  ) => MutationResult<SupportTicket>;
  changeTicketCategory: (
    ticketId: string,
    nextCategory: TicketCategory,
  ) => MutationResult<SupportTicket>;

  // Admin Users, Roles & Permissions (Stage 13 — frontend demo only, not production auth)
  adminUsers: readonly AdminUserRecord[];
  adminRoles: readonly AdminRoleRecord[];
  adminActivities: readonly AdminActivityEntry[];
  activeAdminId: string;
  activeAdmin: AdminUserRecord;
  activeAdminRole: AdminRoleRecord | undefined;
  setActiveAdminId: (adminId: string) => void;
  canDo: (moduleKey: PermissionModuleKey, action: PermissionAction) => boolean;
  getAdminUserById: (id: string) => AdminUserRecord | undefined;
  getAdminRoleById: (id: string) => AdminRoleRecord | undefined;
  getAdminActivitiesByTarget: (
    targetType: "user" | "role",
    targetId: string,
  ) => AdminActivityEntry[];
  createAdminUser: (input: AdminUserFormInput) => MutationResult<AdminUserRecord>;
  updateAdminUser: (
    id: string,
    input: AdminUserFormInput,
  ) => MutationResult<AdminUserRecord>;
  changeAdminUserStatus: (
    id: string,
    nextStatus: AdminAccessStatus,
  ) => MutationResult<AdminUserRecord>;
  assignAdminUserRole: (
    userId: string,
    nextRoleId: string,
  ) => MutationResult<AdminUserRecord>;
  createAdminRole: (input: AdminRoleFormInput) => MutationResult<AdminRoleRecord>;
  updateAdminRole: (
    id: string,
    input: Pick<AdminRoleFormInput, "name" | "description">,
  ) => MutationResult<AdminRoleRecord>;
  duplicateAdminRole: (id: string) => MutationResult<AdminRoleRecord>;
  updateRolePermissions: (
    roleId: string,
    nextPermissions: ModulePermissionsMap,
  ) => MutationResult<AdminRoleRecord>;
  archiveAdminRole: (roleId: string) => MutationResult<AdminRoleRecord>;

  // Unified Activity Logs & Audit History (Stage 14 — frontend demo only, not tamper-proof)
  activityLogs: readonly ActivityLogRecord[];
  recordActivity: (input: RecordActivityInput) => ActivityLogRecord;
  recordAccessDenied: (moduleKey: PermissionModuleKey, pathname: string) => void;
  getActivityLogsByCustomerId: (customerId: string) => ActivityLogRecord[];
  getActivityLogsByPropertyId: (propertyId: string) => ActivityLogRecord[];
  getActivityLogsBySubscriptionId: (subscriptionId: string) => ActivityLogRecord[];
  getActivityLogsByPaymentId: (paymentId: string) => ActivityLogRecord[];
  getActivityLogsByTicketId: (ticketId: string) => ActivityLogRecord[];
  getActivityLogsByAdminUserId: (adminUserId: string) => ActivityLogRecord[];

  // Settings & System Configuration (localStorage persistence)
  settings: SystemSettings;
  exportHistory: readonly ExportHistoryRecord[];
  updateSettingsSection: <K extends EditableSettingsSectionKey>(
    section: K,
    nextSectionValue: SystemSettings[K],
  ) => MutationResult<SystemSettings>;
  resetSettingsSection: (
    section: EditableSettingsSectionKey,
  ) => MutationResult<SystemSettings>;
  recordExportHistory: (
    entry: Omit<ExportHistoryRecord, "id">,
  ) => ExportHistoryRecord;

  notify: (message: string) => void;
}

const CustomersContext = createContext<CustomersContextValue | null>(null);

function toCustomerPropertyRecord(
  property: Property,
  activeTenantCount: number,
): CustomerPropertyRecord {
  const mappedStatus: CustomerPropertyRecord["status"] =
    property.status === "under_setup"
      ? "setup_pending"
      : property.status === "inactive"
        ? "inactive"
        : "active";

  return {
    id: property.id,
    customerId: property.customerId,
    name: property.name,
    city: property.address.city,
    area: property.address.line2 || property.address.line1,
    roomCount: property.roomCount,
    bedCount: property.totalBeds,
    tenantCount: activeTenantCount,
    status: mappedStatus,
  };
}

/**
 * Unified in-memory store:
 * Customer -> Property -> Floor -> Room -> Bed
 *
 * All structural and occupancy totals are computed dynamically from live arrays.
 */
export function CustomersProvider({ children }: { children: React.ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(() => [
    ...INITIAL_DEMO_CUSTOMERS,
  ]);
  const [rawProperties, setRawProperties] = useState<Property[]>(() => [
    ...INITIAL_DEMO_PROPERTIES,
  ]);
  const [floors, setFloors] = useState<Floor[]>(() => [...INITIAL_DEMO_FLOORS]);
  const [rooms, setRooms] = useState<Room[]>(() => [...INITIAL_DEMO_ROOMS]);
  const [beds, setBeds] = useState<Bed[]>(() => [...INITIAL_SYNCED_DEMO_BEDS]);
  const [tenants, setTenants] = useState<Tenant[]>(() => [
    ...INITIAL_DEMO_TENANTS,
  ]);
  const [importJobs, setImportJobs] = useState<TenantImportJob[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>(
    () => [...INITIAL_DEMO_SUBSCRIPTIONS],
  );
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>(() => [
    ...INITIAL_DEMO_PAYMENTS,
  ]);
  const [refundRecords, setRefundRecords] = useState<RefundRecord[]>(() => [
    ...INITIAL_DEMO_REFUNDS,
  ]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() => [
    ...INITIAL_DEMO_TICKETS,
  ]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>(() => [
    ...INITIAL_DEMO_ADMIN_USERS,
  ]);
  const [adminRoles, setAdminRoles] = useState<AdminRoleRecord[]>(() => [
    ...INITIAL_DEMO_ADMIN_ROLES,
  ]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRecord[]>(() => [
    ...INITIAL_DEMO_ACTIVITY_LOGS,
  ]);
  const nextActivitySeqRef = useRef<number>(1035);
  const lastAccessDeniedRef = useRef<string>("");
  const [activeAdminId, setActiveAdminIdState] = useState<string>("ADM-1");
  const [customerActivities, setCustomerActivities] = useState<
    CustomerActivityEntry[]
  >(() => [...INITIAL_CUSTOMER_ACTIVITIES]);
  const [propertyActivities, setPropertyActivities] = useState<
    PropertyActivityEntry[]
  >(() => [...INITIAL_PROPERTY_ACTIVITIES]);
  const settings = useSyncExternalStore(
    subscribeSettingsStore,
    getSettingsClientSnapshot,
    getSettingsServerSnapshot,
  );
  const exportHistory = useSyncExternalStore(
    subscribeExportHistoryStore,
    getExportHistoryClientSnapshot,
    getExportHistoryServerSnapshot,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      timerRef.current = null;
    }, 4000);
  }, []);

  // Derive active demo operator, role, permission evaluator, and Support Ticket assignees
  const activeAdmin = useMemo<AdminUserRecord>(() => {
    return (
      adminUsers.find((u) => u.id === activeAdminId) ??
      adminUsers[0] ??
      INITIAL_DEMO_ADMIN_USERS[0]
    );
  }, [adminUsers, activeAdminId]);

  const activeAdminRole = useMemo<AdminRoleRecord | undefined>(() => {
    return adminRoles.find((r) => r.id === activeAdmin.roleId);
  }, [adminRoles, activeAdmin.roleId]);

  const canDo = useCallback(
    (moduleKey: PermissionModuleKey, action: PermissionAction): boolean => {
      return adminHasPermission(activeAdmin, activeAdminRole, moduleKey, action);
    },
    [activeAdmin, activeAdminRole],
  );

  const supportAdmins = useMemo<DemoSupportAdmin[]>(() => {
    const roleMap = new Map(adminRoles.map((r) => [r.id, r]));
    return adminUsers.map((u) => ({
      id: u.id,
      name: u.name,
      role: roleMap.get(u.roleId)?.name ?? "Unassigned Role",
      initials: u.initials,
    }));
  }, [adminUsers, adminRoles]);

  const recordActivity = useCallback(
    (input: RecordActivityInput): ActivityLogRecord => {
      const id = `AUD-${nextActivitySeqRef.current}`;
      nextActivitySeqRef.current += 1;
      const entry: ActivityLogRecord = {
        id,
        action: input.action,
        description: input.description,
        actorAdminId: input.actorAdminId ?? activeAdmin.id,
        actorName: input.actorName ?? activeAdmin.name,
        actorRoleName:
          input.actorRoleName !== undefined
            ? input.actorRoleName
            : (activeAdminRole?.name ?? "Unknown Role"),
        module: input.module,
        category: input.category,
        actionType: input.actionType,
        severity: input.severity ?? "normal",
        entityType: input.entityType,
        entityId: input.entityId,
        entityLabel: input.entityLabel,
        customerId: input.customerId ?? null,
        propertyId: input.propertyId ?? null,
        subscriptionId: input.subscriptionId ?? null,
        paymentId: input.paymentId ?? null,
        ticketId: input.ticketId ?? null,
        previousValue: input.previousValue ?? null,
        newValue: input.newValue ?? null,
        metadata: input.metadata,
        timestamp: input.timestamp ?? getNowTimestamp(),
        isDemo: true,
      };
      setActivityLogs((prev) => [entry, ...prev]);
      return entry;
    },
    [activeAdmin, activeAdminRole],
  );

  const recordAccessDenied = useCallback(
    (moduleKey: PermissionModuleKey, pathname: string) => {
      const dedupeKey = `${activeAdmin.id}:${moduleKey}:${pathname}`;
      if (lastAccessDeniedRef.current === dedupeKey) return;
      lastAccessDeniedRef.current = dedupeKey;
      recordActivity({
        action: "Access Denied",
        description: `Blocked navigation to ${pathname} due to insufficient ${moduleKey}:view permission.`,
        module: "activity-logs",
        category: "security_settings",
        actionType: "access_denied",
        severity: "security",
        entityType: "access_control",
        entityId: moduleKey,
        entityLabel: pathname,
        previousValue: null,
        newValue: "Denied",
        metadata: {
          moduleKey,
          routeAttempted: pathname,
          adminStatus: ADMIN_STATUS_LABELS[activeAdmin.status],
        },
      });
    },
    [activeAdmin, recordActivity],
  );

  const getActivityLogsByCustomerId = useCallback(
    (customerId: string) =>
      activityLogs.filter((entry) => entry.customerId === customerId),
    [activityLogs],
  );
  const getActivityLogsByPropertyId = useCallback(
    (propertyId: string) =>
      activityLogs.filter((entry) => entry.propertyId === propertyId),
    [activityLogs],
  );
  const getActivityLogsBySubscriptionId = useCallback(
    (subscriptionId: string) =>
      activityLogs.filter((entry) => entry.subscriptionId === subscriptionId),
    [activityLogs],
  );
  const getActivityLogsByPaymentId = useCallback(
    (paymentId: string) =>
      activityLogs.filter((entry) => entry.paymentId === paymentId),
    [activityLogs],
  );
  const getActivityLogsByTicketId = useCallback(
    (ticketId: string) =>
      activityLogs.filter((entry) => entry.ticketId === ticketId),
    [activityLogs],
  );
  const getActivityLogsByAdminUserId = useCallback(
    (adminUserId: string) =>
      activityLogs.filter(
        (entry) =>
          entry.actorAdminId === adminUserId ||
          (entry.entityType === "admin_user" && entry.entityId === adminUserId),
      ),
    [activityLogs],
  );

  // Stage 15 Settings & System Configuration mutations (shared demo store + localStorage)
  const updateSettingsSection = useCallback(
    <K extends EditableSettingsSectionKey>(
      section: K,
      nextSectionValue: SystemSettings[K],
    ): MutationResult<SystemSettings> => {
      if (!canDo("settings", "edit")) {
        recordAccessDenied("settings", `/settings?section=${section}`);
        return {
          ok: false,
          error:
            "Your current demo role does not have permission to edit system settings.",
        };
      }

      const validationErrors = validateSettingsSection(
        section,
        nextSectionValue,
      );
      const firstError = Object.values(validationErrors)[0];
      if (firstError) {
        return { ok: false, error: firstError };
      }

      const prevSection = settings[section];
      const sectionMeta = getSettingsSectionMeta(section);

      const flattenForDiff = (obj: object): Record<string, string> => {
        const result: Record<string, string> = {};
        for (const [k, v] of Object.entries(obj)) {
          if (Array.isArray(v)) {
            result[k] = v.join(", ");
          } else if (v && typeof v === "object") {
            const enabledKeys = Object.entries(v as Record<string, unknown>)
              .filter(([, enabled]) => Boolean(enabled))
              .map(([itemKey]) => itemKey);
            result[k] = `${enabledKeys.length} enabled`;
          } else if (typeof v === "boolean") {
            result[k] = v ? "Enabled" : "Disabled";
          } else {
            result[k] = String(v ?? "");
          }
        }
        return result;
      };

      const prevFlat = flattenForDiff(prevSection as unknown as object);
      const nextFlat = flattenForDiff(nextSectionValue as unknown as object);
      const keys = Array.from(
        new Set([...Object.keys(prevFlat), ...Object.keys(nextFlat)]),
      );
      const diffPairs = keys.map((key) => ({
        label: key
          .replace(/([A-Z])/g, " $1")
          .replace(/_/g, " ")
          .replace(/^./, (ch) => ch.toUpperCase()),
        before: prevFlat[key] ?? "",
        after: nextFlat[key] ?? "",
      }));
      const diff = summarizeFieldDiff(diffPairs);

      if (diff.changedLabels.length === 0) {
        return { ok: true, data: settings };
      }

      const nextSettings: SystemSettings = {
        ...cloneSystemSettings(settings),
        [section]: nextSectionValue,
        updatedAt: getNowTimestamp(),
      };

      const persisted = commitSettingsToStore(nextSettings);

      const isSecuritySensitive =
        section === "payments" ||
        section === "subscriptions" ||
        section === "customer_onboarding" ||
        section === "support";

      recordActivity({
        action: `${sectionMeta.label} Updated`,
        description: `Updated ${diff.changedLabels.join(", ")} in ${sectionMeta.label}.`,
        module: "settings",
        category: "security_settings",
        actionType: "update",
        severity: isSecuritySensitive ? "security" : "normal",
        entityType: "settings",
        entityId: section,
        entityLabel: sectionMeta.label,
        previousValue: diff.previousValue,
        newValue: diff.newValue,
        metadata: {
          settingCategory: sectionMeta.label,
          fieldsChanged: diff.changedLabels.length,
        },
      });

      notify(
        persisted
          ? `${sectionMeta.label} saved.`
          : `${sectionMeta.label} updated for this session (browser storage unavailable).`,
      );
      return { ok: true, data: nextSettings };
    },
    [canDo, notify, recordAccessDenied, recordActivity, settings],
  );

  const resetSettingsSection = useCallback(
    (section: EditableSettingsSectionKey): MutationResult<SystemSettings> => {
      if (!canDo("settings", "edit")) {
        recordAccessDenied("settings", `/settings?section=${section}`);
        return {
          ok: false,
          error:
            "Your current demo role does not have permission to restore default settings.",
        };
      }

      const sectionMeta = getSettingsSectionMeta(section);
      const defaultsClone = cloneSystemSettings(DEFAULT_SYSTEM_SETTINGS);
      const nextSettings: SystemSettings = {
        ...cloneSystemSettings(settings),
        [section]: defaultsClone[section],
        updatedAt: getNowTimestamp(),
      };

      commitSettingsToStore(nextSettings);

      recordActivity({
        action: `${sectionMeta.label} Restored to Defaults`,
        description: `Restored ${sectionMeta.label} to BinRo Admin initial default configuration.`,
        module: "settings",
        category: "security_settings",
        actionType: "update",
        severity: "security",
        entityType: "settings",
        entityId: section,
        entityLabel: sectionMeta.label,
        previousValue: "Custom configuration",
        newValue: "Default configuration",
        metadata: {
          settingCategory: sectionMeta.label,
          restoredDefaults: true,
        },
      });

      notify(`${sectionMeta.label} restored to defaults.`);
      return { ok: true, data: nextSettings };
    },
    [canDo, notify, recordAccessDenied, recordActivity, settings],
  );

  const recordExportHistory = useCallback(
    (entry: Omit<ExportHistoryRecord, "id">): ExportHistoryRecord => {
      const record: ExportHistoryRecord = {
        ...entry,
        id: `EXP-${Date.now().toString(36).toUpperCase()}`,
      };
      commitExportHistoryToStore([record, ...exportHistory]);
      recordActivity({
        action: `Exported ${entry.label}`,
        description: `Generated ${entry.filename} (${entry.rowCount} row${entry.rowCount === 1 ? "" : "s"}) from Data & Export Settings.`,
        module: "settings",
        category: "security_settings",
        actionType: "update",
        severity: "normal",
        entityType: "settings",
        entityId: "data_export",
        entityLabel: entry.label,
        previousValue: null,
        newValue: entry.status === "generated" ? "Generated" : "Failed",
        metadata: {
          datasetType: entry.datasetType,
          rowCount: entry.rowCount,
          filename: entry.filename,
        },
      });
      return record;
    },
    [exportHistory, recordActivity],
  );

  // Derive Stage 13 adminActivities directly from the unified activityLogs (zero duplicate store)
  const adminActivities = useMemo<AdminActivityEntry[]>(() => {
    const mapActionToCategory = (
      entry: ActivityLogRecord,
    ): AdminActivityCategory | null => {
      if (entry.entityType !== "admin_user" && entry.entityType !== "admin_role") {
        return null;
      }
      const act = entry.action.toLowerCase();
      if (entry.entityType === "admin_user") {
        if (act.includes("created")) return "user_created";
        if (act.includes("assigned")) return "role_assigned";
        if (act.includes("role changed")) return "role_changed";
        if (act.includes("activated")) return "account_activated";
        if (act.includes("suspended")) return "account_suspended";
        if (act.includes("deactivated")) return "account_deactivated";
        return "user_updated";
      }
      if (act.includes("permissions")) return "permissions_updated";
      if (act.includes("created")) return "role_created";
      if (act.includes("duplicated")) return "role_duplicated";
      if (act.includes("archived")) return "role_archived";
      return "role_edited";
    };

    const result: AdminActivityEntry[] = [];
    for (const entry of activityLogs) {
      const cat = mapActionToCategory(entry);
      if (!cat) continue;
      result.push({
        id: entry.id,
        category: cat,
        description: entry.description,
        actorAdminId: entry.actorAdminId,
        actorName: entry.actorName,
        actorRoleName: entry.actorRoleName ?? "Unknown Role",
        targetType: entry.entityType === "admin_role" ? "role" : "user",
        targetId: entry.entityId,
        targetLabel: entry.entityLabel,
        timestamp: entry.timestamp,
      });
    }
    return result;
  }, [activityLogs]);

  const appendAdminActivity = useCallback(
    (params: {
      category: AdminActivityCategory;
      description: string;
      targetType: "user" | "role";
      targetId: string;
      targetLabel: string;
      previousValue?: string | null;
      newValue?: string | null;
      actionType?: ActivityLogRecord["actionType"];
      actionLabel?: string;
    }) => {
      const defaultLabels: Record<AdminActivityCategory, string> = {
        user_created: "Admin User Created",
        user_updated: "Admin Info Updated",
        role_assigned: "Admin Role Assigned",
        role_changed: "Admin Role Changed",
        permissions_updated: "Role Permissions Updated",
        account_activated: "Admin Account Activated",
        account_deactivated: "Admin Account Deactivated",
        account_suspended: "Admin Account Suspended",
        role_created: "Role Created",
        role_edited: "Role Edited",
        role_duplicated: "Role Duplicated",
        role_archived: "Role Archived",
      };
      const inferredActionType: ActivityLogRecord["actionType"] =
        params.actionType ??
        (params.category === "permissions_updated"
          ? "permission_change"
          : params.category === "user_created" ||
              params.category === "role_created" ||
              params.category === "role_duplicated"
            ? "create"
            : params.category === "role_assigned" ||
                params.category === "role_changed"
              ? "assignment"
              : params.category === "account_activated" ||
                  params.category === "account_deactivated" ||
                  params.category === "account_suspended" ||
                  params.category === "role_archived"
                ? "status_change"
                : "update");

      const isSecurityEvent =
        params.category === "permissions_updated" ||
        params.category === "account_deactivated" ||
        params.category === "account_suspended" ||
        params.category === "role_archived";

      recordActivity({
        action: params.actionLabel ?? defaultLabels[params.category],
        description: params.description,
        module: "admin-users",
        category: isSecurityEvent ? "security_settings" : "admin_users_roles",
        actionType: inferredActionType,
        severity: "security",
        entityType: params.targetType === "role" ? "admin_role" : "admin_user",
        entityId: params.targetId,
        entityLabel: params.targetLabel,
        previousValue: params.previousValue ?? null,
        newValue: params.newValue ?? null,
      });
    },
    [recordActivity],
  );

  const setActiveAdminId = useCallback(
    (nextId: string) => {
      const target = adminUsers.find((u) => u.id === nextId);
      if (!target) return;
      setActiveAdminIdState(nextId);
      notify(`Switched to ${target.name}.`);
    },
    [adminUsers, notify],
  );

  // Derive live structural & occupancy counts for every property from floors/rooms/beds
  const propertyRecords = useMemo<Property[]>(() => {
    return rawProperties.map((prop) => {
      const rel = computePropertyRoomRelationship(
        prop.id,
        prop.customerId,
        floors,
        rooms,
        beds,
      );
      return {
        ...prop,
        floors: rel.floorCount,
        roomCount: rel.roomCount,
        totalBeds: rel.totalBeds,
        occupiedBeds: rel.occupiedBeds,
        availableBeds: rel.availableBeds,
      };
    });
  }, [rawProperties, floors, rooms, beds]);

  // Deduplicated active & notice-period tenant counts per property from live tenants
  const activeTenantIdsByProperty = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const tenant of tenants) {
      if (!isOccupyingStatus(tenant.tenancy.status)) continue;
      const propId = tenant.accommodation.propertyId;
      if (!propId) continue;
      let bucket = map.get(propId);
      if (!bucket) {
        bucket = new Set<string>();
        map.set(propId, bucket);
      }
      bucket.add(tenant.id);
    }
    return map;
  }, [tenants]);

  const properties = useMemo<CustomerPropertyRecord[]>(
    () =>
      propertyRecords.map((prop) =>
        toCustomerPropertyRecord(
          prop,
          activeTenantIdsByProperty.get(prop.id)?.size ?? 0,
        ),
      ),
    [propertyRecords, activeTenantIdsByProperty],
  );

  // --- Selectors ---
  const getCustomerById = useCallback(
    (id: string) => customers.find((c) => c.id === id),
    [customers],
  );
  const getPropertiesByCustomerId = useCallback(
    (customerId: string) =>
      properties.filter((p) => p.customerId === customerId),
    [properties],
  );
  const getPropertiesFullByCustomerId = useCallback(
    (customerId: string) =>
      propertyRecords.filter((p) => p.customerId === customerId),
    [propertyRecords],
  );
  const getPropertyById = useCallback(
    (id: string) => propertyRecords.find((p) => p.id === id),
    [propertyRecords],
  );
  const getPropertyRelationship = useCallback(
    (propertyId: string) => {
      const prop = rawProperties.find((p) => p.id === propertyId);
      if (!prop) return undefined;
      return computePropertyRoomRelationship(
        prop.id,
        prop.customerId,
        floors,
        rooms,
        beds,
      );
    },
    [rawProperties, floors, rooms, beds],
  );
  const getPaymentsByCustomerId = useCallback(
    (customerId: string) =>
      paymentRecords
        .filter((item) => item.customerId === customerId)
        .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate)),
    [paymentRecords],
  );
  const getSubscriptionById = useCallback(
    (id: string) => subscriptions.find((sub) => sub.id === id),
    [subscriptions],
  );
  const getSubscriptionsByCustomerId = useCallback(
    (customerId: string) =>
      subscriptions.filter((sub) => sub.customerId === customerId),
    [subscriptions],
  );
  const getPaymentById = useCallback(
    (id: string) => paymentRecords.find((p) => p.id === id),
    [paymentRecords],
  );
  const getPaymentsBySubscriptionId = useCallback(
    (subscriptionId: string) =>
      paymentRecords
        .filter((p) => p.subscriptionId === subscriptionId)
        .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate)),
    [paymentRecords],
  );
  const getRefundsByPaymentId = useCallback(
    (paymentId: string) =>
      refundRecords
        .filter((r) => r.paymentId === paymentId)
        .sort((a, b) => b.refundDate.localeCompare(a.refundDate)),
    [refundRecords],
  );
  const getSupportByCustomerId = useCallback(
    (customerId: string) =>
      supportTickets
        .filter((item) => item.customerId === customerId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [supportTickets],
  );
  const getTicketById = useCallback(
    (id: string) => supportTickets.find((t) => t.id === id),
    [supportTickets],
  );
  const getActivitiesByCustomerId = useCallback(
    (customerId: string) =>
      customerActivities.filter((item) => item.customerId === customerId),
    [customerActivities],
  );
  const getPropertyActivities = useCallback(
    (propertyId: string) =>
      propertyActivities.filter((item) => item.propertyId === propertyId),
    [propertyActivities],
  );

  const getFloorsByPropertyId = useCallback(
    (propertyId: string) =>
      floors
        .filter((f) => f.propertyId === propertyId)
        .sort((a, b) => a.floorNumber - b.floorNumber),
    [floors],
  );
  const getFloorById = useCallback(
    (id: string) => floors.find((f) => f.id === id),
    [floors],
  );
  const getRoomsByPropertyId = useCallback(
    (propertyId: string) =>
      rooms
        .filter((r) => r.propertyId === propertyId)
        .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber)),
    [rooms],
  );
  const getRoomsByFloorId = useCallback(
    (floorId: string) =>
      rooms
        .filter((r) => r.floorId === floorId)
        .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber)),
    [rooms],
  );
  const getRoomById = useCallback(
    (id: string) => rooms.find((r) => r.id === id),
    [rooms],
  );
  const getBedsByRoomId = useCallback(
    (roomId: string) =>
      beds
        .filter((b) => b.roomId === roomId)
        .sort((a, b) => a.label.localeCompare(b.label)),
    [beds],
  );
  const getAvailableBedsByRoomId = useCallback(
    (roomId: string) =>
      beds
        .filter((b) => b.roomId === roomId && b.status === "available")
        .sort((a, b) => a.label.localeCompare(b.label)),
    [beds],
  );
  const getBedById = useCallback(
    (id: string) => beds.find((b) => b.id === id),
    [beds],
  );

  const getTenantById = useCallback(
    (id: string) => tenants.find((t) => t.id === id),
    [tenants],
  );
  const getTenantsByCustomerId = useCallback(
    (customerId: string) =>
      tenants.filter((t) => t.accommodation.customerId === customerId),
    [tenants],
  );
  const getTenantsByPropertyId = useCallback(
    (propertyId: string) =>
      tenants.filter((t) => t.accommodation.propertyId === propertyId),
    [tenants],
  );
  const getTenantsByRoomId = useCallback(
    (roomId: string) =>
      tenants.filter((t) => t.accommodation.roomId === roomId),
    [tenants],
  );

  // --- Customer Mutations ---
  const addCustomer = useCallback(
    (input: CustomerFormInput): MutationResult<Customer> => {
      const duplicateError = findDuplicateCustomer(customers, input);
      if (duplicateError) return { ok: false, error: duplicateError };

      const todayIso = new Date().toISOString().slice(0, 10);
      const nextId = generateNextCustomerId(customers);
      const newCustomer: Customer = {
        id: nextId,
        ownerName: input.ownerName.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        altPhone: input.altPhone.trim(),
        businessName:
          input.businessName.trim() || `${input.ownerName.trim()} PG`,
        businessType: input.businessType,
        businessAddress: input.businessAddress.trim(),
        city: input.city.trim(),
        state: input.state.trim(),
        pinCode: input.pinCode.trim(),
        adminNotes: input.adminNotes.trim(),
        accountStatus: "active",
        subscriptionStatus: "not_assigned",
        joinedDate: todayIso,
        subscriptionPlan: null,
        subscriptionRenewalDate: null,
      };

      setCustomers((prev) => [newCustomer, ...prev]);
      setCustomerActivities((prev) => [
        {
          id: `ACT-C-${Date.now()}`,
          customerId: nextId,
          title: "Customer registered (demo)",
          detail: `Created account for ${newCustomer.ownerName} (${newCustomer.businessName}).`,
          timestamp: todayIso,
          category: "account",
        },
        ...prev,
      ]);

      recordActivity({
        action: "Customer Created",
        description: `Registered PG owner account for ${newCustomer.ownerName} (${newCustomer.businessName}, ${newCustomer.city || "City unset"}).`,
        module: "customers",
        category: "customer_management",
        actionType: "create",
        entityType: "customer",
        entityId: nextId,
        entityLabel: newCustomer.businessName,
        customerId: nextId,
        newValue: "Active",
        metadata: { city: newCustomer.city, businessType: newCustomer.businessType },
      });

      notify(`Customer ${newCustomer.ownerName} (${nextId}) added.`);
      return { ok: true, data: newCustomer };
    },
    [customers, recordActivity, notify],
  );

  const updateCustomer = useCallback(
    (id: string, input: CustomerFormInput): MutationResult<Customer> => {
      const existing = customers.find((c) => c.id === id);
      if (!existing) return { ok: false, error: "Customer record not found." };

      const duplicateError = findDuplicateCustomer(customers, input, id);
      if (duplicateError) return { ok: false, error: duplicateError };

      const todayIso = new Date().toISOString().slice(0, 10);
      const updated: Customer = {
        ...existing,
        ownerName: input.ownerName.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        altPhone: input.altPhone.trim(),
        businessName: input.businessName.trim() || existing.businessName,
        businessType: input.businessType,
        businessAddress: input.businessAddress.trim(),
        city: input.city.trim(),
        state: input.state.trim(),
        pinCode: input.pinCode.trim(),
        adminNotes: input.adminNotes.trim(),
      };

      setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setCustomerActivities((prev) => [
        {
          id: `ACT-C-${Date.now()}`,
          customerId: id,
          title: "Customer details updated",
          detail: `Profile information saved for ${updated.ownerName}.`,
          timestamp: todayIso,
          category: "account",
        },
        ...prev,
      ]);

      const diff = summarizeFieldDiff([
        { label: "Owner", before: existing.ownerName, after: updated.ownerName },
        { label: "Business", before: existing.businessName, after: updated.businessName },
        { label: "City", before: existing.city, after: updated.city },
        { label: "Email", before: existing.email, after: updated.email },
        { label: "Phone", before: existing.phone, after: updated.phone },
      ]);
      recordActivity({
        action: "Customer Updated",
        description:
          diff.changedLabels.length > 0
            ? `Updated customer profile for ${updated.businessName} (${diff.changedLabels.join(", ")}).`
            : `Saved customer profile for ${updated.businessName}.`,
        module: "customers",
        category: "customer_management",
        actionType: "update",
        entityType: "customer",
        entityId: id,
        entityLabel: updated.businessName,
        customerId: id,
        previousValue: diff.previousValue,
        newValue: diff.newValue,
      });

      notify(`Updated ${updated.ownerName} (${id}).`);
      return { ok: true, data: updated };
    },
    [customers, recordActivity, notify],
  );

  const changeAccountStatus = useCallback(
    (
      id: string,
      nextStatus: CustomerAccountStatus,
    ): MutationResult<Customer> => {
      const existing = customers.find((c) => c.id === id);
      if (!existing) return { ok: false, error: "Customer record not found." };

      const todayIso = new Date().toISOString().slice(0, 10);
      const updated: Customer = { ...existing, accountStatus: nextStatus };
      setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setCustomerActivities((prev) => [
        {
          id: `ACT-C-${Date.now()}`,
          customerId: id,
          title: `Account status changed to ${ACCOUNT_STATUS_LABELS[nextStatus]}`,
          detail:
            "Associated properties, rooms, beds, tenants, payments, and subscriptions were preserved unchanged.",
          timestamp: todayIso,
          category: "account",
        },
        ...prev,
      ]);

      recordActivity({
        action: `Customer ${ACCOUNT_STATUS_LABELS[nextStatus]}`,
        description: `Changed ${existing.businessName} account status from ${ACCOUNT_STATUS_LABELS[existing.accountStatus]} to ${ACCOUNT_STATUS_LABELS[nextStatus]}. Existing records preserved.`,
        module: "customers",
        category: "customer_management",
        actionType: "status_change",
        severity: nextStatus === "suspended" ? "security" : "normal",
        entityType: "customer",
        entityId: id,
        entityLabel: existing.businessName,
        customerId: id,
        previousValue: ACCOUNT_STATUS_LABELS[existing.accountStatus],
        newValue: ACCOUNT_STATUS_LABELS[nextStatus],
      });

      notify(
        `${existing.ownerName} marked as ${ACCOUNT_STATUS_LABELS[nextStatus]}. Existing records preserved.`,
      );
      return { ok: true, data: updated };
    },
    [customers, recordActivity, notify],
  );

  // --- Property Mutations ---
  const addProperty = useCallback(
    (input: PropertyFormInput): MutationResult<Property> => {
      if (!canDo("properties", "create")) {
        recordAccessDenied("properties", "/properties");
        const msg = "Permission denied: your role cannot create properties.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const owner = customers.find((c) => c.id === input.customerId);
      if (!owner) {
        return {
          ok: false,
          error: "Select a valid registered customer before saving the property.",
        };
      }

      const parsedFloors = Number.parseInt(input.floors, 10);
      if (Number.isNaN(parsedFloors) || parsedFloors < 1 || parsedFloors > 50) {
        return {
          ok: false,
          error: "Enter a floor count between 1 and 50.",
        };
      }
      const floorsCount = parsedFloors;

      const duplicateError = findDuplicateProperty(rawProperties, input);
      if (duplicateError) return { ok: false, error: duplicateError };

      const todayIso = new Date().toISOString().slice(0, 10);
      const nextId = generateNextPropertyId(rawProperties);

      const newProperty: Property = {
        id: nextId,
        customerId: owner.id,
        name: input.name.trim(),
        propertyType: input.propertyType,
        description: input.description.trim(),
        contactPhone: input.contactPhone.trim(),
        contactEmail: input.contactEmail.trim(),
        address: {
          line1: input.addressLine1.trim(),
          line2: input.addressLine2.trim(),
          city: input.city.trim(),
          state: input.state.trim(),
          pinCode: input.pinCode.trim(),
          country: input.country.trim() || "India",
        },
        floors: floorsCount,
        status: input.status,
        adminNotes: input.adminNotes.trim(),
        roomCount: 0,
        totalBeds: 0,
        occupiedBeds: 0,
        availableBeds: 0,
        createdAt: todayIso,
        updatedAt: todayIso,
      };

      // Create the exact requested number of distinct floor records (0 = Ground Floor, 1 = First Floor, ...)
      let nextFloorSeq = floors.reduce((max, item) => {
        const parsed = Number.parseInt(item.id.replace(/\D/g, ""), 10);
        return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
      }, 300);
      const createdFloors: Floor[] = [];
      const usedFloorNumbers = new Set<number>();
      for (let floorNum = 0; floorNum < floorsCount; floorNum += 1) {
        if (usedFloorNumbers.has(floorNum)) continue;
        usedFloorNumbers.add(floorNum);
        nextFloorSeq += 1;
        createdFloors.push({
          id: `FLR-${nextFloorSeq}`,
          propertyId: nextId,
          name: getFloorDisplayName(floorNum),
          floorNumber: floorNum,
        });
      }

      setRawProperties((prev) => [newProperty, ...prev]);
      setFloors((prev) => [...prev, ...createdFloors]);
      setPropertyActivities((prev) => [
        {
          id: `PACT-${Date.now()}`,
          propertyId: nextId,
          title: "Property registered (demo)",
          detail: `Linked under ${owner.businessName} (${owner.id}). Created ${createdFloors.length} floor record(s).`,
          timestamp: todayIso,
          category: "customer",
        },
        ...prev,
      ]);
      setCustomerActivities((prev) => [
        {
          id: `ACT-C-${Date.now() + 1}`,
          customerId: owner.id,
          title: "New property added",
          detail: `Registered ${newProperty.name} (${nextId}) in ${newProperty.address.city} with ${createdFloors.length} floor(s).`,
          timestamp: todayIso,
          category: "property",
        },
        ...prev,
      ]);

      recordActivity({
        action: "Property Created",
        description: `Registered property "${newProperty.name}" (${nextId}) under ${owner.businessName} with ${createdFloors.length} floor(s).`,
        module: "properties",
        category: "property_management",
        actionType: "create",
        entityType: "property",
        entityId: nextId,
        entityLabel: newProperty.name,
        customerId: owner.id,
        propertyId: nextId,
        newValue: PROPERTY_STATUS_LABELS[newProperty.status],
        metadata: {
          city: newProperty.address.city,
          floorsCreated: createdFloors.length,
        },
      });

      notify(
        `Property ${newProperty.name} (${nextId}) added under ${owner.ownerName} with ${createdFloors.length} floor(s).`,
      );
      return { ok: true, data: newProperty };
    },
    [
      canDo,
      customers,
      rawProperties,
      floors,
      recordAccessDenied,
      recordActivity,
      notify,
    ],
  );

  const updateProperty = useCallback(
    (id: string, input: PropertyFormInput): MutationResult<Property> => {
      if (!canDo("properties", "edit")) {
        recordAccessDenied("properties", `/properties/${id}`);
        const msg = "Permission denied: your role cannot edit properties.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = rawProperties.find((p) => p.id === id);
      if (!existing) return { ok: false, error: "Property record not found." };

      const duplicateError = findDuplicateProperty(
        rawProperties,
        { ...input, customerId: existing.customerId },
        id,
      );
      if (duplicateError) return { ok: false, error: duplicateError };

      const todayIso = new Date().toISOString().slice(0, 10);
      const updated: Property = {
        ...existing,
        name: input.name.trim(),
        propertyType: input.propertyType,
        description: input.description.trim(),
        contactPhone: input.contactPhone.trim(),
        contactEmail: input.contactEmail.trim(),
        address: {
          line1: input.addressLine1.trim(),
          line2: input.addressLine2.trim(),
          city: input.city.trim(),
          state: input.state.trim(),
          pinCode: input.pinCode.trim(),
          country: input.country.trim() || "India",
        },
        status: input.status,
        adminNotes: input.adminNotes.trim(),
        updatedAt: todayIso,
      };

      setRawProperties((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setPropertyActivities((prev) => [
        {
          id: `PACT-${Date.now()}`,
          propertyId: id,
          title: "Property details updated",
          detail: `Updated metadata and address for ${updated.name}.`,
          timestamp: todayIso,
          category: "property",
        },
        ...prev,
      ]);

      const diff = summarizeFieldDiff([
        { label: "Name", before: existing.name, after: updated.name },
        { label: "City", before: existing.address.city, after: updated.address.city },
        { label: "Status", before: PROPERTY_STATUS_LABELS[existing.status], after: PROPERTY_STATUS_LABELS[updated.status] },
      ]);
      recordActivity({
        action: "Property Updated",
        description:
          diff.changedLabels.length > 0
            ? `Updated "${updated.name}" (${diff.changedLabels.join(", ")}).`
            : `Updated metadata and address for "${updated.name}".`,
        module: "properties",
        category: "property_management",
        actionType: "update",
        entityType: "property",
        entityId: id,
        entityLabel: updated.name,
        customerId: existing.customerId,
        propertyId: id,
        previousValue: diff.previousValue,
        newValue: diff.newValue,
      });

      notify(`Updated property ${updated.name} (${id}).`);
      return { ok: true, data: updated };
    },
    [canDo, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  const changePropertyStatus = useCallback(
    (id: string, nextStatus: PropertyStatus): MutationResult<Property> => {
      if (!canDo("properties", "suspend_activate")) {
        recordAccessDenied("properties", `/properties/${id}`);
        const msg =
          "Permission denied: your role cannot change property status.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = rawProperties.find((p) => p.id === id);
      if (!existing) return { ok: false, error: "Property record not found." };

      const todayIso = new Date().toISOString().slice(0, 10);
      const updated: Property = {
        ...existing,
        status: nextStatus,
        updatedAt: todayIso,
      };

      setRawProperties((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setPropertyActivities((prev) => [
        {
          id: `PACT-${Date.now()}`,
          propertyId: id,
          title: `Property status changed to ${PROPERTY_STATUS_LABELS[nextStatus]}`,
          detail:
            "Rooms, beds, tenants, finance records, customer status, and subscriptions remain preserved.",
          timestamp: todayIso,
          category: "status",
        },
        ...prev,
      ]);

      recordActivity({
        action: "Property Status Changed",
        description: `Changed "${existing.name}" status from ${PROPERTY_STATUS_LABELS[existing.status]} to ${PROPERTY_STATUS_LABELS[nextStatus]}.`,
        module: "properties",
        category: "property_management",
        actionType: "status_change",
        entityType: "property",
        entityId: id,
        entityLabel: existing.name,
        customerId: existing.customerId,
        propertyId: id,
        previousValue: PROPERTY_STATUS_LABELS[existing.status],
        newValue: PROPERTY_STATUS_LABELS[nextStatus],
      });

      notify(
        `${existing.name} marked as ${PROPERTY_STATUS_LABELS[nextStatus]}. Existing records preserved.`,
      );
      return { ok: true, data: updated };
    },
    [canDo, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  // --- Floor Mutations ---
  const addFloor = useCallback(
    (input: FloorFormInput): MutationResult<Floor> => {
      if (!canDo("rooms-beds", "create")) {
        recordAccessDenied("rooms-beds", "/rooms-beds");
        const msg = "Permission denied: your role cannot create floors.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const property = rawProperties.find((p) => p.id === input.propertyId);
      if (!property) {
        return { ok: false, error: "Select a valid property." };
      }

      const floorNum = Number.parseInt(input.floorNumber, 10);
      if (Number.isNaN(floorNum) || floorNum < -2 || floorNum > 50) {
        return { ok: false, error: "Enter a valid floor number (0 for Ground, 1 for First, etc.)." };
      }

      const name = input.name.trim();
      if (!name) return { ok: false, error: "Floor name is required." };

      const existingFloors = floors.filter((f) => f.propertyId === property.id);
      if (existingFloors.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
        return {
          ok: false,
          error: `Floor "${name}" already exists in ${property.name}.`,
        };
      }
      if (existingFloors.some((f) => f.floorNumber === floorNum)) {
        return {
          ok: false,
          error: `Floor number ${floorNum} is already assigned in ${property.name}.`,
        };
      }

      const newFloor: Floor = {
        id: generateNextId("FLR", floors, 300),
        propertyId: property.id,
        name,
        floorNumber: floorNum,
      };

      setFloors((prev) => [...prev, newFloor]);
      recordActivity({
        action: "Floor Created",
        description: `Added floor "${name}" (Floor ${floorNum}) to ${property.name}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "create",
        entityType: "floor",
        entityId: newFloor.id,
        entityLabel: name,
        customerId: property.customerId,
        propertyId: property.id,
        newValue: `Floor ${floorNum}`,
      });
      notify(`Added "${name}" to ${property.name}.`);
      return { ok: true, data: newFloor };
    },
    [canDo, rawProperties, floors, recordAccessDenied, recordActivity, notify],
  );

  const updateFloor = useCallback(
    (id: string, input: FloorFormInput): MutationResult<Floor> => {
      if (!canDo("rooms-beds", "edit")) {
        recordAccessDenied("rooms-beds", "/rooms-beds");
        const msg = "Permission denied: your role cannot edit floors.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = floors.find((f) => f.id === id);
      if (!existing) return { ok: false, error: "Floor not found." };

      const floorNum = Number.parseInt(input.floorNumber, 10);
      if (Number.isNaN(floorNum) || floorNum < -2 || floorNum > 50) {
        return { ok: false, error: "Enter a valid floor number." };
      }

      const name = input.name.trim();
      if (!name) return { ok: false, error: "Floor name is required." };

      const siblings = floors.filter(
        (f) => f.propertyId === existing.propertyId && f.id !== id,
      );
      if (siblings.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
        return {
          ok: false,
          error: `Another floor named "${name}" already exists in this property.`,
        };
      }
      if (siblings.some((f) => f.floorNumber === floorNum)) {
        return {
          ok: false,
          error: `Floor number ${floorNum} is already used in this property.`,
        };
      }

      const updated: Floor = { ...existing, name, floorNumber: floorNum };
      setFloors((prev) => prev.map((f) => (f.id === id ? updated : f)));

      const property = rawProperties.find((p) => p.id === existing.propertyId);
      const diff = summarizeFieldDiff([
        { label: "Name", before: existing.name, after: name },
        {
          label: "Floor Number",
          before: String(existing.floorNumber),
          after: String(floorNum),
        },
      ]);
      recordActivity({
        action: "Floor Updated",
        description:
          diff.changedLabels.length > 0
            ? `Updated floor "${name}" (${diff.changedLabels.join(", ")}).`
            : `Saved details for floor "${name}".`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "update",
        entityType: "floor",
        entityId: id,
        entityLabel: name,
        customerId: property?.customerId ?? null,
        propertyId: existing.propertyId,
        previousValue: diff.previousValue,
        newValue: diff.newValue,
      });

      notify(`Updated floor "${name}".`);
      return { ok: true, data: updated };
    },
    [canDo, floors, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  const deleteEmptyFloor = useCallback(
    (id: string): MutationResult<Floor> => {
      if (!canDo("rooms-beds", "edit")) {
        recordAccessDenied("rooms-beds", "/rooms-beds");
        const msg = "Permission denied: your role cannot remove floors.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = floors.find((f) => f.id === id);
      if (!existing) return { ok: false, error: "Floor not found." };

      const roomCount = rooms.filter((r) => r.floorId === id).length;
      if (roomCount > 0) {
        return {
          ok: false,
          error: `Cannot remove "${existing.name}" because it contains ${roomCount} room(s).`,
        };
      }

      const property = rawProperties.find((p) => p.id === existing.propertyId);
      setFloors((prev) => prev.filter((f) => f.id !== id));
      recordActivity({
        action: "Empty Floor Removed",
        description: `Removed empty floor "${existing.name}" (Floor ${existing.floorNumber}) from ${property?.name ?? existing.propertyId}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "status_change",
        entityType: "floor",
        entityId: id,
        entityLabel: existing.name,
        customerId: property?.customerId ?? null,
        propertyId: existing.propertyId,
        previousValue: `Floor ${existing.floorNumber}`,
        newValue: "Removed",
      });
      notify(`Removed empty floor "${existing.name}".`);
      return { ok: true, data: existing };
    },
    [canDo, floors, rooms, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  // --- Room Mutations ---
  const addRoom = useCallback(
    (input: RoomFormInput): MutationResult<Room> => {
      if (!canDo("rooms-beds", "create")) {
        recordAccessDenied("rooms-beds", "/rooms-beds");
        const msg = "Permission denied: your role cannot create rooms.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const property = rawProperties.find((p) => p.id === input.propertyId);
      const floor = floors.find(
        (f) => f.id === input.floorId && f.propertyId === input.propertyId,
      );
      if (!property || !floor) {
        return {
          ok: false,
          error: "Select a valid property and floor relationship.",
        };
      }

      const roomNumber = input.roomNumber.trim();
      if (!roomNumber) return { ok: false, error: "Room number is required." };

      const maxCap = Number.parseInt(input.maxCapacity, 10);
      if (!Number.isInteger(maxCap) || maxCap < 1 || maxCap > 20) {
        return {
          ok: false,
          error: "Maximum bed capacity must be a positive integer (1–20).",
        };
      }

      const dup = rooms.some(
        (r) =>
          r.propertyId === property.id &&
          r.roomNumber.toLowerCase() === roomNumber.toLowerCase(),
      );
      if (dup) {
        return {
          ok: false,
          error: `Room "${roomNumber}" already exists in ${property.name}.`,
        };
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const newRoom: Room = {
        id: generateNextId("RM", rooms, 400),
        propertyId: property.id,
        floorId: floor.id,
        roomNumber,
        roomType: input.roomType,
        maxCapacity: maxCap,
        description: input.description.trim(),
        status: input.status,
        createdAt: todayIso,
        updatedAt: todayIso,
      };

      setRooms((prev) => [...prev, newRoom]);
      recordActivity({
        action: "Room Created",
        description: `Added Room ${roomNumber} under ${floor.name} in ${property.name}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "create",
        entityType: "room",
        entityId: newRoom.id,
        entityLabel: `Room ${roomNumber}`,
        customerId: property.customerId,
        propertyId: property.id,
        newValue: `${ROOM_STATUS_LABELS[newRoom.status]} · capacity ${maxCap}`,
      });

      notify(`Added Room ${roomNumber} under ${floor.name} (${property.name}).`);
      return { ok: true, data: newRoom };
    },
    [canDo, rawProperties, floors, rooms, recordAccessDenied, recordActivity, notify],
  );

  const updateRoom = useCallback(
    (id: string, input: RoomFormInput): MutationResult<Room> => {
      if (!canDo("rooms-beds", "edit")) {
        recordAccessDenied("rooms-beds", `/rooms-beds/${id}`);
        const msg = "Permission denied: your role cannot edit rooms.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = rooms.find((r) => r.id === id);
      if (!existing) return { ok: false, error: "Room not found." };

      const targetFloor = floors.find(
        (f) => f.id === input.floorId && f.propertyId === existing.propertyId,
      );
      if (!targetFloor) {
        return {
          ok: false,
          error: "Select a valid floor belonging to the same property.",
        };
      }

      const roomNumber = input.roomNumber.trim();
      if (!roomNumber) return { ok: false, error: "Room number is required." };

      const maxCap = Number.parseInt(input.maxCapacity, 10);
      if (!Number.isInteger(maxCap) || maxCap < 1 || maxCap > 20) {
        return {
          ok: false,
          error: "Maximum bed capacity must be a positive integer (1–20).",
        };
      }

      const roomBeds = beds.filter((b) => b.roomId === id);
      const existingBedCount = roomBeds.length;
      if (maxCap < existingBedCount) {
        return {
          ok: false,
          error: `Capacity cannot be lower than the ${existingBedCount} existing bed(s) configured in this room.`,
        };
      }

      // Protect occupied rooms from being switched to inactive or maintenance
      if (input.status !== existing.status && input.status !== "active") {
        const roomBedIds = new Set(roomBeds.map((b) => b.id));
        const activeTenantsInRoom = tenants.filter(
          (t) =>
            isOccupyingStatus(t.tenancy.status) &&
            (t.accommodation.roomId === id ||
              (t.accommodation.bedId !== null && roomBedIds.has(t.accommodation.bedId))),
        );
        const occupiedBedCount = roomBeds.filter((b) => b.status === "occupied").length;
        if (activeTenantsInRoom.length > 0 || occupiedBedCount > 0) {
          const msg = `Cannot mark Room ${existing.roomNumber} as ${ROOM_STATUS_LABELS[input.status]} while ${Math.max(activeTenantsInRoom.length, occupiedBedCount)} active or notice-period tenant(s) occupy it. Transfer or move out tenants first.`;
          notify(msg);
          return { ok: false, error: msg };
        }
      }

      const dup = rooms.some(
        (r) =>
          r.propertyId === existing.propertyId &&
          r.id !== id &&
          r.roomNumber.toLowerCase() === roomNumber.toLowerCase(),
      );
      if (dup) {
        return {
          ok: false,
          error: `Another room numbered "${roomNumber}" already exists in this property.`,
        };
      }

      const floorChanged = targetFloor.id !== existing.floorId;
      const previousFloor = floors.find((f) => f.id === existing.floorId);
      const todayIso = new Date().toISOString().slice(0, 10);
      const updated: Room = {
        ...existing,
        floorId: targetFloor.id,
        roomNumber,
        roomType: input.roomType,
        maxCapacity: maxCap,
        description: input.description.trim(),
        status: input.status,
        updatedAt: todayIso,
      };

      setRooms((prev) => prev.map((r) => (r.id === id ? updated : r)));

      // Cascade floor reassignment to room's beds and tenants without disturbing assignments
      if (floorChanged) {
        setBeds((prev) =>
          prev.map((b) =>
            b.roomId === id
              ? { ...b, floorId: targetFloor.id, updatedAt: todayIso }
              : b,
          ),
        );
        setTenants((prev) =>
          prev.map((t) =>
            t.accommodation.roomId === id
              ? {
                  ...t,
                  accommodation: {
                    ...t.accommodation,
                    floorId: targetFloor.id,
                  },
                  updatedAt: todayIso,
                }
              : t,
          ),
        );
      }

      const property = rawProperties.find((p) => p.id === existing.propertyId);
      const diff = summarizeFieldDiff([
        { label: "Room Number", before: existing.roomNumber, after: roomNumber },
        {
          label: "Floor",
          before: previousFloor?.name ?? existing.floorId,
          after: targetFloor.name,
        },
        {
          label: "Capacity",
          before: String(existing.maxCapacity),
          after: String(maxCap),
        },
        {
          label: "Status",
          before: ROOM_STATUS_LABELS[existing.status],
          after: ROOM_STATUS_LABELS[input.status],
        },
      ]);

      recordActivity({
        action: "Room Updated",
        description:
          diff.changedLabels.length > 0
            ? `Updated Room ${roomNumber} in ${property?.name ?? existing.propertyId} (${diff.changedLabels.join(", ")}).`
            : `Updated details for Room ${roomNumber} in ${property?.name ?? existing.propertyId}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "update",
        entityType: "room",
        entityId: id,
        entityLabel: `Room ${roomNumber}`,
        customerId: property?.customerId ?? null,
        propertyId: existing.propertyId,
        previousValue: diff.previousValue,
        newValue: diff.newValue,
      });

      notify(
        floorChanged
          ? `Updated Room ${roomNumber} and moved it to ${targetFloor.name}. Beds and tenant assignments preserved.`
          : `Updated Room ${roomNumber}.`,
      );
      return { ok: true, data: updated };
    },
    [canDo, rooms, floors, beds, tenants, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  const changeRoomStatus = useCallback(
    (id: string, nextStatus: RoomStatus): MutationResult<Room> => {
      if (!canDo("rooms-beds", "suspend_activate")) {
        recordAccessDenied("rooms-beds", `/rooms-beds/${id}`);
        const msg = "Permission denied: your role cannot change room status.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = rooms.find((r) => r.id === id);
      if (!existing) return { ok: false, error: "Room not found." };

      if (nextStatus !== "active") {
        const roomBeds = beds.filter((b) => b.roomId === id);
        const roomBedIds = new Set(roomBeds.map((b) => b.id));
        const activeTenantsInRoom = tenants.filter(
          (t) =>
            isOccupyingStatus(t.tenancy.status) &&
            (t.accommodation.roomId === id ||
              (t.accommodation.bedId !== null && roomBedIds.has(t.accommodation.bedId))),
        );
        const occupiedBedCount = roomBeds.filter((b) => b.status === "occupied").length;
        if (activeTenantsInRoom.length > 0 || occupiedBedCount > 0) {
          const msg = `Cannot mark Room ${existing.roomNumber} as ${ROOM_STATUS_LABELS[nextStatus]} while ${Math.max(activeTenantsInRoom.length, occupiedBedCount)} active or notice-period tenant(s) occupy it. Transfer or move out tenants first.`;
          notify(msg);
          return { ok: false, error: msg };
        }
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const updated: Room = {
        ...existing,
        status: nextStatus,
        updatedAt: todayIso,
      };

      setRooms((prev) => prev.map((r) => (r.id === id ? updated : r)));

      const property = rawProperties.find((p) => p.id === existing.propertyId);
      recordActivity({
        action: "Room Status Changed",
        description: `Changed Room ${existing.roomNumber} status from ${ROOM_STATUS_LABELS[existing.status]} to ${ROOM_STATUS_LABELS[nextStatus]}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "status_change",
        entityType: "room",
        entityId: id,
        entityLabel: `Room ${existing.roomNumber}`,
        customerId: property?.customerId ?? null,
        propertyId: existing.propertyId,
        previousValue: ROOM_STATUS_LABELS[existing.status],
        newValue: ROOM_STATUS_LABELS[nextStatus],
      });

      notify(`Room ${existing.roomNumber} marked as ${ROOM_STATUS_LABELS[nextStatus]}.`);
      return { ok: true, data: updated };
    },
    [canDo, rooms, beds, tenants, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  const deleteEmptyRoom = useCallback(
    (id: string): MutationResult<Room> => {
      if (!canDo("rooms-beds", "edit")) {
        recordAccessDenied("rooms-beds", `/rooms-beds/${id}`);
        const msg = "Permission denied: your role cannot remove rooms.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = rooms.find((r) => r.id === id);
      if (!existing) return { ok: false, error: "Room not found." };

      const roomBeds = beds.filter((b) => b.roomId === id);
      if (roomBeds.length > 0) {
        return {
          ok: false,
          error: `Cannot delete Room ${existing.roomNumber} because it contains ${roomBeds.length} configured bed(s). Remove unused beds first.`,
        };
      }

      const hasTenantHistory = tenants.some(
        (t) =>
          t.accommodation.roomId === id ||
          t.history.some(
            (h) =>
              h.propertyId === existing.propertyId &&
              h.roomNumber.toLowerCase() === existing.roomNumber.toLowerCase(),
          ),
      );
      if (hasTenantHistory) {
        return {
          ok: false,
          error: `Cannot delete Room ${existing.roomNumber} because it has linked tenant or occupancy history. Mark it Inactive instead.`,
        };
      }

      const property = rawProperties.find((p) => p.id === existing.propertyId);
      setRooms((prev) => prev.filter((r) => r.id !== id));
      recordActivity({
        action: "Empty Room Removed",
        description: `Deleted empty Room ${existing.roomNumber} from ${property?.name ?? existing.propertyId}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "status_change",
        entityType: "room",
        entityId: id,
        entityLabel: `Room ${existing.roomNumber}`,
        customerId: property?.customerId ?? null,
        propertyId: existing.propertyId,
        previousValue: ROOM_STATUS_LABELS[existing.status],
        newValue: "Removed",
      });
      notify(`Deleted empty Room ${existing.roomNumber}.`);
      return { ok: true, data: existing };
    },
    [canDo, rooms, beds, tenants, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  // --- Bed Mutations ---
  const addBed = useCallback(
    (roomId: string, input: BedFormInput): MutationResult<Bed> => {
      if (!canDo("rooms-beds", "create")) {
        recordAccessDenied("rooms-beds", `/rooms-beds/${roomId}`);
        const msg = "Permission denied: your role cannot add beds.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const room = rooms.find((r) => r.id === roomId);
      if (!room) return { ok: false, error: "Room not found." };

      if (input.status === "occupied") {
        return {
          ok: false,
          error:
            "Beds cannot be manually marked Occupied. Assign an active tenant in the Tenants module instead.",
        };
      }

      const roomBeds = beds.filter((b) => b.roomId === roomId);
      if (roomBeds.length >= room.maxCapacity) {
        return {
          ok: false,
          error: `Room ${room.roomNumber} has reached its maximum capacity of ${room.maxCapacity} beds.`,
        };
      }

      const label = input.label.trim();
      if (!label) return { ok: false, error: "Bed label is required." };

      if (roomBeds.some((b) => b.label.toLowerCase() === label.toLowerCase())) {
        return {
          ok: false,
          error: `Bed "${label}" already exists in Room ${room.roomNumber}.`,
        };
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const newBed: Bed = {
        id: generateNextId("BED", beds, 500),
        roomId: room.id,
        propertyId: room.propertyId,
        floorId: room.floorId,
        label,
        status: input.status,
        occupancy: {
          isOccupied: false,
          tenantId: null,
          tenantLabel: null,
          sinceDate: null,
        },
        hasHistory: false,
        notes: input.notes.trim(),
        updatedAt: todayIso,
      };

      setBeds((prev) => [...prev, newBed]);
      const property = rawProperties.find((p) => p.id === room.propertyId);
      recordActivity({
        action: "Bed Created",
        description: `Added bed "${label}" to Room ${room.roomNumber} in ${property?.name ?? room.propertyId}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "create",
        entityType: "bed",
        entityId: newBed.id,
        entityLabel: label,
        customerId: property?.customerId ?? null,
        propertyId: room.propertyId,
        newValue: BED_STATUS_LABELS[newBed.status],
      });
      notify(`Added bed "${label}" to Room ${room.roomNumber}.`);
      return { ok: true, data: newBed };
    },
    [canDo, rooms, beds, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  const generateBedsForRoom = useCallback(
    (roomId: string): MutationResult<Bed[]> => {
      if (!canDo("rooms-beds", "create")) {
        recordAccessDenied("rooms-beds", `/rooms-beds/${roomId}`);
        const msg = "Permission denied: your role cannot generate beds.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const room = rooms.find((r) => r.id === roomId);
      if (!room) return { ok: false, error: "Room not found." };

      const roomBeds = beds.filter((b) => b.roomId === roomId);
      const remaining = room.maxCapacity - roomBeds.length;
      if (remaining <= 0) {
        return {
          ok: false,
          error: `Room ${room.roomNumber} already has all ${room.maxCapacity} bed(s) configured.`,
        };
      }

      const existingLabels = new Set(roomBeds.map((b) => b.label.toLowerCase()));
      const newLabels = generateBedLabels(
        room.roomNumber,
        existingLabels,
        remaining,
      );

      let nextNumeric = beds.reduce((max, item) => {
        const parsed = Number.parseInt(item.id.replace(/\D/g, ""), 10);
        return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
      }, 500);

      const todayIso = new Date().toISOString().slice(0, 10);
      const created: Bed[] = newLabels.map((label) => {
        nextNumeric += 1;
        return {
          id: `BED-${nextNumeric}`,
          roomId: room.id,
          propertyId: room.propertyId,
          floorId: room.floorId,
          label,
          status: "available",
          occupancy: {
            isOccupied: false,
            tenantId: null,
            tenantLabel: null,
            sinceDate: null,
          },
          hasHistory: false,
          notes: "",
          updatedAt: todayIso,
        };
      });

      setBeds((prev) => [...prev, ...created]);
      const property = rawProperties.find((p) => p.id === room.propertyId);
      recordActivity({
        action: "Beds Generated",
        description: `Generated ${created.length} available bed(s) (${newLabels.join(", ")}) for Room ${room.roomNumber}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "create",
        entityType: "room",
        entityId: room.id,
        entityLabel: `Room ${room.roomNumber}`,
        customerId: property?.customerId ?? null,
        propertyId: room.propertyId,
        newValue: `${created.length} bed(s) added`,
      });
      notify(`Generated ${created.length} bed(s) for Room ${room.roomNumber}.`);
      return { ok: true, data: created };
    },
    [canDo, rooms, beds, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  const updateBed = useCallback(
    (id: string, input: BedFormInput): MutationResult<Bed> => {
      if (!canDo("rooms-beds", "edit")) {
        recordAccessDenied("rooms-beds", "/rooms-beds");
        const msg = "Permission denied: your role cannot edit beds.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = beds.find((b) => b.id === id);
      if (!existing) return { ok: false, error: "Bed not found." };

      const label = input.label.trim();
      if (!label) return { ok: false, error: "Bed label is required." };

      const duplicate = beds.some(
        (b) =>
          b.roomId === existing.roomId &&
          b.id !== id &&
          b.label.toLowerCase() === label.toLowerCase(),
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Another bed labeled "${label}" already exists in this room.`,
        };
      }

      const linkedTenant = tenants.find(
        (t) =>
          isOccupyingStatus(t.tenancy.status) &&
          (t.accommodation.bedId === id ||
            (existing.occupancy.tenantId !== null &&
              t.id === existing.occupancy.tenantId)),
      );

      // Block manual assignment to Occupied for non-occupied beds
      if (existing.status !== "occupied" && input.status === "occupied") {
        return {
          ok: false,
          error:
            "Beds cannot be manually marked Occupied. Assign an active tenant in the Tenants module instead.",
        };
      }

      // Block releasing an occupied bed while an active/notice-period tenant remains assigned
      if (
        (existing.status === "occupied" || Boolean(linkedTenant)) &&
        input.status !== "occupied"
      ) {
        const who = linkedTenant
          ? `${linkedTenant.fullName} (${linkedTenant.id})`
          : existing.occupancy.tenantLabel || "an assigned tenant";
        const msg = `Cannot change bed "${existing.label}" to ${BED_STATUS_LABELS[input.status]} while ${who} is still assigned. Transfer or move out the tenant first to preserve tenancy history.`;
        notify(msg);
        return { ok: false, error: msg };
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const updated: Bed = {
        ...existing,
        label,
        status: existing.status === "occupied" ? "occupied" : input.status,
        occupancy:
          existing.status === "occupied" ? existing.occupancy : existing.occupancy,
        hasHistory: existing.hasHistory,
        notes: input.notes.trim(),
        updatedAt: todayIso,
      };

      setBeds((prev) => prev.map((b) => (b.id === id ? updated : b)));

      const property = rawProperties.find((p) => p.id === existing.propertyId);
      const diff = summarizeFieldDiff([
        { label: "Label", before: existing.label, after: label },
        {
          label: "Status",
          before: BED_STATUS_LABELS[existing.status],
          after: BED_STATUS_LABELS[updated.status],
        },
        { label: "Notes", before: existing.notes || "—", after: updated.notes || "—" },
      ]);
      recordActivity({
        action: "Bed Updated",
        description:
          diff.changedLabels.length > 0
            ? `Updated bed "${label}" (${diff.changedLabels.join(", ")}).`
            : `Saved details for bed "${label}".`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "update",
        entityType: "bed",
        entityId: id,
        entityLabel: label,
        customerId: property?.customerId ?? null,
        propertyId: existing.propertyId,
        previousValue: diff.previousValue,
        newValue: diff.newValue,
      });

      notify(`Updated bed "${label}".`);
      return { ok: true, data: updated };
    },
    [canDo, beds, tenants, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  const changeBedStatus = useCallback(
    (id: string, nextStatus: BedStatus): MutationResult<Bed> => {
      if (!canDo("rooms-beds", "suspend_activate")) {
        recordAccessDenied("rooms-beds", "/rooms-beds");
        const msg = "Permission denied: your role cannot change bed status.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = beds.find((b) => b.id === id);
      if (!existing) return { ok: false, error: "Bed not found." };

      if (nextStatus === "occupied") {
        return {
          ok: false,
          error:
            "Beds cannot be manually marked Occupied. Assign an active tenant in the Tenants module instead.",
        };
      }

      const linkedTenant = tenants.find(
        (t) =>
          isOccupyingStatus(t.tenancy.status) &&
          (t.accommodation.bedId === id ||
            (existing.occupancy.tenantId !== null &&
              t.id === existing.occupancy.tenantId)),
      );

      if (existing.status === "occupied" || Boolean(linkedTenant)) {
        const who = linkedTenant
          ? `${linkedTenant.fullName} (${linkedTenant.id})`
          : existing.occupancy.tenantLabel || "an assigned tenant";
        const msg = `Cannot change bed "${existing.label}" to ${BED_STATUS_LABELS[nextStatus]} while ${who} is still assigned. Transfer or move out the tenant first to preserve tenancy history.`;
        notify(msg);
        return { ok: false, error: msg };
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const updated: Bed = {
        ...existing,
        status: nextStatus,
        occupancy: {
          isOccupied: false,
          tenantId: null,
          tenantLabel: null,
          sinceDate: null,
        },
        hasHistory: existing.hasHistory,
        updatedAt: todayIso,
      };

      setBeds((prev) => prev.map((b) => (b.id === id ? updated : b)));
      const parentProp = rawProperties.find((p) => p.id === existing.propertyId);
      recordActivity({
        action: "Bed Status Changed",
        description: `Updated bed "${existing.label}" status from ${BED_STATUS_LABELS[existing.status]} to ${BED_STATUS_LABELS[nextStatus]}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "status_change",
        entityType: "bed",
        entityId: id,
        entityLabel: existing.label,
        customerId: parentProp?.customerId ?? null,
        propertyId: existing.propertyId,
        previousValue: BED_STATUS_LABELS[existing.status],
        newValue: BED_STATUS_LABELS[nextStatus],
      });

      notify(`Bed "${existing.label}" marked as ${BED_STATUS_LABELS[nextStatus]}.`);
      return { ok: true, data: updated };
    },
    [canDo, beds, tenants, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  const deleteUnusedBed = useCallback(
    (id: string): MutationResult<Bed> => {
      if (!canDo("rooms-beds", "edit")) {
        recordAccessDenied("rooms-beds", "/rooms-beds");
        const msg = "Permission denied: your role cannot remove beds.";
        notify(msg);
        return { ok: false, error: msg };
      }

      const existing = beds.find((b) => b.id === id);
      if (!existing) return { ok: false, error: "Bed not found." };

      const linkedTenant = tenants.find((t) => t.accommodation.bedId === id);
      if (
        existing.status === "occupied" ||
        existing.hasHistory ||
        Boolean(existing.occupancy.tenantId) ||
        Boolean(linkedTenant)
      ) {
        return {
          ok: false,
          error:
            "Cannot remove a bed that is occupied, linked to a tenant, or has occupancy history. Transfer or move out any tenant first, or set its status to Inactive.",
        };
      }

      setBeds((prev) => prev.filter((b) => b.id !== id));
      const parentProp = rawProperties.find((p) => p.id === existing.propertyId);
      recordActivity({
        action: "Unused Bed Removed",
        description: `Removed unused bed "${existing.label}" from ${parentProp?.name ?? existing.propertyId}.`,
        module: "rooms-beds",
        category: "rooms_beds",
        actionType: "status_change",
        entityType: "bed",
        entityId: id,
        entityLabel: existing.label,
        customerId: parentProp?.customerId ?? null,
        propertyId: existing.propertyId,
        previousValue: BED_STATUS_LABELS[existing.status],
        newValue: "Removed",
      });
      notify(`Removed unused bed "${existing.label}".`);
      return { ok: true, data: existing };
    },
    [canDo, beds, tenants, rawProperties, recordAccessDenied, recordActivity, notify],
  );

  // --- Tenant & Bulk Import Mutations ---
  const addTenant = useCallback(
    (input: TenantFormInput): MutationResult<Tenant> => {
      const fullName = input.fullName.trim();
      if (!fullName) {
        return { ok: false, error: "Tenant full name is required." };
      }
      const phoneDigits = input.phone.replace(/\D/g, "");
      if (phoneDigits.length < 10) {
        return { ok: false, error: "Enter a valid phone number (at least 10 digits)." };
      }
      const email = input.email.trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: "Enter a valid email address." };
      }
      if (!input.joiningDate) {
        return { ok: false, error: "Joining date is required." };
      }

      const customer = customers.find((c) => c.id === input.customerId);
      const property = rawProperties.find(
        (p) => p.id === input.propertyId && p.customerId === input.customerId,
      );
      const floor = floors.find(
        (f) => f.id === input.floorId && f.propertyId === input.propertyId,
      );
      const room = rooms.find(
        (r) =>
          r.id === input.roomId &&
          r.propertyId === input.propertyId &&
          r.floorId === input.floorId,
      );

      if (!customer || !property || !floor || !room) {
        return {
          ok: false,
          error: "Select a valid Customer → Property → Floor → Room hierarchy.",
        };
      }

      const shouldOccupy = isOccupyingStatus(input.status);
      let selectedBed: Bed | undefined;

      if (input.bedId) {
        selectedBed = beds.find(
          (b) => b.id === input.bedId && b.roomId === room.id,
        );
        if (!selectedBed) {
          return { ok: false, error: "Selected bed does not belong to this room." };
        }
        if (shouldOccupy && selectedBed.status !== "available") {
          return {
            ok: false,
            error: `Bed "${selectedBed.label}" is currently ${BED_STATUS_LABELS[selectedBed.status]} and cannot be assigned.`,
          };
        }
      } else if (shouldOccupy) {
        return {
          ok: false,
          error: "Assign an available bed for an Active or Notice Period tenant.",
        };
      }

      const monthlyRent = Math.max(
        0,
        Number.parseFloat(input.monthlyRent.replace(/[₹,\s]/g, "")) || 0,
      );
      const securityDeposit = Math.max(
        0,
        Number.parseFloat(input.securityDeposit.replace(/[₹,\s]/g, "")) || 0,
      );

      const todayIso = new Date().toISOString().slice(0, 10);
      const nextId = generateNextId("TEN", tenants, 600);

      const history: TenancyHistoryRecord[] = selectedBed && shouldOccupy
        ? [
            {
              id: `TH-${nextId}-1`,
              propertyId: property.id,
              propertyName: property.name,
              roomNumber: room.roomNumber,
              bedLabel: selectedBed.label,
              moveInDate: input.joiningDate,
              moveOutDate: null,
              status: input.status,
              note: "Initial tenancy assignment.",
            },
          ]
        : [];

      const newTenant: Tenant = {
        id: nextId,
        fullName,
        gender: input.gender,
        idType: input.idType.trim() || "Government ID (demo)",
        idReference: input.idReference.trim(),
        contact: {
          phone: input.phone.trim(),
          altPhone: input.altPhone.trim(),
          email,
          emergencyContactName: input.emergencyContactName.trim(),
          emergencyContactPhone: input.emergencyContactPhone.trim(),
          address: input.address.trim(),
        },
        accommodation: {
          customerId: customer.id,
          propertyId: property.id,
          floorId: floor.id,
          roomId: room.id,
          bedId: shouldOccupy && selectedBed ? selectedBed.id : null,
        },
        tenancy: {
          joiningDate: input.joiningDate,
          expectedMoveOutDate: input.expectedMoveOutDate.trim() || null,
          actualMoveOutDate: null,
          monthlyRent,
          securityDeposit,
          status: input.status,
        },
        history,
        adminNotes: input.adminNotes.trim(),
        createdAt: todayIso,
        updatedAt: todayIso,
      };

      setTenants((prev) => [newTenant, ...prev]);

      if (shouldOccupy && selectedBed) {
        const bedIdToOccupy = selectedBed.id;
        setBeds((prev) =>
          prev.map((b) =>
            b.id === bedIdToOccupy
              ? {
                  ...b,
                  status: "occupied",
                  occupancy: {
                    isOccupied: true,
                    tenantId: nextId,
                    tenantLabel: fullName,
                    sinceDate: input.joiningDate,
                  },
                  hasHistory: true,
                  updatedAt: todayIso,
                }
              : b,
          ),
        );
      }

      setPropertyActivities((prev) => [
        {
          id: `PACT-${Date.now()}`,
          propertyId: property.id,
          title: `Tenant added (${nextId})`,
          detail: `${fullName} assigned to Room ${room.roomNumber}${selectedBed && shouldOccupy ? ` · Bed ${selectedBed.label}` : " (no bed assigned)"}. No rent dues generated.`,
          timestamp: todayIso,
          category: "rooms",
        },
        ...prev,
      ]);

      recordActivity({
        action: "Tenant Added",
        description: `Added tenant ${fullName} (${nextId}) in ${property.name} · Room ${room.roomNumber}${selectedBed && shouldOccupy ? ` · Bed ${selectedBed.label}` : ""}.`,
        module: "tenants",
        category: "tenant_management",
        actionType: "create",
        entityType: "tenant",
        entityId: nextId,
        entityLabel: fullName,
        customerId: property.customerId,
        propertyId: property.id,
        newValue: TENANCY_STATUS_LABELS[newTenant.tenancy.status],
      });

      notify(`Tenant ${fullName} (${nextId}) saved.`);
      return { ok: true, data: newTenant };
    },
    [customers, rawProperties, floors, rooms, beds, tenants, recordActivity, notify],
  );

  const updateTenant = useCallback(
    (id: string, input: TenantFormInput): MutationResult<Tenant> => {
      const existing = tenants.find((t) => t.id === id);
      if (!existing) return { ok: false, error: "Tenant record not found." };

      const fullName = input.fullName.trim();
      if (!fullName) {
        return { ok: false, error: "Tenant full name is required." };
      }
      const phoneDigits = input.phone.replace(/\D/g, "");
      if (phoneDigits.length < 10) {
        return { ok: false, error: "Enter a valid phone number (at least 10 digits)." };
      }
      const email = input.email.trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: "Enter a valid email address." };
      }

      const monthlyRent = Math.max(
        0,
        Number.parseFloat(input.monthlyRent.replace(/[₹,\s]/g, "")) || 0,
      );
      const securityDeposit = Math.max(
        0,
        Number.parseFloat(input.securityDeposit.replace(/[₹,\s]/g, "")) || 0,
      );

      const todayIso = new Date().toISOString().slice(0, 10);
      const updated: Tenant = {
        ...existing,
        fullName,
        gender: input.gender,
        idType: input.idType.trim() || existing.idType,
        idReference: input.idReference.trim(),
        contact: {
          phone: input.phone.trim(),
          altPhone: input.altPhone.trim(),
          email,
          emergencyContactName: input.emergencyContactName.trim(),
          emergencyContactPhone: input.emergencyContactPhone.trim(),
          address: input.address.trim(),
        },
        tenancy: {
          ...existing.tenancy,
          joiningDate: input.joiningDate || existing.tenancy.joiningDate,
          expectedMoveOutDate: input.expectedMoveOutDate.trim() || null,
          monthlyRent,
          securityDeposit,
        },
        adminNotes: input.adminNotes.trim(),
        updatedAt: todayIso,
      };

      setTenants((prev) => prev.map((t) => (t.id === id ? updated : t)));
      if (existing.accommodation.bedId) {
        setBeds((prev) =>
          prev.map((b) =>
            b.id === existing.accommodation.bedId && b.occupancy.tenantId === id
              ? {
                  ...b,
                  occupancy: { ...b.occupancy, tenantLabel: fullName },
                  updatedAt: todayIso,
                }
              : b,
          ),
        );
      }

      const diff = summarizeFieldDiff([
        { label: "Name", before: existing.fullName, after: updated.fullName },
        { label: "Phone", before: existing.contact.phone, after: updated.contact.phone },
        { label: "Email", before: existing.contact.email, after: updated.contact.email },
      ]);
      recordActivity({
        action: "Tenant Updated",
        description:
          diff.changedLabels.length > 0
            ? `Updated tenant ${fullName} (${diff.changedLabels.join(", ")}).`
            : `Saved tenant details for ${fullName}.`,
        module: "tenants",
        category: "tenant_management",
        actionType: "update",
        entityType: "tenant",
        entityId: id,
        entityLabel: fullName,
        customerId: existing.accommodation.customerId,
        propertyId: existing.accommodation.propertyId,
        previousValue: diff.previousValue,
        newValue: diff.newValue,
      });

      notify(`Updated tenant ${fullName} (${id}).`);
      return { ok: true, data: updated };
    },
    [tenants, recordActivity, notify],
  );

  const moveTenantBed = useCallback(
    (
      tenantId: string,
      targetPropertyId: string,
      targetFloorId: string,
      targetRoomId: string,
      targetBedId: string,
    ): MutationResult<Tenant> => {
      const existing = tenants.find((t) => t.id === tenantId);
      if (!existing) return { ok: false, error: "Tenant record not found." };
      if (
        existing.tenancy.status === "moved_out" ||
        existing.tenancy.status === "cancelled"
      ) {
        return {
          ok: false,
          error: "Moved-out or cancelled tenants cannot be transferred directly.",
        };
      }

      const property = rawProperties.find((p) => p.id === targetPropertyId);
      const floor = floors.find(
        (f) => f.id === targetFloorId && f.propertyId === targetPropertyId,
      );
      const room = rooms.find(
        (r) =>
          r.id === targetRoomId &&
          r.propertyId === targetPropertyId &&
          r.floorId === targetFloorId,
      );
      const nextBed = beds.find(
        (b) => b.id === targetBedId && b.roomId === targetRoomId,
      );

      if (!property || !floor || !room || !nextBed) {
        return { ok: false, error: "Select a valid target property, floor, room, and bed." };
      }
      if (nextBed.id === existing.accommodation.bedId) {
        return { ok: false, error: "Select a different bed to transfer this tenant." };
      }
      if (nextBed.status !== "available") {
        return {
          ok: false,
          error: `Bed "${nextBed.label}" is currently ${BED_STATUS_LABELS[nextBed.status]} and unavailable.`,
        };
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const oldBedId = existing.accommodation.bedId;

      const updatedHistory: TenancyHistoryRecord[] = [
        ...existing.history.map((entry, idx) =>
          idx === existing.history.length - 1 && entry.moveOutDate === null
            ? {
                ...entry,
                moveOutDate: todayIso,
                status: "moved_out" as const,
                note: `${entry.note ? `${entry.note} ` : ""}Transferred to Room ${room.roomNumber} (${nextBed.label}).`,
              }
            : entry,
        ),
        {
          id: `TH-${tenantId}-${existing.history.length + 1}`,
          propertyId: property.id,
          propertyName: property.name,
          roomNumber: room.roomNumber,
          bedLabel: nextBed.label,
          moveInDate: todayIso,
          moveOutDate: null,
          status:
            existing.tenancy.status === "upcoming"
              ? "active"
              : existing.tenancy.status,
          note: "Bed transfer assignment.",
        },
      ];

      const updatedTenant: Tenant = {
        ...existing,
        accommodation: {
          customerId: property.customerId,
          propertyId: property.id,
          floorId: floor.id,
          roomId: room.id,
          bedId: nextBed.id,
        },
        tenancy: {
          ...existing.tenancy,
          status:
            existing.tenancy.status === "upcoming"
              ? "active"
              : existing.tenancy.status,
        },
        history: updatedHistory,
        updatedAt: todayIso,
      };

      setTenants((prev) => prev.map((t) => (t.id === tenantId ? updatedTenant : t)));
      setBeds((prev) =>
        prev.map((b) => {
          if (oldBedId && b.id === oldBedId) {
            return {
              ...b,
              status: "available",
              occupancy: {
                isOccupied: false,
                tenantId: null,
                tenantLabel: null,
                sinceDate: null,
              },
              hasHistory: true,
              updatedAt: todayIso,
            };
          }
          if (b.id === nextBed.id) {
            return {
              ...b,
              status: "occupied",
              occupancy: {
                isOccupied: true,
                tenantId: tenantId,
                tenantLabel: existing.fullName,
                sinceDate: todayIso,
              },
              hasHistory: true,
              updatedAt: todayIso,
            };
          }
          return b;
        }),
      );

      notify(
        `Moved ${existing.fullName} to ${property.name} · Room ${room.roomNumber} (${nextBed.label}). History preserved.`,
      );
      return { ok: true, data: updatedTenant };
    },
    [tenants, rawProperties, floors, rooms, beds, notify],
  );

  const startNoticePeriod = useCallback(
    (tenantId: string, expectedMoveOutDate: string): MutationResult<Tenant> => {
      const existing = tenants.find((t) => t.id === tenantId);
      if (!existing) return { ok: false, error: "Tenant record not found." };
      if (!expectedMoveOutDate) {
        return { ok: false, error: "Expected move-out date is required." };
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const updatedHistory = existing.history.map((entry, idx) =>
        idx === existing.history.length - 1 && entry.moveOutDate === null
          ? { ...entry, status: "notice_period" as const }
          : entry,
      );

      const updated: Tenant = {
        ...existing,
        tenancy: {
          ...existing.tenancy,
          status: "notice_period",
          expectedMoveOutDate,
        },
        history: updatedHistory,
        updatedAt: todayIso,
      };

      setTenants((prev) => prev.map((t) => (t.id === tenantId ? updated : t)));
      notify(
        `${existing.fullName} placed on Notice Period (expected move-out ${expectedMoveOutDate}).`,
      );
      return { ok: true, data: updated };
    },
    [tenants, notify],
  );

  const markTenantMovedOut = useCallback(
    (tenantId: string, actualMoveOutDate: string): MutationResult<Tenant> => {
      const existing = tenants.find((t) => t.id === tenantId);
      if (!existing) return { ok: false, error: "Tenant record not found." };
      const moveOutDate =
        actualMoveOutDate.trim() || new Date().toISOString().slice(0, 10);
      const todayIso = new Date().toISOString().slice(0, 10);
      const oldBedId = existing.accommodation.bedId;

      const updatedHistory = existing.history.map((entry, idx) =>
        idx === existing.history.length - 1 && entry.moveOutDate === null
          ? {
              ...entry,
              moveOutDate,
              status: "moved_out" as const,
              note: `${entry.note ? `${entry.note} ` : ""}Marked moved out; bed released.`,
            }
          : entry,
      );

      const updated: Tenant = {
        ...existing,
        accommodation: {
          ...existing.accommodation,
          bedId: null,
        },
        tenancy: {
          ...existing.tenancy,
          status: "moved_out",
          actualMoveOutDate: moveOutDate,
        },
        history: updatedHistory,
        updatedAt: todayIso,
      };

      setTenants((prev) => prev.map((t) => (t.id === tenantId ? updated : t)));
      if (oldBedId) {
        setBeds((prev) =>
          prev.map((b) =>
            b.id === oldBedId
              ? {
                  ...b,
                  status: "available",
                  occupancy: {
                    isOccupied: false,
                    tenantId: null,
                    tenantLabel: null,
                    sinceDate: null,
                  },
                  hasHistory: true,
                  updatedAt: todayIso,
                }
              : b,
          ),
        );
      }

      recordActivity({
        action: "Tenant Moved Out",
        description: `Marked ${existing.fullName} (${tenantId}) as Moved Out. Bed released and history preserved.`,
        module: "tenants",
        category: "tenant_management",
        actionType: "status_change",
        entityType: "tenant",
        entityId: tenantId,
        entityLabel: existing.fullName,
        customerId: existing.accommodation.customerId,
        propertyId: existing.accommodation.propertyId,
        previousValue: TENANCY_STATUS_LABELS[existing.tenancy.status],
        newValue: TENANCY_STATUS_LABELS.moved_out,
      });

      notify(
        `${existing.fullName} marked as ${TENANCY_STATUS_LABELS.moved_out}. Bed released and tenancy history preserved.`,
      );
      return { ok: true, data: updated };
    },
    [tenants, recordActivity, notify],
  );

  const executeBulkImport = useCallback(
    (params: {
      fileName: string;
      customerId: string;
      propertyId: string;
      rowsToImport: readonly TenantImportRow[];
      skippedCount: number;
      failedCount: number;
      duplicateWarnings: number;
    }): MutationResult<TenantImportJob> => {
      const property = rawProperties.find(
        (p) => p.id === params.propertyId && p.customerId === params.customerId,
      );
      if (!property) {
        return { ok: false, error: "Selected customer or property is no longer valid." };
      }

      if (params.rowsToImport.length === 0) {
        return { ok: false, error: "There are no valid rows ready to import." };
      }

      // Atomic re-check against live beds and within the batch
      const liveBedMap = new Map(beds.map((b) => [b.id, b]));
      const roomMap = new Map(rooms.map((r) => [r.id, r]));
      const claimedBedIds = new Set<string>();

      for (const row of params.rowsToImport) {
        if (row.resolvedBedId) {
          const liveBed = liveBedMap.get(row.resolvedBedId);
          if (!liveBed || liveBed.status !== "available") {
            return {
              ok: false,
              error: `Row #${row.rowIndex} conflicts with a bed that is no longer available. Re-validate and try again.`,
            };
          }
          if (claimedBedIds.has(liveBed.id)) {
            return {
              ok: false,
              error: `Duplicate bed assignment detected in batch for row #${row.rowIndex}.`,
            };
          }
          claimedBedIds.add(liveBed.id);
        }
      }

      let nextTenantNum = tenants.reduce((max, item) => {
        const parsed = Number.parseInt(item.id.replace(/\D/g, ""), 10);
        return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
      }, 600);

      const todayIso = new Date().toISOString().slice(0, 10);
      const newTenants: Tenant[] = [];
      const bedAssignments = new Map<
        string,
        { tenantId: string; tenantLabel: string; sinceDate: string }
      >();

      const fallbackRoom = rooms.find((r) => r.propertyId === property.id);

      for (const row of params.rowsToImport) {
        nextTenantNum += 1;
        const tenantId = `TEN-${nextTenantNum}`;
        const monthlyRent = Math.max(
          0,
          Number(row.mapped.monthlyRent.replace(/[₹,\s]/g, "")) || 0,
        );
        const securityDeposit = Math.max(
          0,
          Number(row.mapped.securityDeposit.replace(/[₹,\s]/g, "")) || 0,
        );
        const roomId = row.resolvedRoomId ?? fallbackRoom?.id ?? "";
        const roomObj = roomMap.get(roomId);
        const floorId = row.resolvedFloorId ?? roomObj?.floorId ?? "";
        const bedId = row.resolvedBedId;
        const bedObj = bedId ? liveBedMap.get(bedId) : undefined;
        const status = bedId ? ("active" as const) : ("upcoming" as const);

        const history: TenancyHistoryRecord[] =
          bedId && bedObj && roomObj
            ? [
                {
                  id: `TH-${tenantId}-1`,
                  propertyId: property.id,
                  propertyName: property.name,
                  roomNumber: roomObj.roomNumber,
                  bedLabel: bedObj.label,
                  moveInDate: row.mapped.joiningDate || todayIso,
                  moveOutDate: null,
                  status: "active",
                  note: `Imported via bulk upload (${params.fileName}).`,
                },
              ]
            : [];

        newTenants.push({
          id: tenantId,
          fullName: row.mapped.fullName,
          gender: property.propertyType === "girls_pg" ? "female" : "prefer_not_to_say",
          idType: "Imported record (demo)",
          idReference: "",
          contact: {
            phone: row.mapped.phone,
            altPhone: "",
            email: row.mapped.email,
            emergencyContactName: "",
            emergencyContactPhone: row.mapped.emergencyContact,
            address: row.mapped.address,
          },
          accommodation: {
            customerId: property.customerId,
            propertyId: property.id,
            floorId,
            roomId,
            bedId,
          },
          tenancy: {
            joiningDate: row.mapped.joiningDate || todayIso,
            expectedMoveOutDate: null,
            actualMoveOutDate: null,
            monthlyRent,
            securityDeposit,
            status,
          },
          history,
          adminNotes: row.mapped.notes || `Imported from ${params.fileName}.`,
          createdAt: todayIso,
          updatedAt: todayIso,
        });

        if (bedId) {
          bedAssignments.set(bedId, {
            tenantId,
            tenantLabel: row.mapped.fullName,
            sinceDate: row.mapped.joiningDate || todayIso,
          });
        }
      }

      const job: TenantImportJob = {
        id: `IMP-${Date.now().toString().slice(-6)}`,
        fileName: params.fileName,
        customerId: params.customerId,
        propertyId: params.propertyId,
        importedAt: new Date().toISOString(),
        totalProcessed:
          newTenants.length + params.skippedCount + params.failedCount,
        importedCount: newTenants.length,
        skippedCount: params.skippedCount,
        failedCount: params.failedCount,
        duplicateWarnings: params.duplicateWarnings,
        importedTenantIds: newTenants.map((t) => t.id),
      };

      setTenants((prev) => [...newTenants, ...prev]);
      if (bedAssignments.size > 0) {
        setBeds((prev) =>
          prev.map((b) => {
            const assign = bedAssignments.get(b.id);
            if (!assign) return b;
            return {
              ...b,
              status: "occupied",
              occupancy: {
                isOccupied: true,
                tenantId: assign.tenantId,
                tenantLabel: assign.tenantLabel,
                sinceDate: assign.sinceDate,
              },
              hasHistory: true,
              updatedAt: todayIso,
            };
          }),
        );
      }
      setImportJobs((prev) => [job, ...prev]);

      recordActivity({
        action: "Bulk Tenant Import Completed",
        description: `Imported ${newTenants.length} tenant(s) into ${property.name} from "${params.fileName}".`,
        module: "tenants",
        category: "tenant_management",
        actionType: "import",
        entityType: "import_job",
        entityId: job.id,
        entityLabel: params.fileName,
        customerId: property.customerId,
        propertyId: property.id,
        newValue: `${newTenants.length} imported`,
        metadata: {
          fileName: params.fileName,
          importedCount: newTenants.length,
          failedCount: job.failedCount,
        },
      });

      notify(
        `Bulk import completed: ${newTenants.length} tenant(s) imported into ${property.name}.`,
      );
      return { ok: true, data: job };
    },
    [rawProperties, rooms, beds, tenants, recordActivity, notify],
  );

  // Explicit manual subscription lifecycle mutation (decoupled from payment verification)
  const updateSubscriptionStatus = useCallback(
    (
      subscriptionId: string,
      nextStatus: SubscriptionLifecycleStatus,
    ): MutationResult<SubscriptionRecord> => {
      const target = subscriptions.find((s) => s.id === subscriptionId);
      if (!target) {
        return { ok: false, error: "Subscription record not found." };
      }
      if (target.status === nextStatus) {
        return { ok: true, data: target };
      }
      const today = getTodayIsoDate();
      let nextRenewalDate = target.renewalDate;
      if (nextStatus === "active" && !nextRenewalDate) {
        const base = new Date(`${today}T00:00:00`);
        if (target.billingCycle === "monthly") base.setMonth(base.getMonth() + 1);
        else if (target.billingCycle === "quarterly") base.setMonth(base.getMonth() + 3);
        else base.setFullYear(base.getFullYear() + 1);
        const y = base.getFullYear();
        const m = String(base.getMonth() + 1).padStart(2, "0");
        const d = String(base.getDate()).padStart(2, "0");
        nextRenewalDate = `${y}-${m}-${d}`;
      }

      const updated: SubscriptionRecord = {
        ...target,
        status: nextStatus,
        renewalDate: nextRenewalDate,
        updatedAt: today,
      };
      setSubscriptions((prev) =>
        prev.map((s) => (s.id === subscriptionId ? updated : s)),
      );

      // Keep customer's summary subscription fields aligned
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== target.customerId) return c;
          const mappedStatus =
            nextStatus === "cancelled" ? "not_assigned" : nextStatus;
          return {
            ...c,
            subscriptionStatus: mappedStatus,
            subscriptionPlan: target.planName,
            subscriptionRenewalDate: nextRenewalDate,
          };
        }),
      );

      setCustomerActivities((prev) => [
        {
          id: `ACT-C-${Date.now()}`,
          customerId: target.customerId,
          title: `Subscription marked ${SUBSCRIPTION_LIFECYCLE_LABELS[nextStatus]}`,
          detail: `${target.id} (${target.planName}) updated manually by ${activeAdmin.name}.`,
          timestamp: today,
          category: "subscription",
        },
        ...prev,
      ]);
      recordActivity({
        action: `Subscription ${SUBSCRIPTION_LIFECYCLE_LABELS[nextStatus]}`,
        description: `Updated subscription ${target.id} (${target.planName}) from ${SUBSCRIPTION_LIFECYCLE_LABELS[target.status]} to ${SUBSCRIPTION_LIFECYCLE_LABELS[nextStatus]}.`,
        module: "subscriptions",
        category: "subscriptions",
        actionType: "financial",
        severity: "financial",
        entityType: "subscription",
        entityId: target.id,
        entityLabel: `${target.id} (${target.planName})`,
        customerId: target.customerId,
        subscriptionId: target.id,
        previousValue: SUBSCRIPTION_LIFECYCLE_LABELS[target.status],
        newValue: SUBSCRIPTION_LIFECYCLE_LABELS[nextStatus],
        metadata: { planName: target.planName, amountInr: target.amountInr },
      });

      notify(
        `Subscription ${target.id} updated to ${SUBSCRIPTION_LIFECYCLE_LABELS[nextStatus]}.`,
      );
      return { ok: true, data: updated };
    },
    [activeAdmin.name, subscriptions, recordActivity, notify],
  );

  // Stage 10: Record a new manual payment (never auto-verifies, never activates subscription)
  const recordPayment = useCallback(
    (input: RecordPaymentInput): MutationResult<PaymentRecord> => {
      const customer = customers.find((c) => c.id === input.customerId);
      if (!customer) {
        return { ok: false, error: "Please select a valid existing customer." };
      }
      if (!Number.isFinite(input.amountInr) || input.amountInr <= 0) {
        return { ok: false, error: "Payment amount must be greater than zero." };
      }
      if (!input.paymentDate) {
        return { ok: false, error: "Payment date is required." };
      }
      if (input.subscriptionId) {
        const sub = subscriptions.find(
          (s) => s.id === input.subscriptionId && s.customerId === input.customerId,
        );
        if (!sub) {
          return {
            ok: false,
            error: "Selected subscription does not belong to this customer.",
          };
        }
      }

      const today = getTodayIsoDate();
      const nextId = generateNextId("PAY", paymentRecords, 501);
      const numericSuffix = nextId.replace(/\D/g, "");
      const yearPart = input.paymentDate.slice(0, 4) || today.slice(0, 4);
      const invoiceRef = `INV-${yearPart}-${numericSuffix.padStart(4, "0")}`;

      const record: PaymentRecord = {
        id: nextId,
        invoiceRef,
        customerId: input.customerId,
        subscriptionId: input.subscriptionId || null,
        amountInr: Math.round(input.amountInr * 100) / 100,
        method: input.method,
        transactionRef: input.transactionRef.trim(),
        paymentDate: input.paymentDate,
        dueDate: input.dueDate || null,
        // All manually recorded payments (including UPI) default to Pending Verification
        status: "pending_verification",
        internalNotes: input.internalNotes.trim(),
        proofAttachment: input.proofFileName?.trim()
          ? {
              fileName: input.proofFileName.trim(),
              fileSizeLabel: "Placeholder",
              uploadedAt: today,
              note: input.proofNote?.trim() || undefined,
            }
          : null,
        verifiedAt: null,
        verifiedBy: null,
        rejectionReason: null,
        verificationHistory: [
          {
            id: `VH-${nextId}-1`,
            action: "recorded",
            statusAfter: "pending_verification",
            actor: activeAdmin.name,
            timestamp: today,
            notes:
              input.method === "upi"
                ? "Manual UPI payment recorded. Defaulted to Pending Verification."
                : "Manual payment recorded awaiting admin verification.",
          },
        ],
        createdAt: today,
        updatedAt: today,
      };

      setPaymentRecords((prev) => [record, ...prev]);
      setCustomerActivities((prev) => [
        {
          id: `ACT-C-${Date.now()}`,
          customerId: input.customerId,
          title: `Payment ${record.id} recorded`,
          detail: `₹${record.amountInr.toLocaleString("en-IN")} via ${record.method.toUpperCase()} — Pending Verification.`,
          timestamp: today,
          category: "subscription",
        },
        ...prev,
      ]);
      recordActivity({
        action: "Payment Recorded",
        description: `Recorded manual ${record.method.toUpperCase()} payment ${record.id} (₹${record.amountInr.toLocaleString("en-IN")}) as Pending Verification. Excluded from revenue until verified.`,
        module: "payments",
        category: "payments_revenue",
        actionType: "financial",
        severity: "financial",
        entityType: "payment",
        entityId: record.id,
        entityLabel: `${record.id} (₹${record.amountInr.toLocaleString("en-IN")})`,
        customerId: record.customerId,
        subscriptionId: record.subscriptionId,
        paymentId: record.id,
        newValue: "Pending Verification",
        metadata: {
          invoiceRef: record.invoiceRef,
          method: record.method.toUpperCase(),
          amountInr: record.amountInr,
          revenueCounted: false,
        },
      });

      notify(
        `Payment ${record.id} recorded as Pending Verification. Verify manually before counting as revenue.`,
      );
      return { ok: true, data: record };
    },
    [activeAdmin.name, customers, subscriptions, paymentRecords, recordActivity, notify],
  );

  // Stage 10: Manual payment verification — strictly NEVER activates/renews subscription
  const verifyPayment = useCallback(
    (paymentId: string, notes = ""): MutationResult<PaymentRecord> => {
      if (!canDo("payments", "verify")) {
        recordAccessDenied("payments", `/payments/${paymentId}`);
        return {
          ok: false,
          error:
            "Your current demo role does not have permission to verify payments.",
        };
      }
      const target = paymentRecords.find((p) => p.id === paymentId);
      if (!target) return { ok: false, error: "Payment record not found." };
      if (target.status !== "pending_verification") {
        return {
          ok: false,
          error: "Only payments pending verification can be verified.",
        };
      }
      const today = getTodayIsoDate();
      const actor = activeAdmin.name;
      const updated: PaymentRecord = {
        ...target,
        status: "verified",
        verifiedAt: today,
        verifiedBy: actor,
        rejectionReason: null,
        verificationHistory: [
          ...target.verificationHistory,
          {
            id: `VH-${target.id}-${target.verificationHistory.length + 1}`,
            action: "verified",
            statusAfter: "verified",
            actor,
            timestamp: today,
            notes:
              notes.trim() ||
              `Manually verified by ${actor}. Subscription status unchanged.`,
          },
        ],
        updatedAt: today,
      };

      setPaymentRecords((prev) =>
        prev.map((p) => (p.id === paymentId ? updated : p)),
      );
      setCustomerActivities((prev) => [
        {
          id: `ACT-C-${Date.now()}`,
          customerId: target.customerId,
          title: `Payment ${target.id} verified`,
          detail: `₹${target.amountInr.toLocaleString("en-IN")} verified manually. Subscription status unchanged.`,
          timestamp: today,
          category: "subscription",
        },
        ...prev,
      ]);
      recordActivity({
        action: "Payment Verified",
        description: `Manually verified payment ${target.id} (₹${target.amountInr.toLocaleString("en-IN")}). Subscription lifecycle status was not modified automatically.`,
        module: "payments",
        category: "payments_revenue",
        actionType: "verification",
        severity: "financial",
        entityType: "payment",
        entityId: target.id,
        entityLabel: `${target.id} (₹${target.amountInr.toLocaleString("en-IN")})`,
        customerId: target.customerId,
        subscriptionId: target.subscriptionId,
        paymentId: target.id,
        previousValue: "Pending Verification",
        newValue: "Verified",
        metadata: { invoiceRef: target.invoiceRef, amountInr: target.amountInr },
      });

      notify(
        `Payment ${target.id} verified. Subscription status was NOT changed automatically.`,
      );
      return { ok: true, data: updated };
    },
    [activeAdmin.name, canDo, paymentRecords, recordAccessDenied, recordActivity, notify],
  );

  // Stage 10: Reject payment — requires rejection reason, excluded from revenue
  const rejectPayment = useCallback(
    (
      paymentId: string,
      reason: string,
      notes = "",
    ): MutationResult<PaymentRecord> => {
      if (!canDo("payments", "verify")) {
        recordAccessDenied("payments", `/payments/${paymentId}`);
        return {
          ok: false,
          error:
            "Your current demo role does not have permission to reject payments.",
        };
      }
      const target = paymentRecords.find((p) => p.id === paymentId);
      if (!target) return { ok: false, error: "Payment record not found." };
      if (target.status !== "pending_verification") {
        return {
          ok: false,
          error: "Only payments pending verification can be rejected.",
        };
      }
      const trimmedReason = reason.trim();
      if (!trimmedReason) {
        return { ok: false, error: "A rejection reason is required." };
      }

      const today = getTodayIsoDate();
      const updated: PaymentRecord = {
        ...target,
        status: "rejected",
        rejectionReason: trimmedReason,
        verificationHistory: [
          ...target.verificationHistory,
          {
            id: `VH-${target.id}-${target.verificationHistory.length + 1}`,
            action: "rejected",
            statusAfter: "rejected",
            actor: activeAdmin.name,
            timestamp: today,
            notes: notes.trim()
              ? `${trimmedReason} — ${notes.trim()}`
              : trimmedReason,
          },
        ],
        updatedAt: today,
      };

      setPaymentRecords((prev) =>
        prev.map((p) => (p.id === paymentId ? updated : p)),
      );
      recordActivity({
        action: "Payment Rejected",
        description: `Rejected payment ${target.id} (₹${target.amountInr.toLocaleString("en-IN")}). Excluded from revenue. Reason: ${trimmedReason}`,
        module: "payments",
        category: "payments_revenue",
        actionType: "verification",
        severity: "financial",
        entityType: "payment",
        entityId: target.id,
        entityLabel: `${target.id} (₹${target.amountInr.toLocaleString("en-IN")})`,
        customerId: target.customerId,
        subscriptionId: target.subscriptionId,
        paymentId: target.id,
        previousValue: "Pending Verification",
        newValue: "Rejected",
        metadata: { invoiceRef: target.invoiceRef, amountInr: target.amountInr },
      });

      notify(`Payment ${target.id} rejected and excluded from revenue.`);
      return { ok: true, data: updated };
    },
    [activeAdmin.name, canDo, paymentRecords, recordAccessDenied, recordActivity, notify],
  );

  // Stage 10: Mark pending payment as failed
  const markPaymentFailed = useCallback(
    (paymentId: string, reason: string): MutationResult<PaymentRecord> => {
      if (!canDo("payments", "verify")) {
        recordAccessDenied("payments", `/payments/${paymentId}`);
        return {
          ok: false,
          error:
            "Your current demo role does not have permission to update payment verification status.",
        };
      }
      const target = paymentRecords.find((p) => p.id === paymentId);
      if (!target) return { ok: false, error: "Payment record not found." };
      if (target.status !== "pending_verification") {
        return {
          ok: false,
          error: "Only pending payments can be marked as failed.",
        };
      }
      const trimmedReason = reason.trim() || "Marked as failed by administrator.";
      const today = getTodayIsoDate();
      const updated: PaymentRecord = {
        ...target,
        status: "failed",
        rejectionReason: trimmedReason,
        verificationHistory: [
          ...target.verificationHistory,
          {
            id: `VH-${target.id}-${target.verificationHistory.length + 1}`,
            action: "failed",
            statusAfter: "failed",
            actor: activeAdmin.name,
            timestamp: today,
            notes: trimmedReason,
          },
        ],
        updatedAt: today,
      };

      setPaymentRecords((prev) =>
        prev.map((p) => (p.id === paymentId ? updated : p)),
      );
      recordActivity({
        action: "Payment Verification Failed",
        description: `Marked payment ${target.id} (₹${target.amountInr.toLocaleString("en-IN")}) as failed. Reason: ${trimmedReason}`,
        module: "payments",
        category: "payments_revenue",
        actionType: "status_change",
        severity: "financial",
        entityType: "payment",
        entityId: target.id,
        entityLabel: `${target.id} (₹${target.amountInr.toLocaleString("en-IN")})`,
        customerId: target.customerId,
        subscriptionId: target.subscriptionId,
        paymentId: target.id,
        previousValue: "Pending Verification",
        newValue: "Failed",
        metadata: { invoiceRef: target.invoiceRef, amountInr: target.amountInr },
      });

      notify(`Payment ${target.id} marked as failed.`);
      return { ok: true, data: updated };
    },
    [activeAdmin.name, canDo, paymentRecords, recordAccessDenied, recordActivity, notify],
  );

  // Stage 10: Record administrative refund (no money transferred by app)
  const recordRefund = useCallback(
    (input: RecordRefundInput): MutationResult<RefundRecord> => {
      if (!canDo("payments", "refund")) {
        recordAccessDenied("payments", `/payments/${input.paymentId}`);
        return {
          ok: false,
          error:
            "Your current demo role does not have permission to record refunds.",
        };
      }
      const target = paymentRecords.find((p) => p.id === input.paymentId);
      if (!target) return { ok: false, error: "Original payment record not found." };
      if (
        target.status !== "verified" &&
        target.status !== "partially_refunded"
      ) {
        return {
          ok: false,
          error: "Refunds can only be recorded for verified or partially refunded payments.",
        };
      }
      const remaining = getRefundableBalance(target, refundRecords);
      if (!Number.isFinite(input.amountInr) || input.amountInr <= 0) {
        return { ok: false, error: "Refund amount must be greater than zero." };
      }
      if (input.amountInr > remaining) {
        return {
          ok: false,
          error: `Refund amount cannot exceed remaining refundable balance (₹${remaining.toLocaleString("en-IN")}).`,
        };
      }
      if (!input.reason.trim()) {
        return { ok: false, error: "Refund reason is required." };
      }
      if (!input.refundDate) {
        return { ok: false, error: "Refund date is required." };
      }

      const today = getTodayIsoDate();
      const refundId = generateNextId("REF", refundRecords, 701);
      const roundedAmount = Math.round(input.amountInr * 100) / 100;
      const priorRefunded = getRefundedAmountForPayment(target.id, refundRecords);
      const isFullAfter = priorRefunded + roundedAmount >= target.amountInr;

      const refund: RefundRecord = {
        id: refundId,
        paymentId: target.id,
        customerId: target.customerId,
        subscriptionId: target.subscriptionId,
        type: isFullAfter ? "full" : "partial",
        amountInr: roundedAmount,
        reason: input.reason.trim(),
        refundDate: input.refundDate,
        transactionRef: input.transactionRef.trim(),
        internalNotes: input.internalNotes.trim(),
        recordedBy: activeAdmin.name,
        createdAt: today,
      };

      const nextStatus = isFullAfter ? "refunded" : "partially_refunded";
      const updatedPayment: PaymentRecord = {
        ...target,
        status: nextStatus,
        verificationHistory: [
          ...target.verificationHistory,
          {
            id: `VH-${target.id}-${target.verificationHistory.length + 1}`,
            action: "refund_recorded",
            statusAfter: nextStatus,
            actor: activeAdmin.name,
            timestamp: today,
            notes: `Recorded ${refund.type} refund ${refund.id} (₹${roundedAmount.toLocaleString("en-IN")}) handled outside app.`,
          },
        ],
        updatedAt: today,
      };

      setRefundRecords((prev) => [refund, ...prev]);
      setPaymentRecords((prev) =>
        prev.map((p) => (p.id === target.id ? updatedPayment : p)),
      );
      recordActivity({
        action: `${refund.type === "full" ? "Full" : "Partial"} Refund Recorded`,
        description: `Recorded ${refund.type} manual refund ${refund.id} (₹${roundedAmount.toLocaleString("en-IN")}) against ${target.id}. External transfer only.`,
        module: "payments",
        category: "payments_revenue",
        actionType: "financial",
        severity: "financial",
        entityType: "refund",
        entityId: refund.id,
        entityLabel: `${refund.id} (₹${roundedAmount.toLocaleString("en-IN")})`,
        customerId: target.customerId,
        subscriptionId: target.subscriptionId,
        paymentId: target.id,
        previousValue: target.status === "verified" ? "Verified" : "Partially Refunded",
        newValue: isFullAfter ? "Refunded" : "Partially Refunded",
        metadata: { refundType: refund.type, amountInr: roundedAmount, processedExternally: true },
      });

      notify(
        `${refund.type === "full" ? "Full" : "Partial"} refund ${refund.id} recorded against ${target.id} (external transfer only).`,
      );
      return { ok: true, data: refund };
    },
    [activeAdmin.name, canDo, paymentRecords, refundRecords, recordAccessDenied, recordActivity, notify],
  );

  // Stage 11: Support Tickets mutations (history is strictly preserved/appended)
  const createSupportTicket = useCallback(
    (input: CreateTicketInput): MutationResult<SupportTicket> => {
      const customer = customers.find((c) => c.id === input.customerId);
      if (!customer) {
        return { ok: false, error: "Please select an existing customer." };
      }
      if (!input.subject.trim()) {
        return { ok: false, error: "Ticket subject is required." };
      }
      if (!input.description.trim()) {
        return { ok: false, error: "Ticket description is required." };
      }
      if (input.propertyId) {
        const property = rawProperties.find(
          (p) => p.id === input.propertyId && p.customerId === input.customerId,
        );
        if (!property) {
          return {
            ok: false,
            error: "Selected property does not belong to this customer.",
          };
        }
      }

      const nowTs = getNowTimestamp();
      const ticketId = generateNextId("TKT", supportTickets, 301);
      const actor = activeAdmin.name;
      const assignedAdmin = input.assignedAdminId
        ? supportAdmins.find((a) => a.id === input.assignedAdminId)
        : undefined;

      const messages: SupportTicket["messages"] = input.initialInternalNote?.trim()
        ? [
            {
              id: `MSG-${ticketId}-1`,
              ticketId,
              type: "internal_note",
              senderType: "admin",
              senderName: actor,
              content: input.initialInternalNote.trim(),
              createdAt: nowTs,
              attachment: null,
            },
          ]
        : [];

      const assignmentHistory: SupportTicket["assignmentHistory"] = assignedAdmin
        ? [
            {
              id: `ASN-${ticketId}-1`,
              fromAdminId: null,
              toAdminId: assignedAdmin.id,
              assignedBy: actor,
              timestamp: nowTs,
              note: "Assigned during ticket creation.",
            },
          ]
        : [];

      const activityHistory: SupportTicket["activityHistory"] = [
        {
          id: `ACT-${ticketId}-1`,
          event: "created",
          description: `Ticket created for ${customer.businessName} (${TICKET_CATEGORY_LABELS[input.category]}, ${TICKET_PRIORITY_LABELS[input.priority]}).`,
          actor,
          timestamp: nowTs,
        },
        ...(assignedAdmin
          ? [
              {
                id: `ACT-${ticketId}-2`,
                event: "assigned" as const,
                description: `Assigned to ${assignedAdmin.name}.`,
                actor,
                timestamp: nowTs,
              },
            ]
          : []),
        ...(input.initialInternalNote?.trim()
          ? [
              {
                id: `ACT-${ticketId}-3`,
                event: "internal_note" as const,
                description: "Initial internal note added.",
                actor,
                timestamp: nowTs,
              },
            ]
          : []),
      ];

      const ticket: SupportTicket = {
        id: ticketId,
        subject: input.subject.trim(),
        description: input.description.trim(),
        customerId: input.customerId,
        propertyId: input.propertyId || null,
        category: input.category,
        priority: input.priority,
        status: "open",
        assignedAdminId: assignedAdmin?.id ?? null,
        messages,
        assignmentHistory,
        activityHistory,
        createdAt: nowTs,
        updatedAt: nowTs,
        resolvedAt: null,
        closedAt: null,
      };

      setSupportTickets((prev) => [ticket, ...prev]);
      setCustomerActivities((prev) => [
        {
          id: `ACT-C-${Date.now()}`,
          customerId: customer.id,
          title: `Support ticket ${ticketId} created`,
          detail: `${ticket.subject} (${TICKET_PRIORITY_LABELS[ticket.priority]})`,
          timestamp: nowTs.slice(0, 10),
          category: "support",
        },
        ...prev,
      ]);
      recordActivity({
        action: "Support Ticket Created",
        description: `Created support ticket ${ticketId}: ${ticket.subject} (${TICKET_PRIORITY_LABELS[ticket.priority]}).`,
        module: "support",
        category: "support_tickets",
        actionType: "create",
        entityType: "support_ticket",
        entityId: ticketId,
        entityLabel: ticketId,
        customerId: customer.id,
        propertyId: ticket.propertyId,
        ticketId,
        newValue: "Open",
      });

      notify(`Support ticket ${ticketId} created.`);
      return { ok: true, data: ticket };
    },
    [customers, rawProperties, supportTickets, supportAdmins, activeAdmin.name, recordActivity, notify],
  );

  const addTicketMessage = useCallback(
    (input: AddTicketMessageInput): MutationResult<SupportTicket> => {
      const target = supportTickets.find((t) => t.id === input.ticketId);
      if (!target) return { ok: false, error: "Ticket not found." };
      const content = input.content.trim();
      if (!content) {
        return { ok: false, error: "Message content cannot be empty." };
      }

      const nowTs = getNowTimestamp();
      const actor = activeAdmin.name;
      const msgId = `MSG-${target.id}-${target.messages.length + 1}`;
      const newMessage = {
        id: msgId,
        ticketId: target.id,
        type: input.type,
        senderType: "admin" as const,
        senderName: actor,
        content,
        createdAt: nowTs,
        attachment: input.attachmentFileName?.trim()
          ? {
              fileName: input.attachmentFileName.trim(),
              fileSizeLabel: "Placeholder",
              uploadedAt: nowTs,
            }
          : null,
      };

      const isInternal = input.type === "internal_note";
      const updated: SupportTicket = {
        ...target,
        messages: [...target.messages, newMessage],
        activityHistory: [
          ...target.activityHistory,
          {
            id: `ACT-${target.id}-${target.activityHistory.length + 1}`,
            event: isInternal ? "internal_note" : "admin_reply",
            description: isInternal
              ? "Internal note added (hidden from customer)."
              : "Customer-facing admin reply added (demo only).",
            actor,
            timestamp: nowTs,
          },
        ],
        updatedAt: nowTs,
      };

      setSupportTickets((prev) =>
        prev.map((t) => (t.id === target.id ? updated : t)),
      );
      notify(
        isInternal
          ? `Internal note saved on ${target.id}.`
          : `Reply added to ${target.id} (simulated demo — no external message sent).`,
      );
      return { ok: true, data: updated };
    },
    [activeAdmin.name, supportTickets, notify],
  );

  const assignTicket = useCallback(
    (
      ticketId: string,
      nextAdminId: string | null,
      note = "",
    ): MutationResult<SupportTicket> => {
      if (!canDo("support", "assign")) {
        return {
          ok: false,
          error:
            "Your current role does not have permission to assign or reassign support tickets.",
        };
      }
      const target = supportTickets.find((t) => t.id === ticketId);
      if (!target) return { ok: false, error: "Ticket not found." };
      if (target.assignedAdminId === nextAdminId) {
        return { ok: true, data: target };
      }

      const fromAdmin = target.assignedAdminId
        ? supportAdmins.find((a) => a.id === target.assignedAdminId)
        : undefined;
      const toAdmin = nextAdminId
        ? supportAdmins.find((a) => a.id === nextAdminId)
        : undefined;
      if (nextAdminId && !toAdmin) {
        return { ok: false, error: "Selected admin user not found." };
      }

      const nowTs = getNowTimestamp();
      const actor = activeAdmin.name;
      const isReassign = Boolean(target.assignedAdminId && nextAdminId);
      const description = !toAdmin
        ? `Unassigned from ${fromAdmin?.name ?? "previous admin"}.`
        : isReassign
          ? `Reassigned from ${fromAdmin?.name ?? "Unassigned"} to ${toAdmin.name}.`
          : `Assigned to ${toAdmin.name}.`;

      const updated: SupportTicket = {
        ...target,
        assignedAdminId: nextAdminId,
        assignmentHistory: [
          ...target.assignmentHistory,
          {
            id: `ASN-${target.id}-${target.assignmentHistory.length + 1}`,
            fromAdminId: target.assignedAdminId,
            toAdminId: nextAdminId,
            assignedBy: actor,
            timestamp: nowTs,
            note: note.trim() || description,
          },
        ],
        activityHistory: [
          ...target.activityHistory,
          {
            id: `ACT-${target.id}-${target.activityHistory.length + 1}`,
            event: isReassign ? "reassigned" : "assigned",
            description: note.trim() ? `${description} (${note.trim()})` : description,
            actor,
            timestamp: nowTs,
          },
        ],
        updatedAt: nowTs,
      };

      setSupportTickets((prev) =>
        prev.map((t) => (t.id === target.id ? updated : t)),
      );
      recordActivity({
        action: "Support Ticket Assigned",
        description: `${target.id}: ${description}`,
        module: "support",
        category: "support_tickets",
        actionType: "assignment",
        entityType: "support_ticket",
        entityId: target.id,
        entityLabel: target.id,
        customerId: target.customerId,
        propertyId: target.propertyId,
        ticketId: target.id,
        previousValue: fromAdmin?.name ?? "Unassigned",
        newValue: toAdmin?.name ?? "Unassigned",
      });

      notify(`${target.id}: ${description}`);
      return { ok: true, data: updated };
    },
    [supportTickets, supportAdmins, canDo, activeAdmin.name, recordActivity, notify],
  );

  const changeTicketStatus = useCallback(
    (
      ticketId: string,
      nextStatus: TicketStatus,
      note = "",
    ): MutationResult<SupportTicket> => {
      const target = supportTickets.find((t) => t.id === ticketId);
      if (!target) return { ok: false, error: "Ticket not found." };
      if (target.status === nextStatus) return { ok: true, data: target };

      const allowed = ALLOWED_TICKET_TRANSITIONS[target.status];
      if (!allowed.includes(nextStatus)) {
        return {
          ok: false,
          error: `Transition from ${TICKET_STATUS_LABELS[target.status]} to ${TICKET_STATUS_LABELS[nextStatus]} is not allowed.`,
        };
      }

      const nowTs = getNowTimestamp();
      const actor = activeAdmin.name;
      const isReopen =
        (target.status === "resolved" || target.status === "closed") &&
        nextStatus === "open";
      const event =
        nextStatus === "resolved"
          ? "resolved"
          : nextStatus === "closed"
            ? "closed"
            : isReopen
              ? "reopened"
              : "status_changed";

      const baseDesc = isReopen
        ? `Ticket reopened (${TICKET_STATUS_LABELS[target.status]} → Open).`
        : `Status changed from ${TICKET_STATUS_LABELS[target.status]} to ${TICKET_STATUS_LABELS[nextStatus]}.`;

      const updated: SupportTicket = {
        ...target,
        status: nextStatus,
        resolvedAt:
          nextStatus === "resolved"
            ? nowTs
            : isReopen
              ? null
              : target.resolvedAt,
        closedAt:
          nextStatus === "closed" ? nowTs : isReopen ? null : target.closedAt,
        activityHistory: [
          ...target.activityHistory,
          {
            id: `ACT-${target.id}-${target.activityHistory.length + 1}`,
            event,
            description: note.trim() ? `${baseDesc} — ${note.trim()}` : baseDesc,
            actor,
            timestamp: nowTs,
          },
        ],
        updatedAt: nowTs,
      };

      setSupportTickets((prev) =>
        prev.map((t) => (t.id === target.id ? updated : t)),
      );
      recordActivity({
        action:
          nextStatus === "resolved"
            ? "Support Ticket Resolved"
            : nextStatus === "closed"
              ? "Support Ticket Closed"
              : isReopen
                ? "Support Ticket Reopened"
                : "Support Ticket Status Changed",
        description: `${target.id}: ${baseDesc}`,
        module: "support",
        category: "support_tickets",
        actionType: "status_change",
        entityType: "support_ticket",
        entityId: target.id,
        entityLabel: target.id,
        customerId: target.customerId,
        propertyId: target.propertyId,
        ticketId: target.id,
        previousValue: TICKET_STATUS_LABELS[target.status],
        newValue: TICKET_STATUS_LABELS[nextStatus],
      });

      notify(`${target.id} updated to ${TICKET_STATUS_LABELS[nextStatus]}.`);
      return { ok: true, data: updated };
    },
    [activeAdmin.name, supportTickets, recordActivity, notify],
  );

  const changeTicketPriority = useCallback(
    (
      ticketId: string,
      nextPriority: TicketPriority,
      note = "",
    ): MutationResult<SupportTicket> => {
      const target = supportTickets.find((t) => t.id === ticketId);
      if (!target) return { ok: false, error: "Ticket not found." };
      if (target.priority === nextPriority) return { ok: true, data: target };

      const nowTs = getNowTimestamp();
      const actor = activeAdmin.name;
      const desc = `Priority changed from ${TICKET_PRIORITY_LABELS[target.priority]} to ${TICKET_PRIORITY_LABELS[nextPriority]}.`;
      const updated: SupportTicket = {
        ...target,
        priority: nextPriority,
        activityHistory: [
          ...target.activityHistory,
          {
            id: `ACT-${target.id}-${target.activityHistory.length + 1}`,
            event: "priority_changed",
            description: note.trim() ? `${desc} — ${note.trim()}` : desc,
            actor,
            timestamp: nowTs,
          },
        ],
        updatedAt: nowTs,
      };

      setSupportTickets((prev) =>
        prev.map((t) => (t.id === target.id ? updated : t)),
      );
      recordActivity({
        action: "Support Ticket Priority Changed",
        description: `${target.id}: ${desc}`,
        module: "support",
        category: "support_tickets",
        actionType: "update",
        entityType: "support_ticket",
        entityId: target.id,
        entityLabel: target.id,
        customerId: target.customerId,
        propertyId: target.propertyId,
        ticketId: target.id,
        previousValue: TICKET_PRIORITY_LABELS[target.priority],
        newValue: TICKET_PRIORITY_LABELS[nextPriority],
      });

      notify(`${target.id} priority set to ${TICKET_PRIORITY_LABELS[nextPriority]}.`);
      return { ok: true, data: updated };
    },
    [activeAdmin.name, supportTickets, recordActivity, notify],
  );

  const changeTicketCategory = useCallback(
    (
      ticketId: string,
      nextCategory: TicketCategory,
    ): MutationResult<SupportTicket> => {
      const target = supportTickets.find((t) => t.id === ticketId);
      if (!target) return { ok: false, error: "Ticket not found." };
      if (target.category === nextCategory) return { ok: true, data: target };

      const nowTs = getNowTimestamp();
      const actor = activeAdmin.name;
      const updated: SupportTicket = {
        ...target,
        category: nextCategory,
        activityHistory: [
          ...target.activityHistory,
          {
            id: `ACT-${target.id}-${target.activityHistory.length + 1}`,
            event: "status_changed",
            description: `Category updated from ${TICKET_CATEGORY_LABELS[target.category]} to ${TICKET_CATEGORY_LABELS[nextCategory]}.`,
            actor,
            timestamp: nowTs,
          },
        ],
        updatedAt: nowTs,
      };

      setSupportTickets((prev) =>
        prev.map((t) => (t.id === target.id ? updated : t)),
      );
      notify(`${target.id} category updated to ${TICKET_CATEGORY_LABELS[nextCategory]}.`);
      return { ok: true, data: updated };
    },
    [activeAdmin.name, supportTickets, notify],
  );

  // =========================================================================
  // Stage 13: Admin Users, Roles & Permissions (Frontend demo state only)
  // =========================================================================
  const getAdminUserById = useCallback(
    (id: string) => adminUsers.find((u) => u.id === id),
    [adminUsers],
  );

  const getAdminRoleById = useCallback(
    (id: string) => adminRoles.find((r) => r.id === id),
    [adminRoles],
  );

  const getAdminActivitiesByTarget = useCallback(
    (targetType: "user" | "role", targetId: string) =>
      adminActivities
        .filter((a) => a.targetType === targetType && a.targetId === targetId)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [adminActivities],
  );

  const createAdminUser = useCallback(
    (input: AdminUserFormInput): MutationResult<AdminUserRecord> => {
      if (!canDo("admin-users", "create")) {
        return {
          ok: false,
          error: "Your current role does not have permission to create admin users.",
        };
      }
      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      if (!name) return { ok: false, error: "Full name is required." };
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: "A valid email address is required." };
      }
      const duplicate = adminUsers.find(
        (u) => u.email.trim().toLowerCase() === email,
      );
      if (duplicate) {
        return {
          ok: false,
          error: `An admin user with email "${email}" already exists (${duplicate.id}).`,
        };
      }
      const role = adminRoles.find((r) => r.id === input.roleId && !r.isArchived);
      if (!role) {
        return { ok: false, error: "Please select a valid active role." };
      }

      const today = getTodayIsoDate();
      const newId = generateNextId("ADM", adminUsers, 1);
      const user: AdminUserRecord = {
        id: newId,
        name,
        email,
        initials: generateInitials(name),
        roleId: role.id,
        status: input.status,
        internalNotes: input.internalNotes.trim(),
        lastActiveAt: null,
        createdAt: today,
        updatedAt: today,
      };

      setAdminUsers((prev) => [user, ...prev]);
      appendAdminActivity({
        category: "user_created",
        description: `Created demo admin user ${name} (${email}) with status ${ADMIN_STATUS_LABELS[input.status]}.`,
        targetType: "user",
        targetId: user.id,
        targetLabel: name,
      });
      appendAdminActivity({
        category: "role_assigned",
        description: `Assigned role "${role.name}" to ${name}.`,
        targetType: "user",
        targetId: user.id,
        targetLabel: name,
      });
      notify(
        `Demo admin user ${name} created (${ADMIN_STATUS_LABELS[input.status]}).`,
      );
      return { ok: true, data: user };
    },
    [adminUsers, adminRoles, canDo, appendAdminActivity, notify],
  );

  const updateAdminUser = useCallback(
    (
      id: string,
      input: AdminUserFormInput,
    ): MutationResult<AdminUserRecord> => {
      if (!canDo("admin-users", "edit")) {
        return {
          ok: false,
          error: "Your current role does not have permission to edit admin users.",
        };
      }
      const existing = adminUsers.find((u) => u.id === id);
      if (!existing) return { ok: false, error: "Admin user not found." };

      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      if (!name) return { ok: false, error: "Full name is required." };
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: "A valid email address is required." };
      }
      const duplicate = adminUsers.find(
        (u) => u.id !== id && u.email.trim().toLowerCase() === email,
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Another admin user already uses email "${email}" (${duplicate.id}).`,
        };
      }
      const role = adminRoles.find((r) => r.id === input.roleId && !r.isArchived);
      if (!role) {
        return { ok: false, error: "Please select a valid active role." };
      }

      const today = getTodayIsoDate();
      const updated: AdminUserRecord = {
        ...existing,
        name,
        email,
        initials: generateInitials(name),
        roleId: role.id,
        status: input.status,
        internalNotes: input.internalNotes.trim(),
        updatedAt: today,
      };

      setAdminUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      appendAdminActivity({
        category: "user_updated",
        description: `Updated profile details for ${name}.`,
        targetType: "user",
        targetId: id,
        targetLabel: name,
      });

      if (existing.roleId !== role.id) {
        const oldRoleName =
          adminRoles.find((r) => r.id === existing.roleId)?.name ?? "Unknown";
        appendAdminActivity({
          category: "role_changed",
          description: `Changed role for ${name} from "${oldRoleName}" to "${role.name}".`,
          targetType: "user",
          targetId: id,
          targetLabel: name,
        });
      }

      notify(`Updated admin user ${name}.`);
      return { ok: true, data: updated };
    },
    [adminUsers, adminRoles, canDo, appendAdminActivity, notify],
  );

  const changeAdminUserStatus = useCallback(
    (
      id: string,
      nextStatus: AdminAccessStatus,
    ): MutationResult<AdminUserRecord> => {
      if (!canDo("admin-users", "suspend_activate")) {
        return {
          ok: false,
          error:
            "Your current role does not have permission to activate, deactivate, or suspend admin users.",
        };
      }
      const existing = adminUsers.find((u) => u.id === id);
      if (!existing) return { ok: false, error: "Admin user not found." };
      if (existing.status === nextStatus) return { ok: true, data: existing };

      const existingRole = adminRoles.find((r) => r.id === existing.roleId);
      if (
        existingRole?.isSystemProtected &&
        nextStatus !== "active"
      ) {
        const otherActiveSuperAdmins = adminUsers.filter(
          (u) =>
            u.id !== id &&
            u.status === "active" &&
            u.roleId === existingRole.id,
        );
        if (otherActiveSuperAdmins.length === 0) {
          return {
            ok: false,
            error:
              "Cannot deactivate or suspend the last active Super Admin account.",
          };
        }
      }

      const today = getTodayIsoDate();
      const updated: AdminUserRecord = {
        ...existing,
        status: nextStatus,
        updatedAt: today,
      };
      setAdminUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));

      const category: AdminActivityCategory =
        nextStatus === "active"
          ? "account_activated"
          : nextStatus === "suspended"
            ? "account_suspended"
            : "account_deactivated";

      appendAdminActivity({
        category,
        description: `Changed ${existing.name} access status from ${ADMIN_STATUS_LABELS[existing.status]} to ${ADMIN_STATUS_LABELS[nextStatus]}.`,
        targetType: "user",
        targetId: id,
        targetLabel: existing.name,
      });
      notify(`${existing.name} marked as ${ADMIN_STATUS_LABELS[nextStatus]}.`);
      return { ok: true, data: updated };
    },
    [adminUsers, adminRoles, canDo, appendAdminActivity, notify],
  );

  const assignAdminUserRole = useCallback(
    (userId: string, nextRoleId: string): MutationResult<AdminUserRecord> => {
      if (!canDo("admin-users", "assign")) {
        return {
          ok: false,
          error: "Your current role does not have permission to assign roles.",
        };
      }
      const existing = adminUsers.find((u) => u.id === userId);
      if (!existing) return { ok: false, error: "Admin user not found." };
      const nextRole = adminRoles.find((r) => r.id === nextRoleId && !r.isArchived);
      if (!nextRole) {
        return { ok: false, error: "Target role not found or is archived." };
      }
      if (existing.roleId === nextRoleId) return { ok: true, data: existing };

      const prevRole = adminRoles.find((r) => r.id === existing.roleId);
      if (prevRole?.isSystemProtected && existing.status === "active") {
        const otherActiveSuperAdmins = adminUsers.filter(
          (u) =>
            u.id !== userId &&
            u.status === "active" &&
            u.roleId === prevRole.id,
        );
        if (otherActiveSuperAdmins.length === 0) {
          return {
            ok: false,
            error: "Cannot reassign the last active Super Admin away from this role.",
          };
        }
      }

      const today = getTodayIsoDate();
      const updated: AdminUserRecord = {
        ...existing,
        roleId: nextRole.id,
        updatedAt: today,
      };
      setAdminUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      appendAdminActivity({
        category: "role_changed",
        description: `Changed role for ${existing.name} from "${prevRole?.name ?? "Unknown"}" to "${nextRole.name}".`,
        targetType: "user",
        targetId: userId,
        targetLabel: existing.name,
      });
      notify(`Assigned "${nextRole.name}" to ${existing.name}.`);
      return { ok: true, data: updated };
    },
    [adminUsers, adminRoles, canDo, appendAdminActivity, notify],
  );

  const createAdminRole = useCallback(
    (input: AdminRoleFormInput): MutationResult<AdminRoleRecord> => {
      if (!canDo("admin-users", "manage_permissions")) {
        return {
          ok: false,
          error:
            "Your current role does not have permission to create or manage roles.",
        };
      }
      const name = input.name.trim();
      if (!name) return { ok: false, error: "Role name is required." };
      const duplicate = adminRoles.find(
        (r) => !r.isArchived && r.name.trim().toLowerCase() === name.toLowerCase(),
      );
      if (duplicate) {
        return {
          ok: false,
          error: `An active role named "${name}" already exists.`,
        };
      }

      const today = getTodayIsoDate();
      const role: AdminRoleRecord = {
        id: generateNextId("ROLE", adminRoles, 1),
        name,
        description: input.description.trim() || "Custom configurable admin role.",
        permissions: clonePermissionsMap(input.permissions ?? { overview: ["view"] }),
        isSystemProtected: false,
        isArchived: false,
        createdAt: today,
        updatedAt: today,
      };
      setAdminRoles((prev) => [...prev, role]);
      appendAdminActivity({
        category: "role_created",
        description: `Created configurable role "${name}".`,
        targetType: "role",
        targetId: role.id,
        targetLabel: name,
      });
      notify(`Role "${name}" created.`);
      return { ok: true, data: role };
    },
    [adminRoles, canDo, appendAdminActivity, notify],
  );

  const updateAdminRole = useCallback(
    (
      id: string,
      input: Pick<AdminRoleFormInput, "name" | "description">,
    ): MutationResult<AdminRoleRecord> => {
      if (!canDo("admin-users", "manage_permissions")) {
        return {
          ok: false,
          error: "Your current role does not have permission to edit roles.",
        };
      }
      const existing = adminRoles.find((r) => r.id === id);
      if (!existing) return { ok: false, error: "Role not found." };

      const name = input.name.trim();
      if (!name) return { ok: false, error: "Role name is required." };
      const duplicate = adminRoles.find(
        (r) =>
          r.id !== id &&
          !r.isArchived &&
          r.name.trim().toLowerCase() === name.toLowerCase(),
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Another active role named "${name}" already exists.`,
        };
      }

      const updated: AdminRoleRecord = {
        ...existing,
        name,
        description: input.description.trim(),
        updatedAt: getTodayIsoDate(),
      };
      setAdminRoles((prev) => prev.map((r) => (r.id === id ? updated : r)));
      appendAdminActivity({
        category: "role_edited",
        description: `Updated role details for "${name}".`,
        targetType: "role",
        targetId: id,
        targetLabel: name,
      });
      notify(`Role "${name}" updated.`);
      return { ok: true, data: updated };
    },
    [adminRoles, canDo, appendAdminActivity, notify],
  );

  const duplicateAdminRole = useCallback(
    (id: string): MutationResult<AdminRoleRecord> => {
      if (!canDo("admin-users", "manage_permissions")) {
        return {
          ok: false,
          error: "Your current role does not have permission to duplicate roles.",
        };
      }
      const source = adminRoles.find((r) => r.id === id);
      if (!source) return { ok: false, error: "Source role not found." };

      const today = getTodayIsoDate();
      const baseName = `${source.name} Copy`;
      let candidateName = baseName;
      let suffix = 2;
      while (
        adminRoles.some(
          (r) =>
            !r.isArchived &&
            r.name.trim().toLowerCase() === candidateName.toLowerCase(),
        )
      ) {
        candidateName = `${baseName} ${suffix}`;
        suffix += 1;
      }

      const copy: AdminRoleRecord = {
        id: generateNextId("ROLE", adminRoles, 1),
        name: candidateName,
        description: source.description,
        permissions: clonePermissionsMap(source.permissions),
        isSystemProtected: false,
        isArchived: false,
        createdAt: today,
        updatedAt: today,
      };
      setAdminRoles((prev) => [...prev, copy]);
      appendAdminActivity({
        category: "role_duplicated",
        description: `Duplicated role "${source.name}" as "${candidateName}".`,
        targetType: "role",
        targetId: copy.id,
        targetLabel: candidateName,
      });
      notify(`Duplicated role as "${candidateName}".`);
      return { ok: true, data: copy };
    },
    [adminRoles, canDo, appendAdminActivity, notify],
  );

  const updateRolePermissions = useCallback(
    (
      roleId: string,
      nextPermissions: ModulePermissionsMap,
    ): MutationResult<AdminRoleRecord> => {
      if (!canDo("admin-users", "manage_permissions")) {
        return {
          ok: false,
          error:
            "Your current role does not have permission to manage role permissions.",
        };
      }
      const existing = adminRoles.find((r) => r.id === roleId);
      if (!existing) return { ok: false, error: "Role not found." };
      if (existing.isArchived) {
        return { ok: false, error: "Cannot edit permissions on an archived role." };
      }

      const cleaned = clonePermissionsMap(nextPermissions);
      if (arePermissionsEqual(existing.permissions, cleaned)) {
        return { ok: true, data: existing };
      }

      const updated: AdminRoleRecord = {
        ...existing,
        permissions: cleaned,
        updatedAt: getTodayIsoDate(),
      };
      setAdminRoles((prev) => prev.map((r) => (r.id === roleId ? updated : r)));
      appendAdminActivity({
        category: "permissions_updated",
        description: `Updated permission matrix for role "${existing.name}".`,
        targetType: "role",
        targetId: roleId,
        targetLabel: existing.name,
      });
      notify(`Permissions saved for "${existing.name}".`);
      return { ok: true, data: updated };
    },
    [adminRoles, canDo, appendAdminActivity, notify],
  );

  const archiveAdminRole = useCallback(
    (roleId: string): MutationResult<AdminRoleRecord> => {
      if (!canDo("admin-users", "manage_permissions")) {
        return {
          ok: false,
          error: "Your current role does not have permission to archive roles.",
        };
      }
      const existing = adminRoles.find((r) => r.id === roleId);
      if (!existing) return { ok: false, error: "Role not found." };
      if (existing.isSystemProtected) {
        return {
          ok: false,
          error: "The Super Admin system role cannot be archived.",
        };
      }
      if (existing.isArchived) return { ok: true, data: existing };

      const assignedCount = adminUsers.filter((u) => u.roleId === roleId).length;
      if (assignedCount > 0) {
        return {
          ok: false,
          error: `Cannot archive "${existing.name}" because ${assignedCount} admin user${assignedCount === 1 ? " is" : "s are"} still assigned to it. Reassign them first.`,
        };
      }

      const updated: AdminRoleRecord = {
        ...existing,
        isArchived: true,
        updatedAt: getTodayIsoDate(),
      };
      setAdminRoles((prev) => prev.map((r) => (r.id === roleId ? updated : r)));
      appendAdminActivity({
        category: "role_archived",
        description: `Archived role "${existing.name}".`,
        targetType: "role",
        targetId: roleId,
        targetLabel: existing.name,
      });
      notify(`Role "${existing.name}" archived.`);
      return { ok: true, data: updated };
    },
    [adminRoles, adminUsers, canDo, appendAdminActivity, notify],
  );

  const value = useMemo<CustomersContextValue>(
    () => ({
      customers,
      getCustomerById,
      getPropertiesByCustomerId,
      getPaymentsByCustomerId,
      getSupportByCustomerId,
      getActivitiesByCustomerId,
      addCustomer,
      updateCustomer,
      changeAccountStatus,
      properties,
      propertyRecords,
      getPropertyById,
      getPropertiesFullByCustomerId,
      getPropertyActivities,
      getPropertyRelationship,
      addProperty,
      updateProperty,
      changePropertyStatus,
      floors,
      getFloorsByPropertyId,
      getFloorById,
      addFloor,
      updateFloor,
      deleteEmptyFloor,
      rooms,
      getRoomsByPropertyId,
      getRoomsByFloorId,
      getRoomById,
      addRoom,
      updateRoom,
      changeRoomStatus,
      deleteEmptyRoom,
      beds,
      getBedsByRoomId,
      getAvailableBedsByRoomId,
      getBedById,
      addBed,
      generateBedsForRoom,
      updateBed,
      changeBedStatus,
      deleteUnusedBed,
      tenants,
      importJobs,
      getTenantById,
      getTenantsByCustomerId,
      getTenantsByPropertyId,
      getTenantsByRoomId,
      addTenant,
      updateTenant,
      moveTenantBed,
      startNoticePeriod,
      markTenantMovedOut,
      executeBulkImport,
      subscriptions,
      getSubscriptionById,
      getSubscriptionsByCustomerId,
      updateSubscriptionStatus,
      paymentRecords,
      refundRecords,
      getPaymentById,
      getPaymentsBySubscriptionId,
      getRefundsByPaymentId,
      recordPayment,
      verifyPayment,
      rejectPayment,
      markPaymentFailed,
      recordRefund,
      supportTickets,
      supportAdmins,
      getTicketById,
      createSupportTicket,
      addTicketMessage,
      assignTicket,
      changeTicketStatus,
      changeTicketPriority,
      changeTicketCategory,
      adminUsers,
      adminRoles,
      adminActivities,
      activeAdminId,
      activeAdmin,
      activeAdminRole,
      setActiveAdminId,
      canDo,
      getAdminUserById,
      getAdminRoleById,
      getAdminActivitiesByTarget,
      createAdminUser,
      updateAdminUser,
      changeAdminUserStatus,
      assignAdminUserRole,
      createAdminRole,
      updateAdminRole,
      duplicateAdminRole,
      updateRolePermissions,
      archiveAdminRole,
      activityLogs,
      recordActivity,
      recordAccessDenied,
      getActivityLogsByCustomerId,
      getActivityLogsByPropertyId,
      getActivityLogsBySubscriptionId,
      getActivityLogsByPaymentId,
      getActivityLogsByTicketId,
      getActivityLogsByAdminUserId,
      settings,
      exportHistory,
      updateSettingsSection,
      resetSettingsSection,
      recordExportHistory,
      notify,
    }),
    [
      customers,
      getCustomerById,
      getPropertiesByCustomerId,
      getPaymentsByCustomerId,
      getSupportByCustomerId,
      getActivitiesByCustomerId,
      addCustomer,
      updateCustomer,
      changeAccountStatus,
      properties,
      propertyRecords,
      getPropertyById,
      getPropertiesFullByCustomerId,
      getPropertyActivities,
      getPropertyRelationship,
      addProperty,
      updateProperty,
      changePropertyStatus,
      floors,
      getFloorsByPropertyId,
      getFloorById,
      addFloor,
      updateFloor,
      deleteEmptyFloor,
      rooms,
      getRoomsByPropertyId,
      getRoomsByFloorId,
      getRoomById,
      addRoom,
      updateRoom,
      changeRoomStatus,
      deleteEmptyRoom,
      beds,
      getBedsByRoomId,
      getAvailableBedsByRoomId,
      getBedById,
      addBed,
      generateBedsForRoom,
      updateBed,
      changeBedStatus,
      deleteUnusedBed,
      tenants,
      importJobs,
      getTenantById,
      getTenantsByCustomerId,
      getTenantsByPropertyId,
      getTenantsByRoomId,
      addTenant,
      updateTenant,
      moveTenantBed,
      startNoticePeriod,
      markTenantMovedOut,
      executeBulkImport,
      subscriptions,
      getSubscriptionById,
      getSubscriptionsByCustomerId,
      updateSubscriptionStatus,
      paymentRecords,
      refundRecords,
      getPaymentById,
      getPaymentsBySubscriptionId,
      getRefundsByPaymentId,
      recordPayment,
      verifyPayment,
      rejectPayment,
      markPaymentFailed,
      recordRefund,
      supportTickets,
      supportAdmins,
      getTicketById,
      createSupportTicket,
      addTicketMessage,
      assignTicket,
      changeTicketStatus,
      changeTicketPriority,
      changeTicketCategory,
      adminUsers,
      adminRoles,
      adminActivities,
      activeAdminId,
      activeAdmin,
      activeAdminRole,
      setActiveAdminId,
      canDo,
      getAdminUserById,
      getAdminRoleById,
      getAdminActivitiesByTarget,
      createAdminUser,
      updateAdminUser,
      changeAdminUserStatus,
      assignAdminUserRole,
      createAdminRole,
      updateAdminRole,
      duplicateAdminRole,
      updateRolePermissions,
      archiveAdminRole,
      activityLogs,
      recordActivity,
      recordAccessDenied,
      getActivityLogsByCustomerId,
      getActivityLogsByPropertyId,
      getActivityLogsBySubscriptionId,
      getActivityLogsByPaymentId,
      getActivityLogsByTicketId,
      getActivityLogsByAdminUserId,
      settings,
      exportHistory,
      updateSettingsSection,
      resetSettingsSection,
      recordExportHistory,
      notify,
    ],
  );

  return (
    <CustomersContext.Provider value={value}>
      {children}
      <ToastBanner
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
      />
    </CustomersContext.Provider>
  );
}

export function useCustomers(): CustomersContextValue {
  const ctx = useContext(CustomersContext);
  if (!ctx) {
    throw new Error("useCustomers must be used inside CustomersProvider.");
  }
  return ctx;
}
