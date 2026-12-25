import { clsx, type ClassValue } from "clsx";

/**
 * Joins class names. Nothing is merged: two Tailwind classes that set the same property both stay,
 * and the order of the stylesheet decides. A component leaves out of its own classes what its
 * callers set. The merge library weighed 8 KB on every page, and one caller needed it.
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
