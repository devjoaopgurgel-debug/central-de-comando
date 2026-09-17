"use client";

import { CircleHelp, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { getNavigationContext } from "@/components/layout/navigation";

type TopbarProps = {
  menuOpen: boolean;
  onMenuClick: () => void;
};

export function Topbar({ menuOpen, onMenuClick }: TopbarProps) {
  const pathname = usePathname();
  const context = getNavigationContext(pathname);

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
          <p className="text-ink text-xs font-bold">{context.title}</p>
          <p className="text-ink-muted hidden text-[10px] sm:block">
            {context.area}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          aria-label="Abrir tutorial"
          className="rounded-control text-ink-muted hover:bg-surface-muted hover:text-primary inline-flex min-h-9 items-center gap-2 px-2.5 text-xs font-bold"
          href="/tutorial"
        >
          <CircleHelp aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Tutorial</span>
        </Link>
        <div className="hidden items-center gap-2 sm:flex">
          <span className="text-ink bg-accent-light grid size-8 place-items-center rounded-full text-[10px] font-extrabold">
            RR
          </span>
          <span className="text-xs font-semibold">Rubens</span>
        </div>
      </div>
    </header>
  );
}
