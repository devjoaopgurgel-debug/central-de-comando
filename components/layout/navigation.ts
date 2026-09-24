import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  CalendarDays,
  Gauge,
  HelpCircle,
  Import,
  FileText,
  ListTodo,
  Medal,
} from "lucide-react";

export type NavigationItem = {
  href?: string;
  icon: LucideIcon;
  label: string;
  status: "available" | "soon";
};

export type NavigationGroup = {
  collapsible?: boolean;
  items: readonly NavigationItem[];
  label: string;
};

export const navigationGroups: readonly NavigationGroup[] = [
  {
    label: "Visão geral",
    items: [
      {
        href: "/",
        icon: Gauge,
        label: "Início",
        status: "available",
      },
    ],
  },
  {
    label: "Comercial",
    items: [
      {
        href: "/importacoes",
        icon: Import,
        label: "Importações",
        status: "available",
      },
      {
        href: "/indicadores",
        icon: BarChart3,
        label: "Indicadores",
        status: "available",
      },
      { href: "/ranking", icon: Medal, label: "Ranking", status: "available" },
    ],
  },
  {
    label: "Operação",
    items: [
      { href: "/acoes", icon: ListTodo, label: "Ações", status: "available" },
      {
        href: "/auditorias",
        icon: ClipboardCheck,
        label: "Auditorias",
        status: "available",
      },
      {
        href: "/agenda",
        icon: CalendarDays,
        label: "Agenda",
        status: "available",
      },
    ],
  },
  {
    label: "Rede",
    items: [
      {
        href: "/unidades",
        icon: Building2,
        label: "Unidades",
        status: "available",
      },
    ],
  },
  {
    collapsible: true,
    label: "Mais e administração",
    items: [
      {
        href: "/checklists",
        icon: ClipboardCheck,
        label: "Checklists",
        status: "available",
      },
      {
        href: "/visitas",
        icon: CalendarDays,
        label: "Visitas",
        status: "available",
      },
      {
        href: "/manutencoes",
        icon: Building2,
        label: "Manutenção",
        status: "available",
      },
      {
        href: "/documentos",
        icon: FileText,
        label: "Documentos",
        status: "available",
      },
      {
        href: "/fornecedores",
        icon: Building2,
        label: "Fornecedores",
        status: "available",
      },
      {
        href: "/cadastros",
        icon: ListTodo,
        label: "Cadastros gerais",
        status: "available",
      },
      {
        href: "/historico",
        icon: FileText,
        label: "Histórico",
        status: "available",
      },
    ],
  },
  {
    label: "Ajuda",
    items: [
      {
        href: "/tutorial",
        icon: HelpCircle,
        label: "Tutorial",
        status: "available",
      },
    ],
  },
] as const;

export function getNavigationContext(pathname: string) {
  if (pathname === "/perfil/usuarios") return { area: "Conta", title: "Gestão de usuários" };
  if (pathname === "/perfil") return { area: "Conta", title: "Meu perfil" };
  if (pathname === "/historico") return { area: "Mais e administração", title: "Histórico" };
  if (pathname === "/tutorial") return { area: "Ajuda", title: "Tutorial" };
  if (pathname === "/cadastros")
    return { area: "Rede", title: "Cadastros gerais" };
  if (pathname === "/fornecedores/novo")
    return { area: "Rede", title: "Novo fornecedor" };
  if (pathname.endsWith("/editar") && pathname.startsWith("/fornecedores/"))
    return { area: "Rede", title: "Editar fornecedor" };
  if (pathname.startsWith("/fornecedores/"))
    return { area: "Rede", title: "Detalhes do fornecedor" };
  if (pathname === "/fornecedores")
    return { area: "Rede", title: "Fornecedores" };
  if (pathname === "/documentos/novo")
    return { area: "Rede", title: "Adicionar documento" };
  if (pathname.endsWith("/editar") && pathname.startsWith("/documentos/"))
    return { area: "Rede", title: "Editar documento" };
  if (pathname.startsWith("/documentos/"))
    return { area: "Rede", title: "Detalhes do documento" };
  if (pathname === "/documentos") return { area: "Rede", title: "Documentos" };
  if (pathname === "/auditorias/nova")
    return { area: "Operação", title: "Nova auditoria" };
  if (pathname.startsWith("/auditorias/"))
    return { area: "Operação", title: "Detalhes da auditoria" };
  if (pathname === "/auditorias")
    return { area: "Operação", title: "Auditorias" };
  if (pathname === "/agenda") return { area: "Operação", title: "Agenda" };
  if (pathname === "/visitas/nova")
    return { area: "Operação", title: "Agendar visita" };
  if (pathname.endsWith("/editar") && pathname.startsWith("/visitas/"))
    return { area: "Operação", title: "Editar visita" };
  if (pathname.startsWith("/visitas/"))
    return { area: "Operação", title: "Detalhes da visita" };
  if (pathname === "/visitas") return { area: "Operação", title: "Visitas" };
  if (pathname === "/manutencoes/nova")
    return { area: "Operação", title: "Nova ocorrência" };
  if (pathname.endsWith("/editar") && pathname.startsWith("/manutencoes/"))
    return { area: "Operação", title: "Editar ocorrência" };
  if (pathname.startsWith("/manutencoes/"))
    return { area: "Operação", title: "Detalhes da manutenção" };
  if (pathname === "/manutencoes")
    return { area: "Operação", title: "Manutenção" };
  if (pathname === "/checklists/novo")
    return { area: "Operação", title: "Novo checklist" };
  if (pathname.startsWith("/checklists/"))
    return { area: "Operação", title: "Checklist" };
  if (pathname === "/checklists")
    return { area: "Operação", title: "Checklists" };
  if (pathname === "/acoes/nova")
    return { area: "Operação", title: "Nova ação" };
  if (pathname.endsWith("/editar") && pathname.startsWith("/acoes/"))
    return { area: "Operação", title: "Editar ação" };
  if (pathname.startsWith("/acoes/"))
    return { area: "Operação", title: "Detalhes da ação" };
  if (pathname === "/acoes") return { area: "Operação", title: "Ações" };
  if (pathname === "/unidades/nova") {
    return { area: "Rede", title: "Nova unidade" };
  }

  if (pathname.endsWith("/editar")) {
    return { area: "Rede", title: "Editar unidade" };
  }

  if (pathname.startsWith("/unidades/")) {
    return { area: "Rede", title: "Detalhes da unidade" };
  }

  if (pathname === "/unidades") {
    return { area: "Rede", title: "Unidades" };
  }

  if (pathname === "/importacoes/nova") {
    return { area: "Comercial", title: "Nova importação" };
  }

  if (pathname.startsWith("/importacoes/")) {
    return { area: "Comercial", title: "Detalhes da importação" };
  }

  if (pathname === "/importacoes") {
    return { area: "Comercial", title: "Importações" };
  }
  if (pathname === "/indicadores")
    return { area: "Comercial", title: "Indicadores comerciais" };
  if (pathname === "/ranking")
    return { area: "Comercial", title: "Ranking de unidades" };

  if (pathname === "/design-system") {
    return { area: "Configuração interna", title: "Sistema visual" };
  }

  return { area: "Visão geral", title: "Início" };
}
