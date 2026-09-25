"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Card } from "@/components/ui/card";

type Topic = {
  actionLabel?: string;
  dataFlow: string;
  how: string[];
  href: string;
  id: string;
  impacts: string[];
  label: string;
  purpose: string;
  title: string;
  when: string;
};

const topics: Topic[] = [
  {
    actionLabel: "Abrir Início",
    dataFlow:
      "A tela apenas organiza informações já cadastradas. Cada cartão ou aviso leva ao registro de origem, sem criar uma cópia.",
    how: [
      "Comece pela fila O que precisa da sua atenção.",
      "Confira Receita, Meta, crescimento, Ticket Médio e TC no período selecionado.",
      "Abra a unidade ou pendência indicada para entender o contexto e agir.",
    ],
    href: "/",
    id: "overview",
    impacts: [
      "Importações alimentam os indicadores comerciais, o ranking e os comparativos.",
      "Ações, auditorias, visitas, manutenções e documentos vencidos alimentam a fila de atenção.",
    ],
    label: "Início / Dashboard",
    purpose:
      "Mostrar rapidamente como está a rede, quais resultados merecem análise e o que precisa de uma decisão.",
    title: "Comece o dia pelas prioridades da rede",
    when:
      "Ao entrar no NEXO, no início de uma reunião ou sempre que precisar decidir onde atuar primeiro.",
  },
  {
    actionLabel: "Abrir Unidades",
    dataFlow:
      "O cadastro vira a referência da unidade em importações, indicadores, ações, auditorias, visitas, manutenções, documentos e filtros.",
    how: [
      "Informe código, nome, UF, cidade, endereço, gerente e data de abertura.",
      "Escolha Tipo de unidade para classificar o formato ou local da operação; essa lista é administrada em Cadastros Gerais.",
      "Escolha Tipo de propriedade para registrar a relação de propriedade ou ocupação; essa lista também é administrada em Cadastros Gerais.",
      "Informe quantidade de funcionários, status operacional e se o cadastro está ativo.",
      "Use o detalhe da unidade como visão 360° para consultar comercial e pendências.",
    ],
    href: "/unidades",
    id: "stores",
    impacts: [
      "O código identifica a unidade nas planilhas de importação.",
      "O status e os dados cadastrais aparecem na listagem e no detalhe da unidade.",
      "Inativar mantém o histórico; excluir envia a unidade ao Histórico para possível restauração.",
    ],
    label: "Unidades",
    purpose:
      "Manter o cadastro mestre de cada ponto da Rede Rubens e reunir sua visão comercial e operacional.",
    title: "Cadastre a unidade uma vez e reutilize em todo o NEXO",
    when:
      "Quando uma unidade for aberta, tiver dados alterados, mudar de situação ou precisar ser consultada.",
  },
  {
    actionLabel: "Abrir Importações",
    dataFlow:
      "Após a revisão e conclusão, as linhas válidas atualizam a base comercial usada por Dashboard, Indicadores, Ranking e análise da Unidade.",
    how: [
      "Baixe o modelo oficial e não altere os nomes das colunas.",
      "Preencha Unidade, Data e Venda. Unidade deve usar o código cadastrado no NEXO.",
      "Quando disponíveis, preencha Meta, LY, Ticket Médio, TC e Venda de Produtos.",
      "TC significa Clientes atendidos; TM significa Ticket Médio; LY significa Venda do ano anterior.",
      "Envie a planilha, revise o resumo e abra os erros para corrigir linhas rejeitadas.",
    ],
    href: "/importacoes",
    id: "imports",
    impacts: [
      "Venda e Meta formam receita, atingimento e parte do ranking.",
      "LY permite calcular crescimento contra o ano anterior.",
      "Ticket Médio, TC e Venda de Produtos aparecem nas análises comerciais quando informados.",
    ],
    label: "Importações",
    purpose:
      "Levar os resultados comerciais da planilha oficial para o NEXO com revisão, erros claros e rastreabilidade.",
    title: "Importe, revise e só então use os dados",
    when:
      "Sempre que houver uma nova planilha comercial aprovada para uma data ou período da rede.",
  },
  {
    dataFlow:
      "Os números vêm das importações comerciais concluídas e são agrupados pelo período e pelas unidades escolhidas.",
    how: [
      "Escolha o período que deseja analisar.",
      "Filtre uma unidade quando precisar sair da visão consolidada.",
      "Compare Receita, Meta, % da Meta, LY, crescimento, Ticket Médio, TC e Venda de Produtos.",
      "Leia os avisos de cobertura antes de concluir que uma métrica ausente vale zero.",
    ],
    href: "/indicadores",
    id: "indicators",
    impacts: [
      "Ajuda a identificar desvios que podem virar uma ação, visita ou acompanhamento da unidade.",
      "Usa a mesma base comercial apresentada no Dashboard e no Ranking.",
    ],
    label: "Indicadores",
    purpose:
      "Analisar o desempenho comercial consolidado ou por unidade sem precisar voltar à planilha.",
    title: "Entenda o resultado por período e unidade",
    when:
      "Em análises de desempenho, reuniões comerciais ou investigação de uma unidade abaixo da meta.",
  },
  {
    dataFlow:
      "O NEXO ordena as unidades usando os dados comerciais já importados para o período selecionado.",
    how: [
      "Escolha o período da comparação.",
      "Leia posição, unidade, receita, meta, % da meta e variação contra LY.",
      "Abra a unidade para investigar os dados e pendências que explicam a posição.",
    ],
    href: "/ranking",
    id: "ranking",
    impacts: [
      "Destaca unidades que merecem reconhecimento ou acompanhamento.",
      "Não altera resultados; apenas compara a mesma base usada em Indicadores.",
    ],
    label: "Ranking",
    purpose:
      "Comparar as unidades de forma objetiva e mostrar quais estão acima ou abaixo do desempenho esperado.",
    title: "Compare posições sem perder o contexto",
    when:
      "Quando precisar priorizar análises entre unidades no mesmo período.",
  },
  {
    actionLabel: "Nova ação",
    dataFlow:
      "A ação fica ligada à unidade, aparece na visão 360° e pode receber tarefas e documentos como evidências.",
    how: [
      "Escolha a unidade e descreva o problema com um título direto.",
      "Defina prioridade, responsável, prazo e o que será feito.",
      "Atualize tarefas e andamento durante a execução.",
      "Registre o resultado antes de concluir.",
    ],
    href: "/acoes/nova",
    id: "actions",
    impacts: [
      "Ações atrasadas aparecem na fila de atenção do Dashboard.",
      "O detalhe da unidade mostra as ações abertas e seu andamento.",
    ],
    label: "Ações",
    purpose:
      "Transformar um problema ou oportunidade em trabalho com responsável, prioridade, prazo e resultado.",
    title: "Converta decisões em acompanhamento",
    when:
      "Quando algo precisa ser resolvido e não pode depender apenas de conversa ou memória.",
  },
  {
    dataFlow:
      "O checklist é um modelo. Ao criar uma auditoria, seus itens são copiados para aquela execução e passam a ter histórico próprio.",
    how: [
      "Crie um modelo com nome, categoria e descrição.",
      "Adicione itens objetivos e organize a ordem da verificação.",
      "Marque como obrigatórios apenas os itens que realmente impedem a conclusão.",
      "Inative modelos que não devem ser usados em novas auditorias.",
    ],
    href: "/checklists",
    id: "checklists",
    impacts: [
      "Define as perguntas disponíveis ao iniciar uma auditoria.",
      "Alterar o modelo não muda auditorias que já foram criadas.",
    ],
    label: "Checklists",
    purpose:
      "Criar modelos reutilizáveis para verificações padronizadas da rede.",
    title: "Checklist é o modelo; auditoria é a execução",
    when:
      "Quando a mesma rotina de verificação precisa ser repetida em uma ou várias unidades.",
  },
  {
    actionLabel: "Nova auditoria",
    dataFlow:
      "A auditoria guarda uma cópia dos itens do checklist, suas respostas, observações e evidências ligadas à execução.",
    how: [
      "Escolha unidade, checklist ativo, data e responsável.",
      "Responda cada item como conforme, não conforme ou não aplicável.",
      "Acompanhe o progresso e registre observações onde houver contexto.",
      "Revise as não conformidades antes de concluir.",
    ],
    href: "/auditorias/nova",
    id: "audits",
    impacts: [
      "Não conformidades aparecem no resumo da auditoria e podem chamar atenção no Dashboard.",
      "A execução aparece no detalhe da unidade e pode receber documentos ou evidências.",
    ],
    label: "Auditorias",
    purpose:
      "Executar uma verificação em uma unidade e registrar progresso e não conformidades.",
    title: "Registre a execução, não apenas o modelo",
    when:
      "Quando uma unidade precisar ser avaliada por um checklist já preparado.",
  },
  {
    actionLabel: "Abrir Agenda",
    dataFlow:
      "A Agenda organiza as visitas cadastradas; ela não cria um segundo registro separado.",
    how: [
      "Navegue pelo mês ou volte para Hoje.",
      "Selecione um dia para ver horário, unidade, tipo, responsável e status.",
      "Abra a visita para iniciar, registrar achados ou concluir.",
    ],
    href: "/agenda",
    id: "agenda",
    impacts: [
      "Visitas atrasadas podem aparecer na fila de atenção.",
      "Mudanças feitas na visita são refletidas automaticamente na Agenda.",
    ],
    label: "Agenda",
    purpose:
      "Dar uma leitura simples dos compromissos de campo por data e horário.",
    title: "Planeje o trabalho de campo pelo calendário",
    when:
      "No planejamento diário ou semanal e antes de organizar deslocamentos entre unidades.",
  },
  {
    actionLabel: "Agendar visita",
    dataFlow:
      "A visita fica ligada à unidade e registra agenda, andamento, achados, próximos passos e documentos.",
    how: [
      "Escolha unidade, tipo de visita, data, horário, responsável e objetivo.",
      "No dia marcado, abra o detalhe e inicie a visita.",
      "Registre achados e próximos passos de forma objetiva.",
      "Conclua ou cancele para manter a agenda atualizada.",
    ],
    href: "/visitas/nova",
    id: "visits",
    impacts: [
      "Aparece na Agenda, no detalhe da unidade e nos compromissos do Dashboard.",
      "Pode receber documentos e evidências da visita.",
    ],
    label: "Visitas",
    purpose:
      "Planejar uma ida à unidade e preservar o que foi observado e combinado em campo.",
    title: "Da agenda ao registro do que aconteceu",
    when:
      "Quando houver acompanhamento presencial, reunião local ou verificação em campo.",
  },
  {
    actionLabel: "Nova ocorrência",
    dataFlow:
      "A ocorrência fica ligada à unidade e preserva prioridade, responsável, fornecedor, prazos, custos, resolução e evidências.",
    how: [
      "Informe unidade, tipo, problema, prioridade e descrição.",
      "Adicione responsável, prazo e fornecedor cadastrado ou manual quando necessário.",
      "Atualize o status durante o atendimento.",
      "Na conclusão, registre resolução e custo final.",
    ],
    href: "/manutencoes/nova",
    id: "maintenance",
    impacts: [
      "Ocorrências urgentes ou atrasadas podem aparecer no Dashboard.",
      "O detalhe da unidade reúne manutenções abertas e o histórico concluído.",
    ],
    label: "Manutenção",
    purpose:
      "Acompanhar problemas físicos, estruturais ou de equipamentos até a resolução.",
    title: "Registre o problema e acompanhe até resolver",
    when:
      "Quando uma ocorrência exigir prioridade, prazo, responsável, fornecedor ou custo.",
  },
  {
    actionLabel: "Adicionar documento",
    dataFlow:
      "O arquivo fica privado e ligado à unidade. Quando criado por uma ação, auditoria, visita ou manutenção, também aparece como evidência desse contexto.",
    how: [
      "Escolha unidade, título, categoria, arquivo, data e validade quando houver.",
      "Use o botão Adicionar evidência dentro do registro operacional para criar o vínculo correto.",
      "Abra imagens e PDFs pelo link temporário; arquivos Office são baixados.",
      "Arquive o que não deve aparecer na rotina sem apagar o arquivo.",
    ],
    href: "/documentos/novo",
    id: "documents",
    impacts: [
      "Documentos vencidos aparecem na fila de atenção.",
      "O detalhe da unidade e do registro operacional mostram os arquivos relacionados.",
    ],
    label: "Documentos",
    purpose:
      "Guardar documentos da unidade e evidências de trabalhos operacionais com acesso privado.",
    title: "Guarde o arquivo no contexto certo",
    when:
      "Quando um arquivo precisar ser consultado depois, comprovar uma execução ou ter validade acompanhada.",
  },
  {
    actionLabel: "Novo fornecedor",
    dataFlow:
      "O fornecedor cadastrado pode ser escolhido na Manutenção. O nome usado é salvo como histórico na ocorrência.",
    how: [
      "Cadastre nome, categoria, contato, telefone e, se houver, CNPJ e localização.",
      "Mantenha ativo enquanto puder ser escolhido em novas ocorrências.",
      "Na Manutenção, use um fornecedor cadastrado ou informe um nome manual.",
    ],
    href: "/fornecedores/novo",
    id: "suppliers",
    impacts: [
      "Centraliza contato e localização sem transformar o NEXO em um CRM.",
      "Inativar impede novas escolhas, mas não apaga o nome das manutenções antigas.",
    ],
    label: "Fornecedores",
    purpose:
      "Manter prestadores recorrentes e seus contatos disponíveis para ocorrências de manutenção.",
    title: "Cadastre prestadores usados pela rede",
    when:
      "Quando um prestador for recorrente ou seus dados precisarem ficar acessíveis à operação.",
  },
  {
    actionLabel: "Abrir Cadastros Gerais",
    dataFlow:
      "Os itens ativos aparecem como opções nos formulários. Registros antigos mantêm o texto que já foi salvo, mesmo se a opção sair de uso.",
    how: [
      "Administre categorias, responsáveis, tipos de visita, manutenção, unidade e propriedade.",
      "Use Inativar para deixar de oferecer uma opção nova sem tratá-la como excluída.",
      "Use Excluir para fazer soft delete: o item sai do uso comum e vai para Histórico quando aplicável.",
      "Use Restaurar no Histórico para recuperar um item excluído.",
      "Use Excluir permanentemente apenas quando o item não deve existir mais; essa ação exige confirmação de identidade e não pode ser desfeita.",
    ],
    href: "/cadastros",
    id: "registries",
    impacts: [
      "Tipos de unidade e propriedade alimentam o formulário de Unidade.",
      "Categorias e responsáveis padronizam Ações, Checklists, Visitas, Manutenções, Documentos e Fornecedores.",
    ],
    label: "Cadastros Gerais",
    purpose:
      "Administrar listas e opções reutilizadas em vários formulários do NEXO.",
    title: "Padronize as opções usadas pela rede",
    when:
      "Antes de cadastrar dados recorrentes ou quando uma opção precisa ser corrigida, inativada ou excluída.",
  },
  {
    actionLabel: "Abrir Histórico",
    dataFlow:
      "Alterações rastreadas ficam na linha do tempo. Itens com soft delete aparecem em Excluídos até serem restaurados ou removidos definitivamente.",
    how: [
      "Use a linha do tempo para identificar o que mudou e quando.",
      "Abra Excluídos para localizar um item removido das telas normais.",
      "Escolha Restaurar para devolver o item ao uso, desde que não exista conflito.",
      "Escolha Excluir permanentemente somente após conferir dependências e confirmar sua identidade.",
    ],
    href: "/historico",
    id: "history",
    impacts: [
      "Restaurar devolve o registro às telas normais.",
      "Excluir permanentemente remove o registro de forma definitiva e pode ser impedido quando existem vínculos que precisam ser preservados.",
    ],
    label: "Histórico",
    purpose:
      "Consultar alterações, recuperar itens excluídos e controlar a exclusão definitiva protegida.",
    title: "Recupere antes de remover definitivamente",
    when:
      "Quando precisar entender uma mudança, desfazer uma exclusão ou encerrar definitivamente um registro.",
  },
  {
    actionLabel: "Abrir Meu perfil",
    dataFlow:
      "As alterações de e-mail e senha são feitas na conta autenticada do próprio usuário; função e histórico permanecem ligados ao mesmo identificador.",
    how: [
      "Confira nome, tipo de acesso e e-mail atual.",
      "Para trocar o e-mail, informe o novo endereço e siga a confirmação solicitada pelo serviço de acesso.",
      "Para trocar a senha, confirme a senha atual e defina a nova.",
    ],
    href: "/perfil",
    id: "profile",
    impacts: [
      "Muda apenas a forma de entrar, sem criar outra conta ou trocar a função ADMIN/USER.",
      "Se a confirmação de e-mail estiver habilitada, a troca só termina após a confirmação recebida.",
    ],
    label: "Perfil",
    purpose:
      "Permitir que cada pessoa consulte seus dados de acesso e altere o próprio e-mail ou senha com segurança.",
    title: "Cuide do seu próprio acesso",
    when:
      "Quando precisar atualizar o e-mail de login, trocar a senha ou conferir o tipo de acesso.",
  },
  {
    actionLabel: "Abrir Gestão de usuários",
    dataFlow:
      "O ADMIN cria a conta USER sem enviar e-mail automático. O link gerado é compartilhado manualmente e leva o usuário a definir a primeira senha.",
    how: [
      "Somente ADMIN acessa esta área e cria usuários; não existe cadastro público.",
      "Informe nome e e-mail para criar uma conta com acesso USER.",
      "Copie o link de primeiro acesso e envie pelo canal de sua preferência.",
      "O usuário abre o link e define a própria senha. Até isso acontecer, o status fica Aguardando senha.",
      "Gere um novo link se o anterior expirar; exclua apenas contas USER que realmente não devem acessar.",
    ],
    href: "/perfil/usuarios",
    id: "users",
    impacts: [
      "ADMIN administra usuários e configurações; USER usa as rotinas permitidas sem ganhar poderes administrativos.",
      "A definição da senha ativa o acesso sem trocar o identificador, perfil ou função da pessoa.",
    ],
    label: "Gestão de usuários",
    purpose:
      "Dar acesso individual às pessoas da rede sem permitir cadastro aberto ao público.",
    title: "Crie a conta e compartilhe o primeiro acesso",
    when:
      "Quando uma pessoa precisar entrar no NEXO ou quando um link de primeiro acesso precisar ser renovado.",
  },
];

export function TutorialGuide() {
  const [activeId, setActiveId] = useState("overview");
  const active = topics.find((topic) => topic.id === activeId) ?? topics[0];
  if (!active) return null;

  return (
    <div className="mt-7 grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <nav
        aria-label="Seções do tutorial"
        className="overflow-x-auto lg:overflow-visible"
      >
        <div className="flex min-w-max gap-1 lg:grid lg:min-w-0">
          {topics.map((topic) => (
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

        <TutorialSection title="Para que serve">
          <p>{active.purpose}</p>
        </TutorialSection>
        <TutorialSection title="Quando usar">
          <p>{active.when}</p>
        </TutorialSection>
        <TutorialSection title="Como usar">
          <ol className="grid gap-2.5">
            {active.how.map((step, index) => (
              <li className="flex gap-3" key={step}>
                <span className="bg-accent-soft text-primary grid size-6 shrink-0 place-items-center rounded-full text-xs font-extrabold">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </TutorialSection>
        <TutorialSection title="Para onde o dado vai">
          <p>{active.dataFlow}</p>
        </TutorialSection>
        <TutorialSection title="O que impacta em outras telas">
          <ul className="grid list-disc gap-2 pl-5">
            {active.impacts.map((impact) => (
              <li key={impact}>{impact}</li>
            ))}
          </ul>
        </TutorialSection>

        <Link
          className="rounded-control bg-accent hover:bg-accent-hover mt-7 inline-flex min-h-10 items-center px-4 text-sm font-bold text-white"
          href={active.href}
        >
          {active.actionLabel ?? `Abrir ${active.label}`}
        </Link>
      </Card>
    </div>
  );
}

function TutorialSection({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="border-line mt-5 border-t pt-5">
      <h3 className="text-ink text-sm font-bold">{title}</h3>
      <div className="text-ink-muted mt-2 text-sm leading-6">{children}</div>
    </section>
  );
}
