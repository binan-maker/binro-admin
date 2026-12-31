import { cn } from "@/lib";

interface SectionHeadingProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
}

export function SectionHeading({
  title,
  description,
  action,
  className,
  as = "h2",
}: SectionHeadingProps) {
  const HeadingTag = as;
  const titleClasses =
    as === "h1"
      ? "text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]"
      : as === "h2"
        ? "text-base font-semibold tracking-tight text-foreground"
        : "text-sm font-semibold tracking-tight text-foreground";

  return (
    <div
      className={cn(
        "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0 space-y-0.5">
        <HeadingTag className={titleClasses}>{title}</HeadingTag>
        {description ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  );
}
