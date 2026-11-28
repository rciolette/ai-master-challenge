// Espaço reservado para os insights da thread "Analisar perfil de clientes e performance do time".
// Preencher este array (texto curto, com o número que sustenta) e o painel mostra automaticamente.
// `scope`: onde aparece. `office`/`manager` opcionais restringem a quem vê.
export interface Insight {
  id: string;
  scope: "inicio" | "time" | "diretoria";
  title: string;
  body: string;
  office?: "Central" | "East" | "West";
  manager?: string;
}

export const INSIGHTS: Insight[] = [];
