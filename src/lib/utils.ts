import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge Tailwind CSS classes using clsx and tailwind-merge.
 * This ensures that conditional classes are handled correctly and Tailwind
 * conflicts are resolved in favor of the last defined class.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
