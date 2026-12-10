import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind classes; later classes win (same helper Aceternity/shadcn components expect). */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
