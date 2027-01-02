# Store replenish

A local, offline DeepSeek Harness plugin for retail chains and multi-store inventory teams. It reads a 10-column store-SKU sales and inventory CSV, computes MOQ-rounded replenishment quantities, flags stockout and slow-moving risks, aggregates urgency-sorted per-store plans, and exports a formula-safe 13-column replenishment CSV.

![dsh-store-replenish tool card](assets/dsh-store-replenish-tool-card-2026-12-13.png)

## When to Use

- **Daily / weekly replenishment math**: Calculate target stock for any sales window (`window_days` `1–3650`, default `30`), deduct on-hand and in-transit stock, and round up to integer multiples of `moq`.
- **Stockout & slow-mover triage**: Automatically tag `stockout_now`, `stockout_risk`, and `slow_moving` (>60 days of stock cover).
- **Urgency-first store plans**: Aggregate totals per store sorted by `stockout_now` → `stockout_risk` → replenishment value → store name.
- **Safe downstream CSV export**: Export a fixed 13-column CSV (`include_zero` defaults to `false`) with spreadsheet formula neutralization and a `sha256` digest.

## Try This First After Install

> Using the bundled 2-store × 8-SKU sales and inventory CSV, calculate 30-day replenishment suggestions, summarize per-store plans, and export the replenishment CSV.

*(Bundled sample: `samples/quickstart/input/store-replenish.csv`)*

![dsh-store-replenish quickstart example](assets/quickstart.png)

## Tools Included

| Tool | Risk Level | Purpose |
| :--- | :--- | :--- |
| `replenish_suggest` | R0 (Read-only) | Parses a 10-column CSV (English headers or Chinese aliases) and computes per-SKU replenishment quantities and risk flags |
| `replenish_plan` | R0 (Read-only) | Aggregates per-store replenishment counts and integer-cent values sorted by stockout urgency and value |
| `replenish_export` | R1 (Local write) | Writes a fixed 13-column formula-safe CSV to `$DSH_HOME/dsh-store-replenish/exports/` and returns its `sha256` |

## Permissions & Security Boundaries

- **Offline & zero runtime dependencies**: `network: false`, `external: []`; never contacts external ERP or POS endpoints.
- **Confined local writes**: Writes only to `$DSH_HOME/dsh-store-replenish/exports/` (configurable via `DSH_STORE_REPLENISH_HOME`).
- **Fail-fast validation & exact totals**: Enforces a 20 MB CSV cap, stores prices in integer cents (`unit_price_cents`), and fails immediately on `E_REPL_QTY`, `E_REPL_CSV_ROW`, `E_REPL_EMPTY`, or `E_REPL_PATH_INVALID`.
