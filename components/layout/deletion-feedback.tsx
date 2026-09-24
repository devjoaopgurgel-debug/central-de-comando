"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { Alert } from "@/components/ui/alert";

const STORAGE_KEY = "nexo:deletion-feedback";

export function DeletionFeedback() {
  const pathname = usePathname();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return;

    window.sessionStorage.removeItem(STORAGE_KEY);
    const frame = window.requestAnimationFrame(() => setMessage(stored));
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [message]);

  if (!message) return null;

  return <div className="fixed right-4 bottom-4 z-50 w-[min(24rem,calc(100vw-2rem))] shadow-low"><Alert title="Item excluído." tone="healthy">{message}</Alert></div>;
}
