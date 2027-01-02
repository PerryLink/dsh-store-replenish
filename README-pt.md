# dsh-store-replenish

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Sugestões de reposição loja-SKU, planos de reposição por loja e exportações CSV seguras contra fórmulas a partir de arquivos locais.

![dsh-store-replenish tool card](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)

## Visão geral

`dsh-store-replenish` é um plugin local do DeepSeek Harness (DSH) para redes varejistas e equipes de estoque multiloja. Ele lê um CSV de vendas e estoque loja-SKU de 10 colunas, calcula quantidades de reposição arredondadas ao MOQ, sinaliza riscos de ruptura e giro lento, agrega planos por loja conforme a urgência e exporta um CSV padronizado de 13 colunas.

## Início rápido

### 1. Instale o plugin

```bash
dsh plugin add dsh-store-replenish
```

### 2. Execute com o exemplo incluído

Peça ao DeepSeek Harness no chat:

> Using the bundled 2-store × 8-SKU sales and inventory CSV, calculate 30-day replenishment suggestions, summarize per-store plans, and export the replenishment CSV.

O plugin lê `samples/quickstart/input/store-replenish.csv`, sinaliza riscos de ruptura e exporta o CSV de reposição para `$DSH_HOME/dsh-store-replenish/exports/`.

![dsh-store-replenish quickstart example](docs/assets/quickstart.png)

## Capacidades principais

- **Matemática determinística de reposição**: `replenish_suggest` calcula `target = avg_daily * (cycle_days + safety_days)`, subtrai `stock_qty + in_transit` e arredonda para cima para um múltiplo inteiro de `moq`.
- **Sinalizadores de risco de estoque**: Marca automaticamente `stockout_now`, `stockout_risk` e `slow_moving` (>60 dias de cobertura de estoque).
- **Planos por loja ordenados por prioridade**: `replenish_plan` agrega por loja e ordena por `stockout_now` → `stockout_risk` → valor de reposição → nome da loja.
- **Exportação CSV segura contra fórmulas**: `replenish_export` grava um CSV fixo de 13 colunas (`include_zero` padrão `false`), neutraliza prefixos de fórmulas de planilha e retorna um resumo `sha256`.

## Como funciona

Com zero dependências de execução e operação totalmente offline, o plugin analisa um CSV de 10 colunas (aceitando cabeçalhos em inglês e aliases em chinês), calcula lacunas por SKU e rótulos de risco, agrega totais por loja e grava exportações CSV validadas no diretório local de exportação.

![dsh-store-replenish workflow](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## Comandos, ferramentas e interface

| Ferramenta | Nível de risco | Finalidade |
|---|---|---|
| `replenish_suggest` | R0 (Somente leitura) | Calcula quantidades de reposição e sinalizadores de risco por SKU para um `window_days` informado |
| `replenish_plan` | R0 (Somente leitura) | Agrega pedidos de reposição por loja ordenados por urgência de ruptura e valor |
| `replenish_export` | R1 (Escrita local) | Exporta um CSV fixo de 13 colunas para o diretório local de exportação e retorna seu `sha256` |

Consulte [docs/configuration.md](docs/configuration.md) para esquemas CSV completos, fórmulas e códigos de erro.

## Configuração

Funciona imediatamente sem arquivo de configuração. Defina `DSH_STORE_REPLENISH_HOME` para substituir a raiz de exportação padrão (`$DSH_HOME/dsh-store-replenish`). Detalhes completos em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente offline**: Não faz requisições de rede nem se conecta a APIs externas de ERP/POS.
- **Limite de tamanho de entrada**: Arquivos CSV de até **20 MB** são suportados.
- **Confinamento de caminho e segurança CSV**: As exportações ficam restritas a `$DSH_HOME/dsh-store-replenish/exports/` com neutralização de fórmulas de planilha.
- **Validação fail-fast**: Quantidades inválidas (`E_REPL_QTY`), linhas malformadas (`E_REPL_CSV_ROW`), arquivos vazios (`E_REPL_EMPTY`) e caminhos inválidos (`E_REPL_PATH_INVALID`) falham imediatamente.

## Compatibilidade

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Zero dependências de execução
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **2,947** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-store-replenish); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- Ajuste `window_days` (`1–3650`, padrão `30`) para comparar picos promocionais com a demanda estável.
- Passe `include_zero: true` para `replenish_export` quando precisar de um retrato completo de SKUs incluindo linhas com pedido zero.
- Alimente os CSVs exportados diretamente em sistemas posteriores de pedidos ou aprovação.

## Perguntas frequentes

**P: Cabeçalhos de coluna CSV em chinês são suportados?**
R: Sim. Todas as 10 colunas obrigatórias suportam tanto cabeçalhos padrão em inglês quanto aliases em chinês (consulte [docs/configuration.md](docs/configuration.md)).

**P: Por que os preços unitários são armazenados em centavos (`unit_price_cents`)?**
R: Centavos inteiros evitam desvios de arredondamento de ponto flutuante nos totais por loja.

**P: Por que SKUs com reposição zero são omitidos do CSV exportado?**
R: `include_zero` tem padrão `false`; defina `include_zero: true` para incluir todos os SKUs.

## Ecossistema e interoperabilidade

- Combina com [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) para normalizar planilhas operacionais multiformato antes de calcular a reposição por loja.
- Explore todos os 99 plugins PerryLink DSH em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

`pnpm run check` executa `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate`.

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
