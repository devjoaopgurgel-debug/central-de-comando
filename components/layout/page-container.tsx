import type { HTMLAttributes } from "react";

import { cn } from "@/utils/cn";

type PageContainerProps = HTMLAttributes<HTMLElement> & {
  size?: "default" | "form" | "wide";
};

const sizeClasses = {
  default: "max-w-[1440px]",
  form: "max-w-[980px]",
  wide: "max-w-[1600px]",
} as const;

export function PageContainer({
  children,
  className,
  size = "default",
  ...props
}: PageContainerProps) {
  return (
    <main
      className={cn(
        "mx-auto w-full px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10",
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {children}
    </main>
  );
}
