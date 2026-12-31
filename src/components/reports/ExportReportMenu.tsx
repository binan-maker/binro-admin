"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import type { ReportExportPayload } from "@/types";
import { Button } from "@/components/ui";
import { exportRowsToCsv, exportRowsToXlsx } from "@/lib";

interface ExportReportMenuProps {
  payload: ReportExportPayload;
  onExported?: (message: string) => void;
}

export function ExportReportMenu({ payload, onExported }: ExportReportMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="no-print relative">
      <Button
        variant="primary"
        size="sm"
        className="h-9 px-3.5"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Export
        <ChevronDown className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
      </Button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-border bg-surface p-1.5 shadow-popover"
        >
          <div className="border-b border-border px-3 py-2">
            <p className="text-xs font-semibold text-foreground">
              {payload.sheetName} Export
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {payload.rows.length} filtered row
              {payload.rows.length === 1 ? "" : "s"} included
            </p>
          </div>

          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-muted"
              onClick={() => {
                exportRowsToCsv(payload);
                setOpen(false);
                onExported?.(`Downloaded ${payload.filenameBase}.csv`);
              }}
            >
              <FileText
                className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block font-medium">Export CSV</span>
                <span className="block truncate font-mono text-[11px] text-subtle-foreground">
                  {payload.filenameBase}.csv
                </span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-muted"
              onClick={() => {
                exportRowsToXlsx(payload);
                setOpen(false);
                onExported?.(`Downloaded ${payload.filenameBase}.xlsx`);
              }}
            >
              <FileSpreadsheet
                className="mt-0.5 h-4 w-4 shrink-0 text-success"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block font-medium">Export Excel (.xlsx)</span>
                <span className="block truncate font-mono text-[11px] text-subtle-foreground">
                  {payload.filenameBase}.xlsx
                </span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-muted"
              onClick={() => {
                setOpen(false);
                setTimeout(() => window.print(), 80);
              }}
            >
              <Printer
                className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block font-medium">Print Report</span>
                <span className="block text-[11px] text-subtle-foreground">
                  Clean white printable view
                </span>
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
