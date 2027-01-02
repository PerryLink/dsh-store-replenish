# Changelog

## [Unreleased]

## [0.2.17] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.16] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.15] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.14] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.13] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.12] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.2.11] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.10] - 2026-12-15

### Fixed

- Release 0.2.10: five-language README current-version lines (including the Hindi standard wording) now match `package.json` at 0.2.10.
- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.2.9] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-store-replenish-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `replenish_suggest` output. The session runs the tool for real on the repo's own synthetic sample `samples/quickstart/input/store-replenish.csv` (30-day window: 16 store-SKU rows, 11 order lines, 398 units, ¥4,768.80, 2 stockout risks, 1 slow-moving), followed by `replenish_plan`, the same construction path as `samples/quickstart/run.mjs`. `capture.json` (new) and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version lines synced to 0.2.9. Generated banner/flow/demo images stay in `docs/assets/` as illustrative mockups. No code/API change.

## [0.2.8] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.2.7] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.6] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.5] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.4] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.3] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.2] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.1] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.0] — 2026-11-13

### Breaking

- **Tool names now use an underscore separator instead of a dot.** The three tools are `replenish_suggest`, `replenish_plan` and `replenish_export`; previously the same names were joined by `.` after the `replenish` prefix. Providers validate `tools[].name` against `^[a-zA-Z0-9_-]+$`; a dot made the whole `tools` array invalid, so the plugin registered but every request carrying its tools was rejected with `Invalid 'tools[N].name'`. This is a minor bump because tool names are part of the 0.1.0 compatibility promise — update prompts, saved calls and permission rules that still use the old dotted spelling. There are no deprecated dotted aliases: only the three underscore names are registered.
- `test/tool-name-wire.test.mjs` pins the wire pattern, the absence of dots, the `replenish_` namespace and name uniqueness, so a new tool cannot reintroduce a dotted name.
- Earlier changelog entries use the underscore spelling, so a repository-wide search no longer finds dotted tool names.

## [0.1.0] — 2026-11-03

### Stable

- First non-alpha release: tool names and the CLI surface are covered by a
  compatibility promise (breaking changes require a minor bump).
- Ships a quickstart sample, a one-line prompt, a permission block and real captures.

## 0.1.0-alpha.1 — 2026-11-03

- First public alpha of `dsh-store-replenish`.
- `replenish_suggest`: store-SKU sales/inventory CSV ingest, daily average over a declared `window_days` (default 30), target stock from cycle days plus safety days, MOQ-rounded suggested quantity, estimated value, slow-moving flag (turnover > 60 days) and stockout-risk/stockout-now flags.
- `replenish_plan`: per-store aggregation (SKU count, order lines, total units, estimated amount, risk and slow-moving counts, risk level) ranked by stockout risk.
- `replenish_export`: fixed 13-column Chinese replenishment CSV under `$DSH_HOME/dsh-store-replenish/exports/`, optional `include_zero`, safe-path checks and sha256 metadata.
- Synthetic 2-store × 8-SKU quickstart (1 slow-moving, 2 stockout risks), real-output golden file, real terminal screenshot and acceptance evidence.
- Local only: no network, no model call, no upload, no purchase order.
