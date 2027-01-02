# dsh-store-replenish

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Store-SKU replenishment suggestions, per-store replenishment plans, and formula-safe replenishment CSV exports from local files.

![dsh-store-replenish tool card](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)

## Overview

`dsh-store-replenish` is a local DeepSeek Harness (DSH) plugin for retail chains and multi-store inventory teams. It reads a 10-column store-SKU sales and inventory CSV, computes MOQ-rounded replenishment quantities, flags stockout and slow-moving risks, aggregates per-store plans by urgency, and exports a standardized 13-column CSV.

## Quick Start

### 1. Install the plugin

```bash
dsh plugin add dsh-store-replenish
```

### 2. Run with the bundled sample

Ask DeepSeek Harness in chat:

> Using the bundled 2-store × 8-SKU sales and inventory CSV, calculate 30-day replenishment suggestions, summarize per-store plans, and export the replenishment CSV.

The plugin reads `samples/quickstart/input/store-replenish.csv`, flags stockout risks, and exports the replenishment CSV to `$DSH_HOME/dsh-store-replenish/exports/`.

![dsh-store-replenish quickstart example](docs/assets/quickstart.png)

## Core Capabilities

- **Deterministic replenishment math**: `replenish_suggest` computes `target = avg_daily * (cycle_days + safety_days)`, subtracts `stock_qty + in_transit`, and rounds up to an integer multiple of `moq`.
- **Inventory risk flags**: Automatically tags `stockout_now`, `stockout_risk`, and `slow_moving` (>60 days of stock cover).
- **Priority-sorted store plans**: `replenish_plan` aggregates per store and sorts by `stockout_now` → `stockout_risk` → replenishment value → store name.
- **Formula-safe CSV export**: `replenish_export` writes a fixed 13-column CSV (`include_zero` defaults to `false`), neutralizes spreadsheet formula prefixes, and returns a `sha256` digest.

## How It Works

With zero runtime dependencies and full offline execution, the plugin parses a 10-column CSV (accepting both English headers and Chinese aliases), calculates SKU-level gaps and risk tags, aggregates store totals, and writes validated CSV exports to the local exports directory.

![dsh-store-replenish workflow](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## Commands, Tools & UI

| Tool | Risk Level | Purpose |
|---|---|---|
| `replenish_suggest` | R0 (Read-only) | Calculates per-SKU replenishment quantities and risk flags for a given `window_days` |
| `replenish_plan` | R0 (Read-only) | Aggregates replenishment orders per store sorted by stockout urgency and value |
| `replenish_export` | R1 (Local write) | Exports a fixed 13-column CSV to the local export directory and returns its `sha256` |

See [docs/configuration.md](docs/configuration.md) for full CSV schemas, formulas, and error codes.

## Configuration

Works out of the box with no config file. Set `DSH_STORE_REPLENISH_HOME` to override the default export root (`$DSH_HOME/dsh-store-replenish`). Full details are in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Offline only**: Makes no network requests and connects to no external ERP/POS APIs.
- **Input size limit**: CSV files up to **20 MB** are supported.
- **Path confinement & CSV safety**: Exports are restricted to `$DSH_HOME/dsh-store-replenish/exports/` with spreadsheet formula neutralization.
- **Fail-fast validation**: Invalid quantities (`E_REPL_QTY`), malformed rows (`E_REPL_CSV_ROW`), empty files (`E_REPL_EMPTY`), and invalid paths (`E_REPL_PATH_INVALID`) fail immediately.

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node.js `^24.22.3 || >=26.13.1` · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **2,947** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-store-replenish); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Extensions & Advanced Usage

- Adjust `window_days` (`1–3650`, default `30`) to compare promotional spikes against steady-state demand.
- Pass `include_zero: true` to `replenish_export` when you need a complete SKU snapshot including zero-order rows.
- Feed exported CSVs directly into downstream ordering or approval systems.

## FAQ

**Q: Are Chinese CSV column headers supported?**
A: Yes. All 10 required columns support both standard English headers and Chinese aliases (see [docs/configuration.md](docs/configuration.md)).

**Q: Why are unit prices stored in cents (`unit_price_cents`)?**
A: Integer cents prevent floating-point rounding drift across store-level totals.

**Q: Why are zero-replenishment SKUs omitted from the exported CSV?**
A: `include_zero` defaults to `false`; set `include_zero: true` to include every SKU.

## Ecosystem & Interoperability

- Pairs with [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) to normalize multi-format operational spreadsheets before computing store replenishment.
- Browse all 99 PerryLink DSH plugins in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

`pnpm run check` executes `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate`.

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
