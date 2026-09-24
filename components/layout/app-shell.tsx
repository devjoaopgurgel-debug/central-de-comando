"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { DeletionFeedback } from "@/components/layout/deletion-feedback";
import type { UserRole } from "@/modules/auth/domain/user-profile";

type ShellProfile = { displayName: string | null; email: string; role: UserRole } | null;

export function AppShell({ children, profile }: { children: ReactNode; profile: ShellProfile }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [sidebarOpen]);

  return (
    <div className="bg-canvas min-h-screen">
      <Sidebar onClose={() => setSidebarOpen(false)} open={sidebarOpen} profile={profile} />
      <DeletionFeedback />
      <div className="min-w-0 lg:pl-[260px]">
        <Topbar
          menuOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
          profile={profile}
        />
        {children}
      </div>
    </div>
  );
}
