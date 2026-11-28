# Process log · Etapa 4–7 — Tags, kanban, acessos e arquitetura (2026-11-28)

**Pedido do Raphael (resumo fiel):** definir tags dos cards (nome da empresa, nota com letra e cor, prazo, sugestão de ação como follow-up ou reativar); kanban com 4 etapas, cards expansíveis, editáveis e móveis; filtros; acessos por vendedor (escritório), manager (todos + resultado por vendedor) e diretoria; preparar a estrutura de dados; guardar a documentação; propor a estrutura de multiagentes.
**Ferramenta:** Claude (thread de projeto), Python/pandas, Playwright para o print.

## Iteração 11
1. Regras das tags escritas como código (`scoring/tags.py`) e rodadas nos 2.089 deals, com asserts de cobertura. ✓
2. **Bug na 1ª execução:** conta vazia vem como NaN, que o Python trata como verdadeiro; o fallback não aplicava. Corrigido com `isinstance(str)`.
3. **Contraste:** as cores B (#EA580C, 3,56) e C (#CA8A04, 2,94) reprovam no WCAG AA com texto branco. Proposta de tons mais escuros, todos ≥ 4,9.
4. **Fallback de nome** repete 1.267 vezes no mesmo vendedor → `#id` sempre visível.
5. **Achados de dados para a UI:** todo Prospecting está no escritório Central; 5 vendedores sem nenhum deal; Won/Lost somam 6.711, então abrem filtradas em 90 dias.
6. Tag "Atenção" (91–105 dias) criada como aviso antecipado; ação dos vencidos dividida por valor (Reativar vs Revisar ou encerrar).
7. Arquitetura: regra M1 portada para TS com teste de paridade, porque a nota precisa ser recalculada quando o card é movido.

## Pendente com o Raphael
Escopo do manager, permissão de edição do vendedor, persistência sem banco, repositório (fork).

## Iteração 12 — respostas do Raphael
- Manager vê só o time; vendedor vê o escritório inteiro; sem login.
- Raphael achava que os deals não tinham vendedor. Checado: `sales_agent` está preenchido em 8.800/8.800 deals; o escritório vem do vendedor. Spec corrigida.
- Fonte dos dados: CSVs versionados no repo. API do Kaggle exige token pessoal, então fica só como script opcional de atualização.
- **Correção do Raphael (19:09):** sabendo que todo deal tem vendedor, o vendedor vê **só os próprios deals**, não o escritório. Acesso simplificado para 1 regra de filtro por perfil (vendedor → sales_agent, manager → time, diretoria → tudo).
