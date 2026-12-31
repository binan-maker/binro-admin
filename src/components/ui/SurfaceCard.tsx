import { cn } from "@/lib";

interface SurfaceCardProps {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}

export function SurfaceCard({
  children,
  className,
  padded = true,
}: SurfaceCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface shadow-[var(--shadow-subtle)]",
        padded && "p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}
