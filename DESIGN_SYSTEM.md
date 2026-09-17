# Design system

## Conceito: sala de operações contemporânea

A Central de Comando deve parecer o espaço de trabalho diário de um líder de operação: precisa, concentrada e rápida, sem ser fria. A linguagem combina superfícies off-white, estrutura grafite, verde institucional e terracota usado com disciplina.

O produto não busca espetáculo. A personalidade aparece na proporção, na tipografia, na densidade e no contraste entre navegação escura e área de trabalho clara. Gradientes decorativos, neon, glassmorphism, sombras pesadas e cards inflados não pertencem ao sistema.

## Princípios

1. **Decisão primeiro:** hierarquia visual acompanha urgência e ação, não decoração.
2. **Densidade confortável:** tabelas e listas acomodam informação sem comprimir leitura.
3. **Cor com função:** verde institucional sustenta decisões; terracota marca seleção e destaque; status possuem paleta própria e restrita.
4. **Forma discreta:** radius e sombra não competem com o conteúdo.
5. **Significado redundante:** cor, ícone e texto sempre trabalham juntos em estados.
6. **Desktop completo, mobile resolvido:** tabelas ganham representação móvel em vez de encolher.

## Paleta

### Base e identidade

| Token             | Valor     | Uso                               |
| ----------------- | --------- | --------------------------------- |
| `--canvas`        | `#F1EEE7` | fundo geral off-white quente      |
| `--surface`       | `#FBFAF7` | superfícies elevadas e campos     |
| `--surface-muted` | `#E9E5DC` | áreas secundárias e disabled      |
| `--ink`           | `#202522` | texto e grafite profundo          |
| `--ink-muted`     | `#6A6C66` | texto secundário com contraste AA |
| `--line`          | `#D8D3C8` | divisórias e bordas               |
| `--sidebar`       | `#222824` | navegação estrutural              |
| `--sidebar-muted` | `#AEB6AF` | texto secundário na sidebar       |
| `--primary`       | `#326655` | verde mineral para ação e foco    |
| `--primary-hover` | `#285446` | interação da cor primária         |
| `--primary-soft`  | `#E0EBE5` | fundo contextual primário         |
| `--accent`        | `#C86E4A` | terracota para seleção e destaque |
| `--accent-hover`  | `#A55436` | interação do terracota            |
| `--accent-light`  | `#E6B29D` | detalhes e ícones em fundo escuro |
| `--accent-soft`   | `#F6E7E0` | fundo sutil de seleção e badges   |

O verde mineral deve ocupar uma parcela pequena da tela. É reservado a ações primárias e contexto positivo. O terracota também é contido: identifica a rota ativa, pequenos marcadores, focus, badges e ações específicas. Nenhuma das duas cores deve dominar superfícies extensas.

### Status semânticos

| Status     | Token principal | Forma e ícone                                 |
| ---------- | --------------- | --------------------------------------------- |
| Saudável   | `#357052`       | `CircleCheck` + texto “Saudável”              |
| Atenção    | `#9A641F`       | `AlertTriangle` + texto “Atenção”             |
| Crítico    | `#AA4D40`       | `CircleX` ou `OctagonAlert` + label explícita |
| Informação | `#3F6D79`       | `Info` + texto contextual                     |
| Neutro     | cinza quente    | `CircleDot` + texto do estado                 |

Status nunca pode ser representado por um ponto colorido isolado. Em tabelas e alertas, incluir ícone e label legível.

## Tipografia

- **Manrope Variable:** interface, títulos, labels, tabelas e textos longos.
- **IBM Plex Mono Medium:** números, códigos, percentuais, atalhos e dados que exigem alinhamento tabular.

Hierarquia recomendada:

| Papel                | Tamanho   | Peso     | Observação                     |
| -------------------- | --------- | -------- | ------------------------------ |
| Título de página     | `30–34px` | 600      | tracking levemente negativo    |
| Título de seção      | `20px`    | 600      | curto e direto                 |
| Título de componente | `14px`    | 700      | não usar caixa alta            |
| Corpo                | `14px`    | 400–500  | line-height de 1.5 a 1.7       |
| Label                | `12px`    | 700      | sempre associada ao controle   |
| Eyebrow              | `11px`    | 700      | caixa alta e tracking moderado |
| Dado numérico        | `12–24px` | 500 mono | `tabular-nums` obrigatório     |

Não usar números gigantes como recurso visual. KPIs devem ser comparáveis e acompanhados de contexto.

## Espaçamento

A escala parte de 4px: `4, 8, 12, 16, 20, 24, 32, 40, 48`. Usar 12–16px entre elementos diretamente relacionados, 24px dentro de painéis e 32–40px entre seções.

O conteúdo principal usa largura padrão de até `1440px` e até `1600px` em telas de tabela; formulários ficam em `980px`. A sidebar ocupa `260px` e a topbar `60px`.

## Radius e sombras

| Token              | Valor             | Uso                                   |
| ------------------ | ----------------- | ------------------------------------- |
| `--radius-control` | `6px`             | inputs, botões e itens de navegação   |
| `--radius-panel`   | `10px`            | cards, tabelas e alerts               |
| `--radius-dialog`  | `14px`            | modais em primeiro plano              |
| `--shadow-low`     | `0 1px 2px`       | separação sutil de superfície         |
| `--shadow-overlay` | sombra de overlay | somente dialogs e camadas temporárias |

Não usar radius acima de 14px em superfícies de aplicação. Pílulas são reservadas a badges e status.

## Componentes

### Button

- `primary`: decisão principal do contexto;
- `accent`: ação institucional ou destaque pontual, como criar uma unidade;
- `secondary`: alternativa segura;
- `quiet`: ação de baixa ênfase;
- `danger`: ação destrutiva, sempre com texto explícito;
- `compact`: toolbars, paginação e tabelas.

Estados hover, focus-visible e disabled fazem parte do componente. Não criar mais de uma ação primária por agrupamento.

### Campos

`Input`, `Select`, `Textarea` e `Checkbox` usam controles HTML nativos. Labels são obrigatórias. Hint ou erro fica imediatamente abaixo do campo e se conecta por `aria-describedby`.

### Badge e StatusBadge

`Badge` comunica contexto; `StatusBadge` comunica estado operacional. Não trocar um pelo outro. Status possui ícone, texto e cor semântica.

### Card

Card agrupa uma unidade funcional: formulário, estado ou conjunto de controles. Conteúdo editorial, métricas e seções principais preferem áreas abertas e divisórias.

### Metric

Métricas usam número mono, label, variação com ícone e nota temporal. Devem aparecer em fileiras comparáveis, sem caixas individuais quando a separação por linha for suficiente.

### Table

Padrão desktop:

- header quente e discreto, em caixa alta pequena;
- ordenação por botão com ícone;
- hover de linha sutil;
- seleção por checkbox com label acessível;
- valor numérico alinhado à direita;
- status com `StatusBadge`;
- ação contextual no fim da linha;
- paginação e contagem abaixo da superfície.

No celular, transformar cada linha em resumo vertical com os campos de decisão. Scroll horizontal é fallback, não estratégia principal. Filtros se reorganizam em coluna e continuam visíveis.

### Dialog

Usa o elemento nativo `dialog`, com foco modal, fechamento por `Esc`, título associado e ações no rodapé. A largura máxima é restrita para evitar formulários extensos em modal.

### Estados

`LoadingState`, `EmptyState` e `ErrorState` ocupam a mesma área e usam mensagens acionáveis. Skeleton não simula conteúdo que a tela nunca terá. Erro oferece repetição segura quando aplicável.

### Alert

Alerts usam status semântico, título curto e consequência ou próximo passo. Vermelho é reservado a falhas que exigem intervenção.

### Sidebar e Topbar

A sidebar organiza, não domina. Ela agrupa Visão, Gestão da rede, Comercial, Operação e Organização; somente rotas funcionais são links. Capacidades futuras aparecem como “Em breve”, sem URL. Itens têm 32–36px de altura, ícones Lucide de 16px e agrupamentos por contexto. O item ativo recebe indicador lateral terracota e fundo discreto. A topbar mantém contexto de página e identidade do usuário em 60px; as ações contextuais pertencem ao cabeçalho da página.

## Ícones

Lucide React é a única biblioteca estrutural. Padrão: 16px, `strokeWidth` entre 1.8 e 2.2. Ícones decorativos recebem `aria-hidden`; botões somente com ícone exigem `aria-label`.

Emojis não são ícones de interface.

## Responsividade

- **Desktop (`≥1024px`)**: sidebar persistente, conteúdo completo e filtros horizontais.
- **Tablet (`768–1023px`)**: sidebar em drawer, tabela ainda disponível quando houver largura suficiente.
- **Celular (`<768px`)**: sidebar em drawer com overlay; métricas em duas colunas; filtros empilhados; tabela substituída por resumos verticais; ações quebram linha sem overflow.

## Acessibilidade

- contraste mínimo AA para texto funcional;
- foco visível em todos os controles;
- navegação e diálogo acessíveis por teclado;
- labels programáticas e mensagens associadas;
- disabled visual e semanticamente ativo;
- `aria-current` na navegação selecionada;
- informação não depende somente de cor;
- touch targets de pelo menos 32px em controles compactos e 40px em ações principais.

## Página de validação

`/design-system` é uma rota interna temporária. Ela reúne shell, paleta, botões, campos, filtros, badges, métricas, estados, alerts e dialog. Seu conteúdo é apenas uma referência visual e não representa dados ou módulos operacionais já implementados.

Quando o primeiro módulo real for iniciado, a rota deve continuar disponível durante a maturação do sistema visual e ser removida ou protegida antes da produção pública.

## Antipadrões

- gradiente decorativo como fundo de produto;
- glassmorphism ou blur fora da topbar transitória;
- grandes blocos arredondados sem função;
- cada conteúdo dentro de um card;
- cor primária usada como preenchimento dominante;
- múltiplas bibliotecas de ícones;
- status representado apenas por cor;
- tabela comprimida em telas pequenas;
- copy genérica como “potencialize seus resultados”.
