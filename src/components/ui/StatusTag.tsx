import { cn } from "@/lib";

export type StatusTagVariant =
  | "neutral"
  | "brand"
  | "accent"
  | "success"
  | "warning"
  | "error";

interface StatusTagProps {
  children: React.ReactNode;
  variant?: StatusTagVariant;
  className?: string;
}

const variantClasses: Record<StatusTagVariant, string> = {
  neutral: "border-border bg-surface-muted text-muted-foreground",
  brand: "border-brand-border bg-brand-subtle text-brand",
  accent: "border-brand-border bg-brand-subtle text-brand",
  success: "border-success-border bg-success-subtle text-success",
  warning: "border-warning-border bg-warning-subtle text-warning",
  error: "border-error-border bg-error-subtle text-error",
};

export function StatusTag({
  children,
  variant = "neutral",
  className,
}: StatusTagProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium tracking-tight",
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
