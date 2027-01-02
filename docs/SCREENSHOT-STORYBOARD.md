# Screenshot Storyboard — dsh-store-replenish

> Target viewport: `1440x900` (DSH Desktop light theme, sanitized sample paths, zero personal/PII data).

## Shot 1 — Tool Card & Capability Overview
- **Existing asset**: `docs/assets/dsh-store-replenish-tool-card-2026-12-13.png`
- **Focus**: Plugin identity, 3 registered tools (`replenish_suggest`, `replenish_plan`, `replenish_export`), R0/R1 risk levels, and offline local boundary.

## Shot 2 — Quickstart 2-Store × 8-SKU Replenishment Run
- **Existing asset**: `docs/assets/quickstart.png`
- **Input sample**: `samples/quickstart/input/store-replenish.csv`
- **Prompt**: "用这份 2 门店 × 8 SKU 的销售库存表，按 30 天窗口算补货建议，汇总成门店补货单并导出补货 CSV。"
- **Expected highlights**: Per-SKU MOQ-rounded order quantities, `stockout_now` / `stockout_risk` / `slow_moving` flags, urgency-sorted store summary, and exported 13-column CSV path with `sha256` digest.

## Shot 3 — Replenishment Data Flow Diagram
- **Existing asset**: `docs/assets/dsh-store-replenish-flow-v5-light.svg`
- **Focus**: 10-column CSV ingest (English + Chinese aliases) → target stock & MOQ calculation → store priority aggregation → formula-safe 13-column CSV export under `$DSH_HOME/dsh-store-replenish/exports/`.
