"use client";

import Link from "next/link";
import { useState } from "react";

import { Card } from "@/components/ui/card";

type Topic = {
  actionLabel?: string;
  href: string;
  id: string;
  intro: string;
  label: string;
  steps: string[];
  title: string;
};

const topics: Topic[] = [
  {
    href: "/fornecedores/novo",
    actionLabel: "Novo fornecedor",
    id: "suppliers",
    label: "Fornecedores",
    title: "Centralize prestadores e contatos",
    intro:
      "Fornecedores reúne prestadores usados pela rede e preserva o nome usado em cada manutenção.",
    steps: [
      "Cadastre quando um prestador for recorrente ou precisar de contato rápido.",
      "Informe categoria, contato, CNPJ opcional e localização.",
      "Inative sem apagar o histórico.",
      "Em Manutenção, escolha cadastrado ou manual; o nome usado fica preservado.",
    ],
  },
  {
    href: "/documentos/novo",
    actionLabel: "Adicionar documento",
    id: "documents",
    label: "Documentos",
    title: "Guarde documentos gerais e evidências operacionais",
    intro:
      "Documentos mantém arquivos privados por unidade. Uma evidência é o mesmo documento, associado a uma ação, auditoria, visita ou manutenção.",
    steps: [
      "Use Adicionar documento para escolher unidade, título, categoria, arquivo e datas.",
      "PDF, imagens, planilhas e documentos Office são aceitos até 20 MB; o arquivo fica privado e é aberto por link temporário.",
      "Validade vencida entra na atenção da Visão Geral; documentos que vencem em breve ajudam no planejamento.",
      "No detalhe de uma ação, auditoria, visita ou manutenção, use Adicionar evidência para manter o vínculo correto.",
      "Arquive documentos que não devem aparecer na rotina, sem apagar o arquivo ou o histórico.",
    ],
  },
  {
    href: "/manutencoes/nova",
    actionLabel: "Nova ocorrência",
    id: "maintenance",
    label: "Manutenção",
    title: "Acompanhe ocorrências estruturais até a resolução",
    intro:
      "Manutenção registra problemas físicos da unidade, prioridade, prazo, fornecedor, custos e o histórico das decisões tomadas até a conclusão.",
    steps: [
      "Crie uma ocorrência com unidade, tipo, título, descrição e prioridade.",
      "Informe responsável, fornecedor, prazo e custo estimado quando esses dados estiverem disponíveis.",
      "Inicie, aguarde, retome ou conclua registrando resolução e custo final.",
      "Use a timeline e a listagem da unidade para acompanhar atrasos e histórico.",
    ],
  },
  {
    href: "/visitas/nova",
    actionLabel: "Agendar visita",
    id: "visits",
    label: "Visitas",
    title: "Planeje e registre o trabalho de campo",
    intro:
      "Visitas conectam uma unidade, um tipo de acompanhamento, responsável, horário e os registros do que foi encontrado em campo.",
    steps: [
      "Use Agendar visita e escolha unidade, tipo, data, horário e responsável.",
      "No dia da visita, abra o detalhe e selecione Iniciar visita.",
      "Registre achados e próximos passos; ao terminar, conclua ou cancele sem apagar o histórico.",
      "Consulte visitas anteriores pela listagem ou no detalhe da unidade.",
    ],
  },
  {
    href: "/agenda",
    actionLabel: "Abrir Agenda",
    id: "agenda",
    label: "Agenda",
    title: "Veja onde a operação precisa estar",
    intro:
      "A Agenda é uma visualização das visitas planejadas. Ela não cria dados separados e ajuda a identificar dias ocupados e visitas atrasadas.",
    steps: [
      "Navegue entre meses ou use Hoje para voltar ao período atual.",
      "Selecione um dia para listar as visitas previstas naquele horário.",
      "Abra uma visita para ver contexto, responsável e ações disponíveis.",
      "Visitas agendadas cujo horário passou são identificadas como atrasadas.",
    ],
  },
  {
    href: "/",
    id: "starting",
    label: "Começando",
    title: "Como se orientar no NEXO",
    intro:
      "Siga este fluxo para transformar dados e problemas da rede em acompanhamento até o resultado.",
    steps: [
      "Importe a planilha comercial aprovada em Importações.",
      "Abra Início para ver a rede, os indicadores e o que exige atenção.",
      "Abra a unidade indicada para entender o contexto completo.",
      "Crie uma ação com responsável e prazo para o que precisa ser resolvido.",
      "Acompanhe o andamento e registre o resultado no detalhe da ação.",
      "Use auditoria, visita ou manutenção quando forem necessários para o caso.",
      "Anexe documentos ou evidências ao registro operacional correspondente.",
    ],
  },
  {
    href: "/",
    id: "overview",
    label: "Visão Geral",
    title: "Acompanhe o que está acontecendo na rede",
    intro:
      "A Visão Geral reúne indicadores do período, fatos que exigem atenção, ranking, importações recentes e atalhos para o trabalho recorrente.",
    steps: [
      "Escolha um período pronto ou informe datas personalizadas.",
      "Abra um fato de atenção para ir diretamente ao item relacionado.",
      "Use os atalhos para iniciar importações, ações, auditorias ou novos cadastros.",
    ],
  },
  {
    href: "/unidades",
    id: "stores",
    label: "Unidades",
    title: "Cadastre e mantenha as unidades",
    intro:
      "A listagem permite buscar, filtrar e abrir o detalhe de cada unidade. O cadastro mantém o histórico, inclusive quando a unidade é inativada.",
    steps: [
      "Selecione Nova unidade e preencha código, identificação, localização e operação.",
      "Escolha a UF; em seguida, selecione uma cidade da lista oficial exibida.",
      "No detalhe, edite o cadastro ou altere sua situação sem perder informações históricas.",
    ],
  },
  {
    href: "/importacoes",
    id: "imports",
    label: "Importações",
    title: "Importe dados comerciais com rastreabilidade",
    intro:
      "Cada importação mantém arquivo, período, resultados e eventuais linhas rejeitadas para que o dado de origem seja conferido.",
    steps: [
      "Baixe o modelo, preencha Unidade, Data e Venda e envie a planilha.",
      "Meta, LY, TM, TC e Venda de Produtos são opcionais.",
      "TC é a quantidade de clientes atendidos; TM é o valor médio gasto por cliente; LY é a venda do mesmo período do ano anterior.",
      "Revise a situação da importação após o processamento.",
      "Abra o detalhe quando houver rejeições para identificar as linhas que precisam de correção.",
    ],
  },
  {
    href: "/indicadores",
    id: "indicators",
    label: "Indicadores",
    title: "Compare os indicadores comerciais",
    intro:
      "Indicadores consolida os dados importados no período escolhido e permite observar a performance de cada unidade com o contexto da cobertura disponível.",
    steps: [
      "Defina o período de análise.",
      "Use filtros de unidade quando precisar reduzir o recorte.",
      "Leia os avisos de cobertura antes de comparar métricas incompletas.",
    ],
  },
  {
    href: "/ranking",
    id: "ranking",
    label: "Ranking",
    title: "Ordene as unidades pelo desempenho",
    intro:
      "O Ranking organiza as unidades a partir dos dados comerciais do período, mantendo o acesso ao detalhe e aos indicadores de cada ponto.",
    steps: [
      "Escolha o mesmo período da análise desejada.",
      "Observe receita, atingimento e crescimento antes de comparar posições.",
      "Abra uma unidade para investigar o indicador que compõe sua posição.",
    ],
  },
  {
    href: "/acoes",
    id: "actions",
    label: "Ações",
    title: "Transforme problemas em acompanhamento operacional",
    intro:
      "Ações registra problema, plano, responsável, prazo, custo e tarefas. A listagem destaca o que está atrasado e permite filtrar o trabalho aberto.",
    steps: [
      "Crie uma ação e associe-a à unidade responsável pelo problema.",
      "Escolha uma categoria e um responsável previamente cadastrados, quando disponíveis.",
      "Atualize tarefas e resultado no detalhe para manter o andamento confiável.",
    ],
  },
  {
    href: "/checklists",
    id: "checklists",
    label: "Checklists",
    title: "Crie modelos reutilizáveis de verificação",
    intro:
      "Checklists definem itens e categorias que serão copiados para cada auditoria. Alterar um modelo não modifica auditorias já criadas.",
    steps: [
      "Crie um checklist com nome, categoria e itens objetivos.",
      "Organize os itens na sequência em que a verificação deve acontecer.",
      "Inative modelos que não devem aparecer em novas auditorias, preservando o histórico.",
    ],
  },
  {
    href: "/auditorias",
    id: "audits",
    label: "Auditorias",
    title: "Execute auditorias e acompanhe não conformidades",
    intro:
      "Ao iniciar uma auditoria, o checklist é copiado como um snapshot. Por isso, as respostas permanecem consistentes mesmo que o modelo seja alterado depois.",
    steps: [
      "Selecione uma unidade, um checklist ativo, data e responsável.",
      "Responda cada item e registre observações quando necessário.",
      "Acompanhe o progresso, o índice e as não conformidades na listagem e no detalhe.",
    ],
  },
  {
    href: "/cadastros",
    id: "registries",
    label: "Cadastros Gerais",
    title: "Mantenha listas comuns sob controle",
    intro:
      "Categorias de ação, categorias de checklist e responsáveis podem ser reutilizados nos formulários. Inativar remove a opção de novos preenchimentos, sem apagar os nomes do histórico.",
    steps: [
      "Cadastre somente nomes que serão usados de forma recorrente.",
      "Atualize um registro quando o nome ou contato mudar.",
      "Inative registros obsoletos em vez de excluí-los.",
    ],
  },
];

const whenToUse: Record<string, string> = {
  actions:
    "quando um problema precisa de responsável, prazo e acompanhamento até a conclusão.",
  audits:
    "quando for necessário verificar uma unidade com um modelo de checklist e registrar evidências.",
  checklists:
    "quando uma rotina de verificação precisar ser repetida de maneira padronizada.",
  imports:
    "sempre que houver uma nova planilha comercial aprovada para entrar na análise da rede.",
  indicators:
    "quando for preciso analisar o desempenho comercial dentro de um período específico.",
  overview:
    "no início da rotina de gestão ou sempre que quiser identificar prioridades rapidamente.",
  ranking:
    "quando for preciso comparar unidades e investigar diferenças de desempenho.",
  registries:
    "antes de criar muitos registros com as mesmas categorias ou responsáveis.",
  starting:
    "na primeira vez que acessar o NEXO ou ao orientar outra pessoa na navegação.",
  stores:
    "quando uma unidade for aberta, atualizada, inativada ou precisar ser encontrada no cadastro.",
  visits:
    "quando for preciso planejar uma ida à unidade, registrar achados ou acompanhar os próximos passos de campo.",
  maintenance:
    "quando houver um problema físico, estrutural ou de equipamento que precise de prioridade, prazo e acompanhamento até a resolução.",
  documents:
    "quando for necessário guardar um documento da unidade ou anexar uma evidência a um trabalho operacional.",
  suppliers:
    "quando a rede precisar centralizar um prestador, seus contatos e o histórico de uso em manutenções.",
  agenda:
    "no planejamento diário ou semanal, para saber quais unidades precisam de visita e abrir o trabalho de cada dia.",
};

const topicOrder = [
  "starting", "imports", "overview", "stores", "actions", "audits", "agenda",
  "visits", "maintenance", "documents", "suppliers", "checklists", "registries",
  "indicators", "ranking",
];

export function TutorialGuide() {
  const [activeId, setActiveId] = useState("starting");
  const active = topics.find((topic) => topic.id === activeId) ?? topics[0];
  const orderedTopics = [...topics].sort(
    (left, right) => topicOrder.indexOf(left.id) - topicOrder.indexOf(right.id),
  );
  if (!active) return null;

  return (
    <div className="mt-7 grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav
        aria-label="Seções do tutorial"
        className="overflow-x-auto lg:overflow-visible"
      >
        <div className="flex min-w-max gap-1 lg:grid lg:min-w-0">
          {orderedTopics.map((topic) => (
            <button
              aria-current={active.id === topic.id ? "step" : undefined}
              className={`rounded-control min-h-10 px-3 text-left text-sm font-bold transition-colors ${active.id === topic.id ? "bg-accent-soft text-primary" : "text-ink-muted hover:bg-surface-muted hover:text-ink"}`}
              key={topic.id}
              onClick={() => setActiveId(topic.id)}
              type="button"
            >
              {topic.label}
            </button>
          ))}
        </div>
      </nav>
      <Card className="p-5 sm:p-7">
        <p className="text-accent text-[11px] font-bold tracking-[0.12em] uppercase">
          {active.label}
        </p>
        <h2 className="text-ink mt-2 text-xl font-bold tracking-[-0.02em]">
          {active.title}
        </h2>
        <p className="text-ink-muted mt-3 max-w-2xl text-sm leading-6">
          {active.intro}
        </p>
        <p className="border-primary-soft text-ink-muted mt-4 border-l-2 pl-3 text-sm leading-6">
          <span className="text-ink font-bold">Quando usar: </span>
          {whenToUse[active.id]}
        </p>
        <ol className="mt-6 grid gap-3">
          {active.steps.map((step, index) => (
            <li className="flex gap-3 text-sm leading-6" key={step}>
              <span className="bg-accent-soft text-primary grid size-6 shrink-0 place-items-center rounded-full text-xs font-extrabold">
                {index + 1}
              </span>
              <span className="text-ink">{step}</span>
            </li>
          ))}
        </ol>
        <Link
          className="rounded-control bg-accent hover:bg-accent-hover mt-7 inline-flex min-h-10 items-center px-4 text-sm font-bold text-white"
          href={active.href}
        >
          {active.actionLabel ??
            `Abrir ${active.label === "Começando" ? "Início" : active.label}`}
        </Link>
      </Card>
    </div>
  );
}
