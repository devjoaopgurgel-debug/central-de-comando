"use client";

import { Building2, Gauge, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/utils/cn";

type SidebarProps = {
  onClose: () => void;
  open: boolean;
};

const navigation = [
  { href: "/", icon: Gauge, label: "Visão geral" },
  { href: "/unidades", icon: Building2, label: "Unidades" },
] as const;

export function Sidebar({ onClose, open }: SidebarProps) {
  const pathname = usePathname();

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
          "bg-sidebar fixed inset-y-0 left-0 z-50 flex w-[244px] flex-col text-white transition-transform duration-200 lg:translate-x-0",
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
            <span className="rounded-control bg-primary grid size-8 shrink-0 place-items-center text-xs font-extrabold tracking-tight text-white">
              RC
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold">
                Central de Comando
              </span>
              <span className="text-sidebar-muted block text-[10px]">
                Gestão de unidades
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
          <p className="mb-2 px-2 text-[9px] font-extrabold tracking-[0.16em] text-[#7e8981] uppercase">
            Comando
          </p>
          <ul className="grid gap-0.5">
            {navigation.map(({ href, icon: Icon, label }) => {
              const isCurrent =
                href === "/" ? pathname === "/" : pathname.startsWith(href);

              return (
                <li key={href}>
                  <Link
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(
                      "group rounded-control flex items-center gap-3 px-2.5 py-2 text-[13px] font-medium transition-colors",
                      isCurrent
                        ? "bg-white/10 text-white"
                        : "text-sidebar-muted hover:bg-white/6 hover:text-white",
                    )}
                    href={href}
                    onClick={onClose}
                  >
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "size-4",
                        isCurrent
                          ? "text-[#86b7a4]"
                          : "text-[#758078] group-hover:text-white",
                      )}
                      strokeWidth={1.8}
                    />
                    <span>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-2.5 px-2.5 py-2">
            <span className="text-sidebar grid size-8 place-items-center rounded-full bg-[#d8cbb3] text-[10px] font-extrabold">
              AU
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold">
                Sessão autenticada
              </span>
              <span className="block text-[9px] text-[#7e8981]">
                Acesso interno
              </span>
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
