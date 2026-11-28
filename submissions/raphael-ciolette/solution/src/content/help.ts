// Textos de ajuda do app: o que cada página e cada etapa faz. Mudou uma funcionalidade? Ajuste aqui.
import type { Role } from "@/lib";

export type HelpPage = "inicio" | "inicioExec" | "pipeline" | "vendas" | "relatorios" | "time" | "como" | "config";

export interface PageHelpText {
  /** uma linha, sempre visível */
  summary: string;
  /** passo a passo, aberto pelo "Como usar" */
  steps: string[];
}

export const PAGE_HELP: Record<HelpPage, PageHelpText> = {
  inicio: {
    summary: "Sua fila de trabalho: os deals abertos na ordem em que vale a pena atender, começando pela nota A.",
    steps: [
      "Os cartões do topo resumem a carteira: deals abertos, esperado em negociação e, à parte, esperado em prospecção (premissa de 41%), deals para fechar agora (nota A), deals para reativar ou encerrar e deals sem conta.",
      "A faixa colorida mostra quantos deals há em cada nota. Clique numa nota para ver só ela.",
      "Na lista, cada linha traz a nota, a palavra de ação (o que fazer agora) e o principal motivo.",
      "Clique num deal para abrir a ficha, a mesma do Pipeline: dados, motivos da nota, observações, “Mover para…”, “Editar” e “Abrir no Pipeline”.",
    ],
  },
  inicioExec: {
    summary: "Visão executiva: a diretoria vê a operação inteira e as regionais; o manager vê o time e cada vendedor.",
    steps: [
      "Os cartões do topo somam oportunidades (abertas, ganhas e perdidas), faturamento de 2017, ticket médio, win rate com o ciclo, esperado em negociação e, à parte, esperado em prospecção (premissa de 41%).",
      "Diretoria: cada regional tem um cartão com faturamento, vendas, ticket, win rate, ciclo, carteira, esperado, nota A e deals para reativar ou encerrar. Abaixo, a mesma leitura por manager.",
      "Manager: a tabela mostra cada vendedor do time com faturamento, vendas, ticket, win rate, ciclo e carteira.",
      "O win rate vem sempre com a quantidade de fechados entre parênteses: diferenças pequenas entre pessoas são ruído neste dataset, não ranking.",
      "“Carteira por lead score” mostra quantos deals há em cada nota, o valor médio, a chance média e a receita esperada; “Produtos mais vendidos” traz vendas, faturamento, ticket e win rate por produto.",
      "No fim, a fila de prioridade (nota A aberta; abra as outras notas no cabeçalho de cada grupo). Clique num deal para abrir a ficha.",
    ],
  },
  pipeline: {
    summary: "Seus deals por etapa. Arraste um cartão para outra coluna e a nota é recalculada na hora.",
    steps: [
      "Prospecção: deal sem data de engajamento. Próximo passo: engajar o cliente (não dá para ir direto para Ganho).",
      "Em negociação: deal engajado. Até 105 dias está no ciclo, de 106 a 138 dias a janela está fechando e depois de 138 dias está vencido.",
      "Ganho: pede o valor fechado (sugerimos o preço de tabela). Perdido: pede o motivo da perda.",
      "Clique no cartão para abrir a ficha completa: dados do deal, do cliente e do responsável, motivos da nota e histórico.",
      "Na ficha, “Mover para…” muda a etapa sem arrastar (teclado e celular) e “Editar” troca conta, produto e observações. Só o manager reabre um deal fechado.",
      "Use « no topo de uma coluna para minimizá-la e deixar o quadro mais limpo; clique na barra para abrir de novo.",
      "Os filtros ficam abaixo dos KPIs e mudam os números. Nota e ação valem para os abertos; “Fechados” define o período de Ganho e Perdido; a busca acha conta, produto, vendedor ou id.",
    ],
  },
  vendas: {
    summary: "As vendas fechadas no período: quanto, de quais produtos, para quais clientes e por quem.",
    steps: [
      "Os cartões do topo mostram vendas, receita fechada (e quanto ficou acima ou abaixo do preço de tabela), ticket médio, ciclo e o produto mais vendido.",
      "Os filtros ficam abaixo dos KPIs: período, produto e busca. Manager filtra por vendedor; diretoria também por região e manager.",
      "Os gráficos mostram vendas por produto, receita por mês e principais clientes (e vendedores, para manager e diretoria).",
      "Clique numa venda da tabela para ver a ficha completa: deal, cliente, responsável, dificuldade e observação do fechamento.",
      "“Exportar CSV” baixa as vendas filtradas para abrir no Excel.",
    ],
  },
  relatorios: {
    summary: "Indicadores da carteira e dos fechamentos, com gráficos, leitura automática e exportação.",
    steps: [
      "Os cartões do topo resumem carteira aberta, esperado em negociação, esperado em prospecção (premissa de 41%, à parte), realizado no período, win rate com o ciclo e a parte da carteira para reativar ou encerrar.",
      "“Indicadores” traz a leitura dos números em frases, com a ação sugerida.",
      "Os gráficos cobrem receita por mês, esperado × realizado, funil, win rate por produto, carteira por nota e por ação, objeções de perda e dificuldade dos ganhos.",
      "Manager vê a tabela por vendedor; diretoria, por escritório (ou por manager, ao escolher uma região).",
      "“Exportar dados” baixa os deals abertos e os fechados do período, com nota, ação, valores e responsáveis.",
    ],
  },
  time: {
    summary: "Visão do time (manager) ou dos escritórios (diretoria): carteira, ganhos, ciclo e vencidos por pessoa.",
    steps: [
      "Os cartões do topo somam a carteira aberta, os ganhos, o win rate, o ciclo de venda e os vencidos.",
      "Os gráficos comparam vendedores (ou escritórios e managers, na diretoria). O valor aparece sempre em texto.",
      "Diferença de win rate entre pessoas é ruído neste dataset. Use o painel para achar carteiras com muitos vencidos ou sem nota A, não para ranquear pessoas.",
      "Na tabela, clique no cabeçalho de uma coluna para ordenar. A diretoria filtra por região no topo.",
    ],
  },
  config: {
    summary: "Data do app, rotina diária e seus alertas personalizados.",
    steps: [
      "Data do app: o dataset para em 31/12/2017. “Avançar 1 dia” ou “7 dias” anda no calendário a partir daí; a idade dos deals aumenta e nota, ação e ordem são recalculadas. As datas seguem a lógica do dataset, não são reais.",
      "Rotina diária: roda ao avançar o dia (ou em “Rodar rotina de hoje”). Atualiza as palavras de ação e aplica as regras ligadas, só nos deals que você pode editar.",
      "Regras de movimento começam desligadas. Ligue e ajuste o prazo; cada deal movido fica no histórico como “Rotina diária”.",
      "Alertas: escolha ação, nota, valor mínimo, produto (e vendedor, para manager e diretoria). Os ativos aparecem no Início com os deals encontrados.",
      "A diretoria vê a data, o log e os próprios alertas, mas a rotina não move deals por ela (só leitura).",
    ],
  },
  como: {
    summary: "A regra da nota em uma frase: momento do deal (idade) × valor (preço do produto), sem IA dentro do app.",
    steps: [
      "Momento: quantos dias o deal está em negociação. Depois de 138 dias nenhum deal do histórico foi ganho.",
      "Valor: preço de tabela do produto, em três faixas (até US$ 500, até US$ 3 mil, acima disso).",
      "A matriz cruza os dois e dá a nota de A a E. A ordem de atendimento desempata pela receita esperada.",
      "Vendedor, produto, conta e setor não mudam a nota: testamos e não preveem o fechamento.",
    ],
  },
};

/** Legenda das notas (mesma ordem e cores do app). */
export const GRADE_HELP: { grade: "A" | "B" | "C" | "D" | "E"; text: string }[] = [
  { grade: "A", text: "Fechar agora: no ciclo e valor alto" },
  { grade: "B", text: "Aquecendo: no ciclo e valor médio, ou janela fechando e valor alto" },
  { grade: "C", text: "Morno: no ciclo e valor baixo, janela fechando e valor médio, prospecção de valor alto ou vencido de valor alto (reativar)" },
  { grade: "D", text: "Frio: janela fechando e valor baixo, prospecção de valor médio ou vencido de valor médio/baixo (revisar)" },
  { grade: "E", text: "Prospecção de baixo valor: engajar em lote" },
];

/** O que cada perfil vê e pode fazer (tela de acesso). */
export const ROLE_HELP: Record<Role, string> = {
  seller: "Vê só os próprios deals. Move, registra ganho ou perda e edita.",
  manager: "Vê o time do escritório, filtra por vendedor, reabre deals e troca o vendedor.",
  director: "Vê os 3 escritórios e o painel comparativo. Só leitura.",
};

/** Mapa rápido das páginas (tela de acesso). */
export const PAGES_HELP: { page: string; text: string; teamOnly?: boolean }[] = [
  { page: "Início", text: "fila de trabalho em ordem de prioridade" },
  { page: "Pipeline", text: "quadro por etapa: arrastar, ganho, perda e edição" },
  { page: "Vendas", text: "vendas fechadas, produtos, clientes e exportação" },
  { page: "Relatórios", text: "KPIs, gráficos, indicadores e exportação" },
  { page: "Painel do time", text: "comparativo do time ou dos escritórios", teamOnly: true },
  { page: "Como o score funciona", text: "a regra da nota, explicada" },
  { page: "Configurações", text: "data do app, rotina diária e alertas" },
];
