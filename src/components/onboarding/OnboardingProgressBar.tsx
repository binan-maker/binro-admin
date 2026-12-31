"use client";

import { Check, CircleDot } from "lucide-react";
import { cn } from "@/lib";
import type { OnboardingProgress, OnboardingStage } from "@/types";

export function OnboardingProgressBar({
  percentage,
  compact = false,
}: {
  percentage: number;
  compact?: boolean;
}) {
  const safePct = Math.max(0, Math.min(100, percentage));
  return (
    <div
      className={cn(
        "flex items-center gap-2",
        compact ? "min-w-[112px]" : "w-full",
      )}
    >
      <div
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"
        role="progressbar"
        aria-valuenow={safePct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            safePct === 100 ? "bg-success" : "bg-brand",
          )}
          style={{ width: `${safePct}%` }}
        />
      </div>
      <span className="shrink-0 font-mono text-xs font-medium text-foreground tabular-nums">
        {safePct}%
      </span>
    </div>
  );
}

export function OnboardingStageTracker({
  progress,
  activeStage,
  onSelectStage,
}: {
  progress: OnboardingProgress;
  activeStage?: OnboardingStage;
  onSelectStage?: (stage: OnboardingStage) => void;
}) {
  return (
    <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
      {progress.stages.map((stage, idx) => {
        const isCurrent = activeStage
          ? activeStage === stage.key
          : progress.currentStage === stage.key && !stage.completed;
        const Wrapper = onSelectStage ? "button" : "div";

        return (
          <li key={stage.key}>
            <Wrapper
              {...(onSelectStage
                ? { type: "button" as const, onClick: () => onSelectStage(stage.key) }
                : {})}
              className={cn(
                "flex h-full w-full flex-col justify-between rounded-xl border p-3.5 text-left transition-colors",
                stage.completed
                  ? "border-success-border bg-success-subtle/40"
                  : isCurrent
                    ? "border-brand bg-brand-subtle/40"
                    : "border-border bg-surface",
                onSelectStage && "hover:border-border-strong cursor-pointer",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-muted-foreground">
                  {idx + 1}. {stage.weight}%
                </span>
                {stage.completed ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success text-white">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : isCurrent ? (
                  <CircleDot
                    className="h-4 w-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-full border border-border-strong bg-surface" />
                )}
              </div>

              <div className="mt-2.5 space-y-0.5">
                <p
                  className={cn(
                    "text-xs font-semibold",
                    stage.completed
                      ? "text-success"
                      : isCurrent
                        ? "text-brand"
                        : "text-foreground",
                  )}
                >
                  {stage.label}
                </p>
                <p className="text-[11px] leading-snug text-muted-foreground">
                  {stage.detail}
                </p>
              </div>
            </Wrapper>
          </li>
        );
      })}
    </ol>
  );
}
