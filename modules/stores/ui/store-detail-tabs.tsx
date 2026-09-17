"use client";

import {
  Children,
  isValidElement,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

const tabs = [
  { id: "summary", label: "Resumo" },
  { id: "commercial", label: "Comercial" },
  { id: "actions", label: "Ações" },
  { id: "audits", label: "Auditorias" },
  { id: "visits", label: "Visitas" },
  { id: "maintenance", label: "Manutenção" },
  { id: "documents", label: "Documentos" },
] as const;

type TabId = (typeof tabs)[number]["id"];
type TabPanel = ReactElement<{ "data-tab": TabId }>;

function isTabPanel(child: ReactNode): child is TabPanel {
  if (!isValidElement(child)) return false;
  const tab = (child as ReactElement<{ "data-tab"?: unknown }>).props[
    "data-tab"
  ];
  return typeof tab === "string" && tabs.some((item) => item.id === tab);
}

export function StoreDetailTabs({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<TabId>("summary");
  const panels = useMemo(
    () => Children.toArray(children).filter(isTabPanel),
    [children],
  );
  const activePanel = panels.find(
    (panel) => panel.props["data-tab"] === active,
  );

  return (
    <section className="mt-7" aria-label="Áreas da unidade">
      <div className="border-line overflow-x-auto border-b">
        <div className="flex min-w-max gap-1 pb-2" role="tablist">
          {tabs.map((tab) => (
            <button
              aria-controls={`store-panel-${tab.id}`}
              aria-selected={active === tab.id}
              className={`rounded-control min-h-10 px-3 text-sm font-bold transition-colors duration-200 ${active === tab.id ? "bg-accent-soft text-primary" : "text-ink-muted hover:bg-surface-muted hover:text-ink"}`}
              id={`store-tab-${tab.id}`}
              key={tab.id}
              onClick={() => setActive(tab.id)}
              role="tab"
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      {activePanel ? (
        <div
          aria-labelledby={`store-tab-${active}`}
          className="store-tab-panel"
          id={`store-panel-${active}`}
          role="tabpanel"
        >
          {activePanel}
        </div>
      ) : null}
    </section>
  );
}
