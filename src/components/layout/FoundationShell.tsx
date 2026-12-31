import { APP_CONFIG } from "@/constants";
import { BrandMark } from "@/components/shared";
import { StatusTag } from "@/components/ui";

interface FoundationShellProps {
  children: React.ReactNode;
}

/**
 * Minimal Stage 1 wrapper for the project foundation view.
 * Will be expanded into the full navigation shell in Stage 2.
 */
export function FoundationShell({ children }: FoundationShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandMark />
          <StatusTag variant="accent">{APP_CONFIG.stage}</StatusTag>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {children}
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>{APP_CONFIG.name}</span>
          <span>Next: {APP_CONFIG.nextStage}</span>
        </div>
      </footer>
    </div>
  );
}
