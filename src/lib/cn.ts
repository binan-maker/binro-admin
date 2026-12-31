/**
 * Lightweight class name helper that filters out falsy entries.
 */
export function cn(
  ...values: Array<string | false | null | undefined>
): string {
  return values.filter(Boolean).join(" ");
}
