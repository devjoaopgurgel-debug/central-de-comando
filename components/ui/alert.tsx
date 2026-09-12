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
    className: "border-[#dfc69e] bg-[#f7ead6] text-[#704714]",
    icon: AlertTriangle,
  },
  critical: {
    className: "border-[#dfb5af] bg-[#f7e5e2] text-[#83372e]",
    icon: CircleX,
  },
  healthy: {
    className: "border-[#b7d1c2] bg-[#e5efe9] text-[#28553f]",
    icon: CircleCheck,
  },
  information: {
    className: "border-[#bad0d6] bg-[#e4eef0] text-[#315660]",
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
