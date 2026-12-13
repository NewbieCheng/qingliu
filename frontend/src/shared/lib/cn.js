import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn 风格类名合并：条件类 + 后写覆盖先写。 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
