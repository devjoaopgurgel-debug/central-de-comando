import {
  AlertTriangle,
  CircleCheck,
  CircleX,
  Info,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import type { StatusTone } from "@/components/ui/status-badge";
import { cn } from "@/utils/cn";

type AlertProps = {
  children: ReactNode;
  title: string;
  tone?: Exclude<StatusTone, "neutral">;
};

const alertStyles: Record<
  Exclude<StatusTone, "neutral">,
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
};

export function Alert({ children, title, tone = "information" }: AlertProps) {
  const { className, icon: Icon } = alertStyles[tone];

  return (
    <div
      className={cn(
        "rounded-panel flex gap-3 border px-4 py-3.5 text-sm",
        className,
      )}
      role={tone === "critical" ? "alert" : "status"}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div>
        <p className="font-bold">{title}</p>
        <div className="mt-0.5 text-xs leading-5 opacity-85">{children}</div>
      </div>
    </div>
  );
}
