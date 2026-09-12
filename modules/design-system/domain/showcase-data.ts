import type { StatusTone } from "@/components/ui/status-badge";

export type ShowcaseUnit = {
  code: string;
  manager: string;
  name: string;
  performance: string;
  region: string;
  status: StatusTone;
  statusLabel: string;
  trend: "down" | "flat" | "up";
};

export const SHOWCASE_UNITS: ShowcaseUnit[] = [
  {
    code: "UND-03",
    manager: "Mariana Costa",
    name: "Aldeota",
    performance: "104,8%",
    region: "Fortaleza",
    status: "healthy",
    statusLabel: "Saudável",
    trend: "up",
  },
  {
    code: "UND-11",
    manager: "Carlos Lima",
    name: "Meireles",
    performance: "98,2%",
    region: "Fortaleza",
    status: "information",
    statusLabel: "Estável",
    trend: "flat",
  },
  {
    code: "UND-07",
    manager: "Daniela Alves",
    name: "Parangaba",
    performance: "91,4%",
    region: "Fortaleza",
    status: "attention",
    statusLabel: "Atenção",
    trend: "down",
  },
  {
    code: "UND-15",
    manager: "Rafael Nunes",
    name: "Eusébio",
    performance: "86,7%",
    region: "Metropolitana",
    status: "critical",
    statusLabel: "Crítico",
    trend: "down",
  },
  {
    code: "UND-09",
    manager: "Luana Prado",
    name: "Maracanaú",
    performance: "96,5%",
    region: "Metropolitana",
    status: "neutral",
    statusLabel: "Sem leitura",
    trend: "flat",
  },
];
