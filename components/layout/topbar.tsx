"use client";

import { LogOut, Menu } from "lucide-react";
import { usePathname } from "next/navigation";

import { logoutAction } from "@/modules/auth/application/logout";

type TopbarProps = {
  menuOpen: boolean;
  onMenuClick: () => void;
};

function getPageTitle(pathname: string) {
  if (pathname === "/unidades/nova") return "Nova unidade";
  if (pathname.endsWith("/editar")) return "Editar unidade";
  if (pathname.startsWith("/unidades/")) return "Detalhes da unidade";
  if (pathname === "/unidades") return "Unidades";
  if (pathname === "/design-system") return "Sistema visual";
  return "Visão geral";
}

export function Topbar({ menuOpen, onMenuClick }: TopbarProps) {
  const pathname = usePathname();

  return (
    <header className="border-line bg-surface/95 sticky top-0 z-30 flex h-[60px] items-center justify-between border-b px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          aria-label="Abrir navegação"
          className="rounded-control text-ink-muted hover:bg-surface-muted hover:text-ink grid size-9 place-items-center lg:hidden"
          onClick={onMenuClick}
          type="button"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
        <div>
          <p className="text-ink text-xs font-bold">{getPageTitle(pathname)}</p>
          <p className="text-ink-muted hidden text-[10px] sm:block">
            Central de Comando
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="mr-1 hidden items-center gap-2 sm:flex">
          <span className="text-ink grid size-8 place-items-center rounded-full bg-[#ded3bd] text-[10px] font-extrabold">
            AU
          </span>
          <span className="text-xs font-semibold">Acesso interno</span>
        </div>
        <div className="bg-line hidden h-6 w-px sm:block" />
        <form action={logoutAction}>
          <button
            aria-label="Sair da Central de Comando"
            className="rounded-control text-ink-muted hover:bg-surface-muted hover:text-ink inline-flex min-h-9 items-center gap-2 px-2.5 text-xs font-semibold"
            type="submit"
          >
            <LogOut aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </form>
      </div>
    </header>
  );
}
