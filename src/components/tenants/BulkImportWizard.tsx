"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import {
  Breadcrumbs,
  Button,
  PageContainer,
  SectionHeading,
  Select,
  StatusTag,
  SurfaceCard,
} from "@/components/ui";
import {
  IMPORT_FIELD_DEFINITIONS,
  IMPORT_ROW_STATUS_LABELS,
  IMPORT_ROW_STATUS_VARIANTS,
  autoMapImportColumns,
  cn,
  downloadCsvFile,
  downloadSampleTenantTemplate,
  parseSpreadsheetFile,
  summarizeImportRows,
  validateImportRows,
} from "@/lib";
import { useCustomers } from "@/components/customers";
import type {
  BinRoImportField,
  TenantImportJob,
  TenantImportRow,
} from "@/types";

type WizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const STEPS: ReadonlyArray<{ step: WizardStep; title: string }> = [
  { step: 1, title: "Select Property" },
  { step: 2, title: "Upload File" },
  { step: 3, title: "Map Columns" },
  { step: 4, title: "Validate" },
  { step: 5, title: "Preview & Edit" },
  { step: 6, title: "Confirm" },
  { step: 7, title: "Results" },
];

export interface BulkImportWizardProps {
  presetCustomerId?: string;
  presetPropertyId?: string;
  onboardingId?: string;
  embedded?: boolean;
  onImportComplete?: (job: TenantImportJob) => void;
}

export function BulkImportWizard({
  presetCustomerId,
  presetPropertyId,
  onboardingId,
  embedded = false,
  onImportComplete,
}: BulkImportWizardProps = {}) {
  const {
    customers,
    propertyRecords,
    rooms,
    beds,
    tenants,
    executeBulkImport,
  } = useCustomers();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<WizardStep>(
    presetCustomerId && presetPropertyId ? 2 : 1,
  );
  const [customerId, setCustomerId] = useState(
    presetCustomerId ?? customers[0]?.id ?? "",
  );
  const initialProp = presetPropertyId
    ? propertyRecords.find((p) => p.id === presetPropertyId)
    : propertyRecords.find((p) => p.customerId === customerId);
  const [propertyId, setPropertyId] = useState(initialProp?.id ?? "");

  // Uploaded file state
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number>(0);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Array<Record<string, string>>>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  // Mapping & Validation state
  const [mapping, setMapping] = useState<Record<BinRoImportField, string>>(
    () => autoMapImportColumns([]),
  );
  const [validatedRows, setValidatedRows] = useState<TenantImportRow[]>([]);
  const [includeDuplicates, setIncludeDuplicates] = useState(false);
  const [commitError, setCommitError] = useState<string | null>(null);
  const [completedJob, setCompletedJob] = useState<TenantImportJob | null>(null);

  const customerProperties = useMemo(
    () => propertyRecords.filter((p) => p.customerId === customerId),
    [propertyRecords, customerId],
  );
  const selectedCustomer = customers.find((c) => c.id === customerId);
  const selectedProperty = propertyRecords.find((p) => p.id === propertyId);
  const propertyRooms = useMemo(
    () => rooms.filter((r) => r.propertyId === propertyId),
    [rooms, propertyId],
  );
  const propertyBeds = useMemo(
    () => beds.filter((b) => b.propertyId === propertyId),
    [beds, propertyId],
  );
  const availableBedsCount = propertyBeds.filter(
    (b) => b.status === "available",
  ).length;

  const summary = useMemo(
    () => summarizeImportRows(validatedRows),
    [validatedRows],
  );

  const rowsToImport = useMemo(
    () =>
      validatedRows.filter(
        (r) =>
          r.status === "ready" || (includeDuplicates && r.status === "duplicate"),
      ),
    [validatedRows, includeDuplicates],
  );

  const handleCustomerChange = (nextId: string) => {
    setCustomerId(nextId);
    const first = propertyRecords.find((p) => p.customerId === nextId);
    setPropertyId(first?.id ?? "");
  };

  const handleFile = async (file: File) => {
    setUploadError(null);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["xlsx", "xls", "csv"].includes(ext)) {
      setUploadError(
        "Unsupported file format. Please upload an .xlsx, .xls, or .csv spreadsheet.",
      );
      return;
    }

    try {
      const parsed = await parseSpreadsheetFile(file);
      setFileName(file.name);
      setFileSize(file.size);
      setHeaders(parsed.headers);
      setRawRows(parsed.rows);
      setMapping(autoMapImportColumns(parsed.headers));
      setValidatedRows([]);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not read the uploaded file.",
      );
    }
  };

  const clearFile = () => {
    setFileName(null);
    setFileSize(0);
    setHeaders([]);
    setRawRows([]);
    setUploadError(null);
    setValidatedRows([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const runValidation = (
    rowsSource: ReadonlyArray<Record<string, string>> = rawRows,
    mapSource: Record<BinRoImportField, string> = mapping,
  ) => {
    const results = validateImportRows({
      rawRows: rowsSource,
      mapping: mapSource,
      propertyId,
      propertyRooms,
      propertyBeds,
      existingTenants: tenants,
    });
    setValidatedRows(results);
    return results;
  };

  const handleInlineEdit = (
    rowIndex: number,
    field: BinRoImportField,
    value: string,
  ) => {
    const mappedHeader = mapping[field];
    if (!mappedHeader) return;
    setRawRows((prev) =>
      prev.map((row, idx) =>
        idx + 1 === rowIndex ? { ...row, [mappedHeader]: value } : row,
      ),
    );
  };

  const handleDownloadInvalidRows = () => {
    const invalid = validatedRows.filter((r) => r.status !== "ready");
    if (invalid.length === 0) return;
    downloadCsvFile(
      "binro-invalid-tenant-rows.csv",
      invalid.map((r) => ({
        Row: r.rowIndex,
        Status: IMPORT_ROW_STATUS_LABELS[r.status],
        "Tenant Name": r.mapped.fullName,
        Phone: r.mapped.phone,
        Email: r.mapped.email,
        "Room Number": r.mapped.roomNumber,
        "Bed Number": r.mapped.bedLabel,
        "Joining Date": r.mapped.joiningDate,
        Issues: [
          ...r.errors.map((e) => `${e.field}: ${e.message}`),
          ...(r.duplicateWarning ? [r.duplicateWarning] : []),
        ].join(" | "),
      })),
    );
  };

  const handleDownloadResultsReport = () => {
    if (!completedJob) return;
    downloadCsvFile(
      `binro-import-report-${completedJob.id}.csv`,
      validatedRows.map((r) => ({
        Row: r.rowIndex,
        Outcome:
          r.status === "ready" || (includeDuplicates && r.status === "duplicate")
            ? "Imported"
            : "Excluded",
        Status: IMPORT_ROW_STATUS_LABELS[r.status],
        "Tenant Name": r.mapped.fullName,
        Phone: r.mapped.phone,
        "Room Number": r.mapped.roomNumber,
        "Bed Number": r.mapped.bedLabel,
        "Joining Date": r.mapped.joiningDate,
        Issues: [
          ...r.errors.map((e) => `${e.field}: ${e.message}`),
          ...(r.duplicateWarning ? [r.duplicateWarning] : []),
        ].join(" | "),
      })),
    );
  };

  const handleCommitImport = () => {
    setCommitError(null);
    const skippedCount = validatedRows.filter(
      (r) => r.status === "duplicate" && !includeDuplicates,
    ).length;
    const failedCount = summary.invalidRows;

    const result = executeBulkImport({
      fileName: fileName ?? "spreadsheet-import",
      customerId,
      propertyId,
      rowsToImport,
      skippedCount,
      failedCount,
      duplicateWarnings: summary.duplicateRows,
      onboardingId,
    });

    if (!result.ok || !result.data) {
      setCommitError(result.error ?? "Bulk import failed.");
      return;
    }

    setCompletedJob(result.data);
    onImportComplete?.(result.data);
    setStep(7);
  };

  const requiredMapped =
    Boolean(mapping.fullName) && Boolean(mapping.joiningDate);

  const content = (
    <div className="space-y-5">
      {!embedded ? (
        <div className="space-y-3">
          <Breadcrumbs
            items={[
              { label: "Overview", href: "/" },
              { label: "Tenants", href: "/tenants" },
              { label: "Bulk Import" },
            ]}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              title="Bulk Tenant Import"
              description="Guided spreadsheet onboarding (.xlsx, .xls, .csv) with column mapping, conflict validation, preview editing, and downloadable reports."
            />
            <Link
              href="/tenants"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Tenants
            </Link>
          </div>
        </div>
      ) : null}

      {/* Stepper Bar */}
      <SurfaceCard className="overflow-x-auto bg-surface p-3">
        <ol className="flex min-w-max items-center gap-2">
          {STEPS.map((item, idx) => {
            const isCurrent = step === item.step;
            const isDone = step > item.step;
            return (
              <li key={item.step} className="flex items-center gap-2">
                <div
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium",
                    isCurrent
                      ? "border-brand bg-brand-subtle text-brand"
                      : isDone
                        ? "border-success-border bg-success-subtle text-success"
                        : "border-border bg-surface text-muted-foreground",
                  )}
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border border-current text-[10px]">
                    {isDone ? (
                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    ) : (
                      item.step
                    )}
                  </span>
                  {item.title}
                </div>
                {idx < STEPS.length - 1 ? (
                  <span className="h-px w-3 bg-border" aria-hidden="true" />
                ) : null}
              </li>
            );
          })}
        </ol>
      </SurfaceCard>

      {/* Step 1: Select Customer & Property */}
      {step === 1 ? (
        <SurfaceCard className="space-y-5 bg-surface p-6">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              1. Select Destination Customer &amp; Property
            </h2>
            <p className="text-xs text-muted-foreground">
              Imported rows are validated strictly against this property&apos;s rooms and available beds.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Customer"
              value={customerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              options={customers.map((c) => ({
                value: c.id,
                label: `${c.businessName} (${c.id})`,
              }))}
            />
            <Select
              label="Property"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              options={
                customerProperties.length > 0
                  ? customerProperties.map((p) => ({
                      value: p.id,
                      label: `${p.name} (${p.id})`,
                    }))
                  : [{ value: "", label: "No properties for this customer" }]
              }
            />
          </div>

          {selectedProperty ? (
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-surface-muted/40 p-4 sm:grid-cols-4">
              <div>
                <p className="text-[11px] text-muted-foreground">Rooms</p>
                <p className="font-mono text-lg font-semibold text-foreground tabular-nums">
                  {propertyRooms.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Total Beds</p>
                <p className="font-mono text-lg font-semibold text-foreground tabular-nums">
                  {propertyBeds.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Available Beds</p>
                <p className="font-mono text-lg font-semibold text-success tabular-nums">
                  {availableBedsCount}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Existing Tenants</p>
                <p className="font-mono text-lg font-semibold text-foreground tabular-nums">
                  {
                    tenants.filter(
                      (t) =>
                        t.accommodation.propertyId === selectedProperty.id &&
                        t.tenancy.status !== "moved_out",
                    ).length
                  }
                </p>
              </div>
            </div>
          ) : null}

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              variant="primary"
              size="sm"
              disabled={!propertyId}
              onClick={() => setStep(2)}
            >
              Continue to Upload
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Step 2: Upload Spreadsheet */}
      {step === 2 ? (
        <SurfaceCard className="space-y-5 bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                2. Upload Tenant Spreadsheet
              </h2>
              <p className="text-xs text-muted-foreground">
                Accepts Excel (.xlsx, .xls) or CSV (.csv) files. Target:{" "}
                <strong className="text-foreground">
                  {selectedProperty?.name}
                </strong>
                .
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadSampleTenantTemplate("xlsx")}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Sample .xlsx
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadSampleTenantTemplate("csv")}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Sample .csv
              </Button>
            </div>
          </div>

          {uploadError ? (
            <div
              role="alert"
              className="rounded-lg border border-error-border bg-error-subtle px-4 py-3 text-xs text-error"
            >
              {uploadError}
            </div>
          ) : null}

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void handleFile(file);
            }}
            className={cn(
              "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
              dragging
                ? "border-brand bg-brand-subtle"
                : "border-border bg-surface hover:border-border-strong",
            )}
          >
            <Upload
              className="h-8 w-8 text-subtle-foreground"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-foreground">
              Drag and drop your spreadsheet here
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Supports .xlsx, .xls, and .csv (up to 10 MB recommended)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose File
            </Button>
          </div>

          {fileName ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
              <div className="flex items-center gap-3">
                <FileSpreadsheet
                  className="h-5 w-5 text-brand"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {fileName}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {(fileSize / 1024).toFixed(1)} KB · {rawRows.length} data
                    row(s) · {headers.length} column(s)
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={clearFile}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </Button>
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button variant="outline" size="sm" onClick={() => setStep(1)}>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={rawRows.length === 0}
              onClick={() => setStep(3)}
            >
              Continue to Column Mapping
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Step 3: Column Mapping */}
      {step === 3 ? (
        <SurfaceCard className="space-y-5 bg-surface p-6">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              3. Map Spreadsheet Columns
            </h2>
            <p className="text-xs text-muted-foreground">
              Columns were auto-suggested from your header row. Confirm required fields (Tenant Name and Joining Date) before validating.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {IMPORT_FIELD_DEFINITIONS.map((field) => (
              <Select
                key={field.key}
                label={field.required ? `${field.label} *` : field.label}
                value={mapping[field.key]}
                onChange={(e) =>
                  setMapping((prev) => ({
                    ...prev,
                    [field.key]: e.target.value,
                  }))
                }
                options={[
                  { value: "", label: "— Ignore / Not in file —" },
                  ...headers.map((h) => ({ value: h, label: h })),
                ]}
              />
            ))}
          </div>

          {!requiredMapped ? (
            <p className="text-xs text-error">
              Map both <strong>Tenant Name</strong> and{" "}
              <strong>Joining Date</strong> to proceed.
            </p>
          ) : null}

          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button variant="outline" size="sm" onClick={() => setStep(2)}>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!requiredMapped}
              onClick={() => {
                runValidation();
                setStep(4);
              }}
            >
              Validate Rows
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Step 4: Validation Summary */}
      {step === 4 ? (
        <SurfaceCard className="space-y-5 bg-surface p-6">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              4. Data Validation Complete
            </h2>
            <p className="text-xs text-muted-foreground">
              Checked room existence, bed availability, intra-file bed conflicts, date formats, email/phone format, and multi-signal duplicates.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "Total Rows", value: summary.totalRows, tone: "text-foreground" },
              { label: "Ready to Import", value: summary.validRows, tone: "text-success" },
              { label: "Invalid / Error", value: summary.invalidRows, tone: "text-error" },
              { label: "Possible Duplicates", value: summary.duplicateRows, tone: "text-warning" },
              { label: "Without Bed", value: summary.withoutBedRows, tone: "text-brand" },
              { label: "Room/Bed Mismatch", value: summary.mismatchRows, tone: "text-error" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p
                  className={cn(
                    "mt-1 font-mono text-2xl font-semibold tabular-nums",
                    stat.tone,
                  )}
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button variant="outline" size="sm" onClick={() => setStep(3)}>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Mapping
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setStep(5)}
            >
              Preview &amp; Fix Rows
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Step 5: Preview & Inline Fix */}
      {step === 5 ? (
        <SurfaceCard padded={false} className="overflow-hidden bg-surface">
          <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                5. Preview &amp; Resolve Issues
              </h2>
              <p className="text-xs text-muted-foreground">
                Edit values inline and click Re-validate. Only ready rows (plus optional duplicates) will be imported.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {summary.invalidRows > 0 || summary.duplicateRows > 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadInvalidRows}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download Issues CSV
                </Button>
              ) : null}
              <Button
                variant="outline"
                size="sm"
                onClick={() => runValidation(rawRows, mapping)}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Re-validate
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-surface font-medium text-muted-foreground">
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Tenant Name</th>
                  <th className="px-3 py-2.5">Phone</th>
                  <th className="px-3 py-2.5">Room</th>
                  <th className="px-3 py-2.5">Bed</th>
                  <th className="px-3 py-2.5">Joining Date</th>
                  <th className="px-3 py-2.5">Validation Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {validatedRows.map((row) => (
                  <tr key={row.rowIndex} className="bg-surface">
                    <td className="px-3 py-2 font-mono text-muted-foreground">
                      {row.rowIndex}
                    </td>
                    <td className="px-3 py-2">
                      <StatusTag variant={IMPORT_ROW_STATUS_VARIANTS[row.status]}>
                        {IMPORT_ROW_STATUS_LABELS[row.status]}
                      </StatusTag>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={
                          mapping.fullName
                            ? rawRows[row.rowIndex - 1]?.[mapping.fullName] ?? ""
                            : row.mapped.fullName
                        }
                        onChange={(e) =>
                          handleInlineEdit(row.rowIndex, "fullName", e.target.value)
                        }
                        className="h-7 w-36 rounded border border-border bg-surface px-2 text-xs text-foreground"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={
                          mapping.phone
                            ? rawRows[row.rowIndex - 1]?.[mapping.phone] ?? ""
                            : row.mapped.phone
                        }
                        onChange={(e) =>
                          handleInlineEdit(row.rowIndex, "phone", e.target.value)
                        }
                        className="h-7 w-28 rounded border border-border bg-surface px-2 font-mono text-xs text-foreground"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={
                          mapping.roomNumber
                            ? rawRows[row.rowIndex - 1]?.[mapping.roomNumber] ?? ""
                            : row.mapped.roomNumber
                        }
                        onChange={(e) =>
                          handleInlineEdit(
                            row.rowIndex,
                            "roomNumber",
                            e.target.value,
                          )
                        }
                        className="h-7 w-16 rounded border border-border bg-surface px-2 font-mono text-xs text-foreground"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={
                          mapping.bedLabel
                            ? rawRows[row.rowIndex - 1]?.[mapping.bedLabel] ?? ""
                            : row.mapped.bedLabel
                        }
                        onChange={(e) =>
                          handleInlineEdit(row.rowIndex, "bedLabel", e.target.value)
                        }
                        className="h-7 w-20 rounded border border-border bg-surface px-2 font-mono text-xs text-foreground"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={
                          mapping.joiningDate
                            ? rawRows[row.rowIndex - 1]?.[mapping.joiningDate] ??
                              ""
                            : row.mapped.joiningDate
                        }
                        onChange={(e) =>
                          handleInlineEdit(
                            row.rowIndex,
                            "joiningDate",
                            e.target.value,
                          )
                        }
                        className="h-7 w-24 rounded border border-border bg-surface px-2 font-mono text-xs text-foreground"
                      />
                    </td>
                    <td className="px-3 py-2 text-[11px] text-muted-foreground">
                      {row.errors.length === 0 && !row.duplicateWarning ? (
                        <span className="text-success">Ready</span>
                      ) : (
                        <div className="space-y-0.5">
                          {row.errors.map((err, i) => (
                            <p key={i} className="text-error">
                              {err.field}: {err.message}
                            </p>
                          ))}
                          {row.duplicateWarning ? (
                            <p className="text-warning">
                              {row.duplicateWarning}
                            </p>
                          ) : null}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4">
            <label className="inline-flex items-center gap-2 text-xs text-foreground">
              <input
                type="checkbox"
                checked={includeDuplicates}
                onChange={(e) => setIncludeDuplicates(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-border"
              />
              Also import flagged possible duplicates (never overwrites existing records)
            </label>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setStep(4)}>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={rowsToImport.length === 0}
                onClick={() => setStep(6)}
              >
                Continue to Confirm ({rowsToImport.length})
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Step 6: Confirm Import */}
      {step === 6 ? (
        <SurfaceCard className="space-y-5 bg-surface p-6">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              6. Confirm Bulk Import
            </h2>
            <p className="text-xs text-muted-foreground">
              Review the final summary. This creates tenant records in temporary in-memory demo state, marks assigned beds Occupied, and never creates automatic rent dues.
            </p>
          </div>

          {commitError ? (
            <div
              role="alert"
              className="rounded-lg border border-error-border bg-error-subtle px-4 py-3 text-xs text-error"
            >
              {commitError}
            </div>
          ) : null}

          <dl className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface-muted/40 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs text-muted-foreground">Customer</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {selectedCustomer?.businessName ?? customerId}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Property</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {selectedProperty?.name ?? propertyId}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Rows to Import</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold text-success tabular-nums">
                {rowsToImport.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Excluded Rows</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold text-muted-foreground tabular-nums">
                {validatedRows.length - rowsToImport.length}
              </dd>
            </div>
          </dl>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button variant="outline" size="sm" onClick={() => setStep(5)}>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Preview
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleCommitImport}
            >
              Import {rowsToImport.length} Tenant(s)
            </Button>
          </div>
        </SurfaceCard>
      ) : null}

      {/* Step 7: Import Results */}
      {step === 7 && completedJob ? (
        <SurfaceCard className="space-y-6 bg-surface p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-6 w-6 shrink-0 text-success"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Import Completed ({completedJob.id})
              </h2>
              <p className="text-xs text-muted-foreground">
                File <strong>{completedJob.fileName}</strong> processed into{" "}
                <strong>{selectedProperty?.name}</strong>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Total Processed", value: completedJob.totalProcessed },
              { label: "Successfully Imported", value: completedJob.importedCount },
              { label: "Skipped Duplicates", value: completedJob.skippedCount },
              { label: "Failed Validation", value: completedJob.failedCount },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-foreground tabular-nums">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadResultsReport}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Import Report CSV
            </Button>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/tenants?property=${completedJob.propertyId}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-medium text-brand-foreground transition-colors hover:bg-brand-hover"
              >
                View Imported Tenants
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/tenants"
                className="inline-flex h-8 items-center rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                Return to Tenants
              </Link>
            </div>
          </div>
        </SurfaceCard>
      ) : null}
    </div>
  );

  return embedded ? content : <PageContainer className="space-y-6">{content}</PageContainer>;
}
