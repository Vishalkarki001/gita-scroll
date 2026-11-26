import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn/ui class-name helper (clsx + tailwind-merge in one). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
