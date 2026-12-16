type ClassValue = string | false | null | undefined;

/**
 * Minimal className joiner. Replace with clsx/tailwind-merge when needed.
 */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
