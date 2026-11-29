import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's built-in sizes, so it would treat the site's own
 * `text-small` (14px/20px, src/styles.css) as a colour and drop it next to e.g. `text-navy`.
 * Registering it as a font size keeps both.
 */
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["small"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
