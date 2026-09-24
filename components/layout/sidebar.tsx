"use client";

import { ChevronDown, LogOut, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { navigationGroups } from "@/components/layout/navigation";
import { logoutAction } from "@/modules/auth/application/logout";
import { cn } from "@/utils/cn";
import type { UserRole } from "@/modules/auth/domain/user-profile";

type SidebarProps = {
  onClose: () => void;
  open: boolean;
  profile: { displayName: string | null; email: string; role: UserRole } | null;
};

export function Sidebar({ onClose, open, profile }: SidebarProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const currentSectionIsMore = navigationGroups.some(
    (group) =>
      group.collapsible &&
      group.items.some((item) => item.href && pathname.startsWith(item.href)),
  );
  const isMoreOpen = moreOpen || currentSectionIsMore;

  return (
    <>
      <button
        aria-label="Fechar menu"
        className={cn(
          "fixed inset-0 z-40 bg-black/35 transition-opacity lg:hidden",
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        type="button"
      />
      <aside
        aria-label="Navegação principal"
        className={cn(
          "bg-sidebar fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col text-white transition-transform duration-200 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        id="primary-navigation"
      >
        <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-white/10 px-4">
          <Link
            className="rounded-control flex min-w-0 items-center gap-2.5"
            href="/"
            onClick={onClose}
          >
            <span className="rounded-control bg-accent grid size-8 shrink-0 place-items-center text-xs font-extrabold tracking-tight text-white">
              RC
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold">
                NEXO
              </span>
              <span className="text-sidebar-muted block text-[10px]">
                Rede Rubens
              </span>
            </span>
          </Link>
          <button
            aria-label="Fechar navegação"
            className="rounded-control text-sidebar-muted grid size-8 place-items-center hover:bg-white/8 hover:text-white lg:hidden"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <div className="grid gap-5">
            {navigationGroups.map((group) => (
              <section aria-label={group.label} key={group.label}>
                {group.collapsible ? (
                  <button
                    aria-controls="more-navigation"
                    aria-expanded={isMoreOpen}
                    className="text-sidebar-subtle mb-2 flex min-h-8 w-full items-center justify-between rounded-control px-2 text-left text-[9px] font-extrabold tracking-[0.16em] uppercase hover:bg-white/6 hover:text-white"
                    onClick={() => setMoreOpen((value) => !value)}
                    type="button"
                  >
                    {group.label}
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "size-3 transition-transform",
                        isMoreOpen && "rotate-180",
                      )}
                    />
                  </button>
                ) : (
                  <p className="text-sidebar-subtle mb-2 px-2 text-[9px] font-extrabold tracking-[0.16em] uppercase">
                    {group.label}
                  </p>
                )}
                <ul
                  className={cn("grid gap-0.5", group.collapsible && !isMoreOpen && "hidden")}
                  id={group.collapsible ? "more-navigation" : undefined}
                >
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isCurrent =
                      item.status === "available" && item.href
                        ? item.href === "/"
                          ? pathname === "/"
                          : pathname.startsWith(item.href)
                        : false;

                    if (item.status === "soon") {
                      return (
                        <li key={item.label}>
                          <span
                            aria-disabled="true"
                            className="text-sidebar-muted/65 flex min-h-9 cursor-not-allowed items-center gap-3 px-2.5 py-2 text-[13px] font-medium"
                          >
                            <Icon
                              aria-hidden="true"
                              className="text-sidebar-subtle size-4"
                              strokeWidth={1.8}
                            />
                            <span className="flex-1">{item.label}</span>
                            <span className="border-sidebar-muted/25 text-sidebar-muted rounded-full border px-1.5 py-0.5 text-[8px] font-bold tracking-[0.06em] uppercase">
                              Em breve
                            </span>
                          </span>
                        </li>
                      );
                    }

                    return (
                      <li key={item.href}>
                        <Link
                          aria-current={isCurrent ? "page" : undefined}
                          className={cn(
                            "group rounded-r-control relative flex min-h-9 items-center gap-3 px-2.5 py-2 text-[13px] font-medium transition-colors",
                            isCurrent
                              ? "bg-accent/15 before:bg-accent text-white before:absolute before:inset-y-1 before:left-0 before:w-0.5 before:rounded-full"
                              : "text-sidebar-muted hover:bg-white/6 hover:text-white",
                          )}
                          href={item.href!}
                          onClick={onClose}
                        >
                          <Icon
                            aria-hidden="true"
                            className={cn(
                              "size-4",
                              isCurrent
                                ? "text-accent-light"
                                : "text-sidebar-subtle group-hover:text-white",
                            )}
                            strokeWidth={1.8}
                          />
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link className="rounded-control hover:bg-white/8 flex items-center gap-2.5 px-2.5 py-2" href="/perfil" onClick={onClose}>
            <span className="text-sidebar bg-accent-light grid size-8 place-items-center rounded-full text-[10px] font-extrabold">
              {(profile?.displayName || profile?.email || "N").slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold">
                {profile?.displayName || profile?.email || "Meu perfil"}
              </span>
              <span className="text-sidebar-subtle block text-[9px]">
                <span className="inline-flex items-center gap-1"><UserRound className="size-2.5" />Meu perfil</span>
              </span>
            </span>
          </Link>
          <form action={logoutAction}>
            <button
              className="text-sidebar-muted rounded-control mt-1 inline-flex min-h-9 w-full items-center gap-2 px-2.5 text-xs font-semibold transition-colors hover:bg-white/8 hover:text-white"
              type="submit"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Sair
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
