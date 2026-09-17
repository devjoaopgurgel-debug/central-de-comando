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
    className: "border-attention/25 bg-attention-soft text-attention-ink",
    icon: AlertTriangle,
  },
  critical: {
    className: "border-critical/25 bg-critical-soft text-critical-ink",
    icon: CircleX,
  },
  healthy: {
    className: "border-healthy/25 bg-healthy-soft text-healthy-ink",
    icon: CircleCheck,
  },
  information: {
    className: "border-information/25 bg-information-soft text-information-ink",
    icon: Info,
  },
  neutral: {
    className: "border-line bg-surface-muted text-ink-muted",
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
