"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui";

interface SettingsSectionHeaderProps {
  title: string;
  description: string;
  onRestoreDefaults?: () => void;
  canEdit?: boolean;
  action?: React.ReactNode;
}

export function SettingsSectionHeader({
  title,
  description,
  onRestoreDefaults,
  canEdit = true,
  action,
}: SettingsSectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-1">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {action}
        {onRestoreDefaults && canEdit ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRestoreDefaults}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restore Defaults</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
