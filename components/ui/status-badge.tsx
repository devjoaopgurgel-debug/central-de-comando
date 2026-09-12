import {
  AlertTriangle,
  CircleCheck,
  CircleDot,
  CircleX,
  Info,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/utils/cn";

export type StatusTone =
  "attention" | "critical" | "healthy" | "information" | "neutral";

type StatusBadgeProps = {
  label: string;
  tone: StatusTone;
};

const statusStyles: Record<
  StatusTone,
  { className: string; icon: LucideIcon }
> = {
  attention: {
    className: "border-[#e4cda9] bg-[#f8eddb] text-[#7d4e12]",
    icon: AlertTriangle,
  },
  critical: {
    className: "border-[#e5beb8] bg-[#f8e8e5] text-[#8f3c32]",
    icon: CircleX,
  },
  healthy: {
    className: "border-[#bdd7c8] bg-[#e7f1eb] text-[#275b42]",
    icon: CircleCheck,
  },
  information: {
    className: "border-[#bfd4da] bg-[#e6eff1] text-[#315b65]",
    icon: Info,
  },
  neutral: {
    className: "border-line bg-surface-muted text-[#5f625d]",
    icon: CircleDot,
  },
};

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  const { className, icon: Icon } = statusStyles[tone];

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] leading-none font-bold whitespace-nowrap",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3" strokeWidth={2.2} />
      {label}
    </span>
  );
}
