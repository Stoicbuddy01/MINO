import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility to merge Tailwind CSS classes and remove conflicts
 * Used for shadcn/ui component styling
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
