// Textos de ajuda do app: o que cada página e cada etapa faz. Mudou uma funcionalidade? Ajuste aqui.
import type { Role } from "@/lib";

export type HelpPage = "inicio" | "pipeline" | "time" | "como";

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
      "Os cartões do topo resumem a carteira: deals abertos, receita esperada em 90 dias, deals para fechar agora (nota A), deals para reativar ou encerrar e deals sem conta.",
      "A faixa colorida mostra quantos deals há em cada nota. Clique numa nota para ver só ela.",
      "Na lista, cada linha traz a nota, a palavra de ação (o que fazer agora) e o principal motivo. Clique na linha para ver todos os motivos.",
      "Para mover um deal de etapa, registrar ganho ou perda ou editar dados, use o Pipeline.",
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
  time: {
    summary: "Visão do time (manager) ou dos escritórios (diretoria): carteira, ganhos, ciclo e vencidos por pessoa.",
    steps: [
      "Os cartões do topo somam a carteira aberta, os ganhos, o win rate, o ciclo de venda e os vencidos.",
      "Os gráficos comparam vendedores (ou escritórios e managers, na diretoria). O valor aparece sempre em texto.",
      "Diferença de win rate entre pessoas é ruído neste dataset. Use o painel para achar carteiras com muitos vencidos ou sem nota A, não para ranquear pessoas.",
      "Na tabela, clique no cabeçalho de uma coluna para ordenar. A diretoria filtra por região no topo.",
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
  { page: "Painel do time", text: "comparativo do time ou dos escritórios", teamOnly: true },
  { page: "Como o score funciona", text: "a regra da nota, explicada" },
];
