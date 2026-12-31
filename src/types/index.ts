export type {
  EntityId,
  ISODateString,
  PaginationMeta,
  ServiceError,
  ServiceErrorCode,
  ServiceResult,
} from "./common";

export type {
  AdminRole,
  CustomerAccount,
  ModuleDefinition,
  ModuleStageStatus,
  PlatformModuleKey,
  PropertySummary as LegacyPropertySummary,
  SubscriptionStatus,
  SupportTicketSummary,
  TenantRecord,
} from "./domain";

export type {
  Customer,
  CustomerAccountStatus,
  CustomerActivityEntry,
  CustomerBusinessType,
  CustomerFormInput,
  CustomerOnboardingStatus,
  CustomerPaymentSample,
  CustomerPropertyRecord,
  CustomerSortField,
  CustomerSubscriptionStatus,
  CustomerSummary,
  CustomerSupportSample,
  SortDirection,
} from "./customer";

export type {
  Property,
  PropertyActivityEntry,
  PropertyAddress,
  PropertyFormInput,
  PropertySortField,
  PropertyStatus,
  PropertySummary,
  PropertyType,
} from "./property";

export type {
  Bed,
  BedFormInput,
  BedOccupancy,
  BedStatus,
  Floor,
  FloorFormInput,
  PropertyRoomRelationship,
  Room,
  RoomCapacity,
  RoomFormInput,
  RoomStatus,
  RoomsBedsSummary,
  RoomType,
} from "./roomsBeds";

export type {
  BinRoImportField,
  ImportRowStatus,
  Tenancy,
  TenancyHistoryRecord,
  TenancyStatus,
  Tenant,
  TenantAccommodation,
  TenantContact,
  TenantFormInput,
  TenantGender,
  TenantImportError,
  TenantImportJob,
  TenantImportRow,
  TenantImportSummary,
  TenantSortField,
  TenantSummary,
} from "./tenant";

export type {
  OnboardingChecklistItem,
  OnboardingChecklistKey,
  OnboardingImportSnapshot,
  OnboardingNote,
  OnboardingProgress,
  OnboardingRecord,
  OnboardingSortField,
  OnboardingStage,
  OnboardingStageStatus,
  OnboardingStatus,
  OnboardingSummary,
  OnboardingVerification,
  OnboardingVerificationChecks,
} from "./onboarding";

export type {
  SubscriptionBillingCycle,
  SubscriptionFinancialSummary,
  SubscriptionLifecycleStatus,
  SubscriptionRecord,
} from "./subscription";

export type {
  MonthlyRevenuePoint,
  PaymentMethod,
  PaymentMethodBreakdownItem,
  PaymentProofAttachment,
  PaymentRecord,
  PaymentSortField,
  PaymentsSummary,
  PaymentStatus,
  PaymentVerificationEntry,
  RecordPaymentInput,
  RecordRefundInput,
  RefundRecord,
  RefundType,
  RevenueAnalyticsResult,
  RevenueRangeKey,
} from "./payment";

export type {
  AddTicketMessageInput,
  CreateTicketInput,
  DemoSupportAdmin,
  SupportTicket,
  SupportTicketsSummary,
  TicketActivityEntry,
  TicketActivityEventType,
  TicketAssignmentEntry,
  TicketAttachmentPlaceholder,
  TicketCategory,
  TicketMessage,
  TicketMessageType,
  TicketPriority,
  TicketSortField,
  TicketStatus,
} from "./support";

export type {
  BreadcrumbItem,
  NavIconKey,
  NavItem,
  NavSection,
  NavSectionId,
} from "./navigation";

export type {
  BusinessOverviewReport,
  CustomerReport,
  CustomerReportRow,
  CustomerReportSortField,
  NamedAmountItem,
  NamedCountItem,
  OverviewMonthlyPoint,
  PropertyReport,
  PropertyReportRow,
  PropertyReportSortField,
  ReportCategoryKey,
  ReportCategoryMeta,
  ReportDatePreset,
  ReportDateRange,
  ReportExportPayload,
  ReportExportRow,
  ReportFilters,
  RevenueReport,
  RevenueReportMonthlyPoint,
  SubscriptionExpirationRow,
  SubscriptionReport,
  SubscriptionReportSortField,
  SupportAdminWorkloadRow,
  SupportReport,
  TenantReport,
} from "./reports";

export type {
  AdminAccessStatus,
  AdminActivityCategory,
  AdminActivityEntry,
  AdminRoleFormInput,
  AdminRoleRecord,
  AdminUserFormInput,
  AdminUserRecord,
  AdminUserSortField,
  AdminUsersSummary,
  ModulePermissionsMap,
  PermissionAction,
  PermissionModuleDefinition,
  PermissionModuleKey,
} from "./admin";

export type {
  ActivityActionType,
  ActivityCategory,
  ActivityEntityType,
  ActivityLogFilters,
  ActivityLogRecord,
  ActivityLogSummary,
  ActivityModuleKey,
  ActivitySeverity,
  ActivitySortField,
  RecordActivityInput,
} from "./activity";
