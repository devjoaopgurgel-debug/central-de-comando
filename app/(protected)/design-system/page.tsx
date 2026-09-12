import type { Metadata } from "next";

import { DesignSystemShowcase } from "@/modules/design-system/ui/design-system-showcase";

export const metadata: Metadata = { title: "Sistema visual" };

export default function DesignSystemPage() {
  return <DesignSystemShowcase />;
}
