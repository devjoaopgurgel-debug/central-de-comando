"use client";

import { Download, FilterX, Plus, RotateCcw, Search } from "lucide-react";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogCloseButton } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { FilterBar } from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { Metric } from "@/components/ui/metric";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { Textarea } from "@/components/ui/textarea";
import { UnitPerformanceTable } from "@/modules/design-system/ui/unit-performance-table";

const palette = [
  { color: "bg-sidebar", hex: "#222824", label: "Grafite" },
  { color: "bg-canvas", hex: "#F1EEE7", label: "Canvas" },
  { color: "bg-surface", hex: "#FBFAF7", label: "Superfície" },
  { color: "bg-primary", hex: "#326655", label: "Mineral" },
  { color: "bg-line", hex: "#D8D3C8", label: "Linha" },
] as const;

export function DesignSystemShowcase() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <main className="mx-auto w-full max-w-[1280px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
        <div id="overview">
          <PageHeader
            actions={
              <>
                <Button
                  icon={<Download aria-hidden="true" className="size-4" />}
                  variant="secondary"
                >
                  Exportar tokens
                </Button>
                <Button
                  icon={<Plus aria-hidden="true" className="size-4" />}
                  onClick={() => setDialogOpen(true)}
                >
                  Nova ação
                </Button>
              </>
            }
            description="Uma linguagem operacional precisa, humana e discreta para organizar decisões em 17 unidades. Os dados abaixo são apenas ilustrativos."
            eyebrow="Biblioteca interna · v0.2"
            title="Sistema visual"
          />
        </div>

        <div className="mt-6">
          <Alert title="Ambiente de validação" tone="information">
            Esta tela demonstra componentes e comportamentos. Não representa o
            dashboard final nem dados reais da operação.
          </Alert>
        </div>

        <section aria-labelledby="metrics-title" className="py-9" id="metrics">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-primary text-[11px] font-bold tracking-[0.12em] uppercase">
                Leitura rápida
              </p>
              <h2
                className="mt-1 text-xl font-semibold tracking-[-0.025em]"
                id="metrics-title"
              >
                Ritmo das unidades
              </h2>
            </div>
            <p className="text-ink-muted hidden text-xs sm:block">
              Atualizado hoje, 08:40
            </p>
          </div>
          <div className="border-line grid grid-cols-2 gap-y-6 border-y py-5 sm:grid-cols-4 max-sm:[&>*:nth-child(odd)]:border-l-0 max-sm:[&>*:nth-child(odd)]:pl-0">
            <Metric
              change="0"
              direction="flat"
              label="Unidades ativas"
              note="da rede inteira"
              value="17"
            />
            <Metric
              change="+2,4%"
              direction="up"
              label="Meta consolidada"
              note="contra mês anterior"
              value="97,6%"
            />
            <Metric
              change="−1"
              direction="up"
              label="Em atenção"
              note="nos últimos 7 dias"
              value="04"
            />
            <Metric
              change="+1"
              direction="down"
              label="Situação crítica"
              note="requer decisão"
              value="02"
            />
          </div>
        </section>

        <section
          aria-labelledby="identity-title"
          className="border-line grid gap-8 border-b pb-10 lg:grid-cols-[0.75fr_1.25fr]"
        >
          <div>
            <p className="text-primary text-[11px] font-bold tracking-[0.12em] uppercase">
              Identidade
            </p>
            <h2
              className="mt-1 text-xl font-semibold tracking-[-0.025em]"
              id="identity-title"
            >
              Mineral, sóbria e direta
            </h2>
            <p className="text-ink-muted mt-3 max-w-md text-sm leading-6">
              O verde aparece em decisões e foco. Grafite sustenta a navegação;
              tons quentes reduzem a frieza típica de sistemas empresariais.
            </p>
          </div>
          <div className="rounded-panel border-line bg-line grid grid-cols-2 gap-px overflow-hidden border sm:grid-cols-5">
            {palette.map((token) => (
              <div className="bg-surface p-3" key={token.label}>
                <div
                  className={`rounded-control h-11 border border-black/5 ${token.color}`}
                />
                <p className="mt-2 text-xs font-bold">{token.label}</p>
                <p className="text-ink-muted mt-0.5 font-mono text-[9px]">
                  {token.hex}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="components-title"
          className="py-10"
          id="components"
        >
          <div className="mb-6 max-w-2xl">
            <p className="text-primary text-[11px] font-bold tracking-[0.12em] uppercase">
              Componentes
            </p>
            <h2
              className="mt-1 text-xl font-semibold tracking-[-0.025em]"
              id="components-title"
            >
              Controles claros, sem ruído
            </h2>
            <p className="text-ink-muted mt-2 text-sm leading-6">
              Radius moderado, rótulos sempre visíveis e estados que combinam
              forma, ícone e texto.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <h3 className="text-sm font-bold">Ações e hierarquia</h3>
              <p className="text-ink-muted mt-1 text-xs">
                Uma ação primária por contexto; alternativas permanecem
                discretas.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button icon={<Plus aria-hidden="true" className="size-4" />}>
                  Criar ação
                </Button>
                <Button variant="secondary">Salvar rascunho</Button>
                <Button variant="quiet">Cancelar</Button>
                <Button disabled>Indisponível</Button>
                <Button variant="danger">Excluir</Button>
              </div>
              <div className="border-line mt-6 border-t pt-5">
                <p className="text-ink-muted mb-3 text-[10px] font-bold tracking-wider uppercase">
                  Badges de contexto
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="primary">Prioridade do dia</Badge>
                  <Badge>Rascunho</Badge>
                  <Badge variant="strong">Executivo</Badge>
                </div>
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <h3 className="text-sm font-bold">Status semântico</h3>
              <p className="text-ink-muted mt-1 text-xs">
                Nenhum significado depende somente de cor.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <StatusBadge label="Saudável" tone="healthy" />
                <StatusBadge label="Atenção" tone="attention" />
                <StatusBadge label="Crítico" tone="critical" />
                <StatusBadge label="Informação" tone="information" />
                <StatusBadge label="Neutro" tone="neutral" />
              </div>
              <div className="border-line mt-6 grid gap-4 border-t pt-5 sm:grid-cols-2">
                <Checkbox
                  defaultChecked
                  id="check-evidence"
                  label="Exigir evidência"
                />
                <Checkbox
                  description="Estado não editável"
                  disabled
                  id="check-disabled"
                  label="Auditoria concluída"
                />
              </div>
            </Card>
          </div>

          <Card className="mt-4 p-5 sm:p-6">
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h3 className="text-sm font-bold">Campos e validação</h3>
                <p className="text-ink-muted mt-1 text-xs">
                  Componentes nativos preservam teclado, autofill e leitores de
                  tela.
                </p>
              </div>
              <Badge>Formulário de exemplo</Badge>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="grid gap-4">
                <Input
                  hint="Use um nome reconhecido na operação."
                  id="action-name"
                  label="Nome da ação"
                  placeholder="Ex.: Corrigir ruptura prioritária"
                />
                <Select defaultValue="alta" id="priority" label="Prioridade">
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                </Select>
                <Input
                  error="Informe uma data futura."
                  id="deadline"
                  label="Prazo"
                  type="date"
                />
              </div>
              <Textarea
                hint="Descreva o resultado esperado, não apenas a atividade."
                id="expected-result"
                label="Resultado esperado"
                placeholder="O que deverá estar diferente ao concluir esta ação?"
              />
            </div>
          </Card>
        </section>

        <section
          aria-labelledby="table-title"
          className="border-line border-t pt-10"
          id="table-pattern"
        >
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-primary text-[11px] font-bold tracking-[0.12em] uppercase">
                Dados densos
              </p>
              <h2
                className="mt-1 text-xl font-semibold tracking-[-0.025em]"
                id="table-title"
              >
                Padrão de tabela operacional
              </h2>
              <p className="text-ink-muted mt-2 text-sm">
                Ordenação, seleção, status, ação contextual e alternativa
                legível no celular.
              </p>
            </div>
            <Badge variant="primary">Dados ilustrativos</Badge>
          </div>

          <FilterBar
            actions={
              <button
                className="text-primary hover:text-primary-hover inline-flex items-center gap-1.5 text-xs font-bold"
                type="button"
              >
                <FilterX aria-hidden="true" className="size-3.5" />
                Limpar
              </button>
            }
            resultLabel="5 de 17"
          >
            <Input
              id="search-unit"
              label="Buscar unidade"
              placeholder="Nome ou código"
              type="search"
            />
            <Select defaultValue="todas" id="region" label="Região">
              <option value="todas">Todas</option>
              <option value="fortaleza">Fortaleza</option>
              <option value="metropolitana">Metropolitana</option>
            </Select>
            <Select defaultValue="todos" id="status" label="Status">
              <option value="todos">Todos</option>
              <option value="healthy">Saudável</option>
              <option value="attention">Atenção</option>
              <option value="critical">Crítico</option>
            </Select>
            <Button icon={<Search aria-hidden="true" className="size-4" />}>
              Aplicar
            </Button>
          </FilterBar>
          <div className="mt-3">
            <UnitPerformanceTable />
          </div>
        </section>

        <section aria-labelledby="states-title" className="py-10" id="states">
          <div className="mb-5">
            <p className="text-primary text-[11px] font-bold tracking-[0.12em] uppercase">
              Feedback
            </p>
            <h2
              className="mt-1 text-xl font-semibold tracking-[-0.025em]"
              id="states-title"
            >
              Estados de sistema
            </h2>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Card>
              <LoadingState label="Carregando unidades" rows={3} />
            </Card>
            <Card>
              <EmptyState
                action={
                  <Button size="compact" variant="secondary">
                    Limpar filtros
                  </Button>
                }
                description="Ajuste os filtros ou limpe a busca para ampliar os resultados."
                title="Nenhuma unidade encontrada"
              />
            </Card>
            <Card>
              <ErrorState
                action={
                  <Button
                    icon={<RotateCcw aria-hidden="true" className="size-3.5" />}
                    size="compact"
                    variant="secondary"
                  >
                    Tentar novamente
                  </Button>
                }
                description="Não foi possível carregar os dados. A operação pode ser repetida com segurança."
                title="Falha na atualização"
              />
            </Card>
          </div>

          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            <Alert title="Importação concluída" tone="healthy">
              164 linhas processadas; três registros foram enviados para
              revisão.
            </Alert>
            <Alert title="Prazo em risco" tone="attention">
              Duas ações vencem hoje e ainda não possuem evidência anexada.
            </Alert>
            <Alert title="Dados indisponíveis" tone="critical">
              A última leitura da unidade 15 falhou. Verifique a origem antes de
              decidir.
            </Alert>
            <Alert title="Critério atualizado" tone="information">
              O cálculo de score passa a considerar o período móvel de 30 dias.
            </Alert>
          </div>
        </section>

        <footer className="border-line text-ink-muted flex flex-col justify-between gap-2 border-t py-6 text-[11px] sm:flex-row">
          <p>Central de Comando · Design system v0.2</p>
          <p>Validação interna · conteúdo ilustrativo</p>
        </footer>
      </main>

      <Dialog
        description="Exemplo de confirmação com hierarquia curta e foco controlado pelo elemento nativo."
        footer={
          <>
            <DialogCloseButton onClick={() => setDialogOpen(false)} />
            <Button onClick={() => setDialogOpen(false)}>Criar ação</Button>
          </>
        }
        onClose={() => setDialogOpen(false)}
        open={dialogOpen}
        title="Criar plano de ação"
      >
        <div className="grid gap-4">
          <Input
            autoFocus
            id="dialog-action"
            label="Título"
            placeholder="Descreva a ação de forma objetiva"
          />
          <Select defaultValue="rubens" id="dialog-owner" label="Responsável">
            <option value="rubens">Rubens</option>
            <option value="gestor">Gestor da unidade</option>
          </Select>
          <Checkbox
            id="dialog-notify"
            label="Destacar no acompanhamento diário"
          />
        </div>
      </Dialog>
    </>
  );
}
