import type { LucideIcon } from "lucide-react";

export const iconSizes = { xs: 14, sm: 16, md: 20, lg: 24, xl: 32 } as const;
export type IconSize = keyof typeof iconSizes;

export function Icon({ icon: Glyph, size = "md", className }: {
  icon: LucideIcon;
  size?: IconSize;
  className?: string;
}) {
  return <Glyph size={iconSizes[size]} strokeWidth={1.75} className={["ui-icon", className].filter(Boolean).join(" ")} aria-hidden="true" focusable="false" />;
}
