# dsh-store-replenish

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

ローカルファイルから店舗・SKU ごとの発注推奨、店舗別補充計画、数式インジェクション対策済みの補充 CSV を生成します。

![dsh-store-replenish ツールカード](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)

## 概要

`dsh-store-replenish` は、小売チェーンおよび多店舗在庫チーム向けのローカル DeepSeek Harness（DSH）プラグインです。10 列の店舗-SKU 販売・在庫 CSV を読み込み、MOQ 単位で切り上げた補充数量を計算して欠品・滞留リスクを付与し、緊急度順に集計した店舗別計画と標準 13 列 CSV を出力します。

## クイックスタート

### 1. プラグインをインストール

```bash
dsh plugin add dsh-store-replenish
```

### 2. 同梱サンプルで試す

DeepSeek Harness のチャットで次のように入力します：

> Using the bundled 2-store × 8-SKU sales and inventory CSV, calculate 30-day replenishment suggestions, summarize per-store plans, and export the replenishment CSV.

プラグインは `samples/quickstart/input/store-replenish.csv` を読み込み、欠品リスクを判定して `$DSH_HOME/dsh-store-replenish/exports/` に補充 CSV を出力します。

![dsh-store-replenish クイックスタート例](docs/assets/quickstart.png)

## 主な機能

- **決定論的な補充計算**: `replenish_suggest` は `target = avg_daily * (cycle_days + safety_days)` を算出し、`stock_qty + in_transit` を差し引いた上で `moq` の整数倍へ切り上げます。
- **在庫リスクフラグ**: `stockout_now`、`stockout_risk`、`slow_moving`（在庫回転日数 > 60 日）を自動付与します。
- **優先度順の店舗別計画**: `replenish_plan` は店舗単位で集計し、`stockout_now` → `stockout_risk` → 補充金額 → 店舗名の順に並べ替えます。
- **数式安全な CSV 出力**: `replenish_export` は固定 13 列 CSV（`include_zero` デフォルト `false`）を書き出し、表計算の数式プレフィックスを無害化して `sha256` を返します。

## 動作の仕組み

ランタイム依存ゼロかつ完全オフラインで動作し、英語ヘッダーと中国語エイリアスに対応した 10 列 CSV を解析して SKU ごとの不足量とリスクを算出、店舗合計を集計した上で検証済み CSV をローカル出力ディレクトリに保存します。

![dsh-store-replenish ワークフロー](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## コマンド・ツール・UI

| ツール | リスクレベル | 用途 |
|---|---|---|
| `replenish_suggest` | R0（読み取り専用） | 指定した `window_days` で SKU 別補充数量とリスクフラグを算出 |
| `replenish_plan` | R0（読み取り専用） | 欠品緊急度と金額順に店舗別補充オーダーを集計 |
| `replenish_export` | R1（ローカル書き込み） | 固定 13 列 CSV をローカル出力ディレクトリに保存し `sha256` を返却 |

完全な CSV スキーマ、計算式、エラーコードは [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

設定ファイル不要ですぐに利用できます。既定の出力ルート（`$DSH_HOME/dsh-store-replenish`）を変更する場合は環境変数 `DSH_STORE_REPLENISH_HOME` を設定します。詳細は [docs/configuration.md](docs/configuration.md) に記載しています。

## セキュリティ境界・権限・既知の制限

- **完全オフライン**: ネットワーク通信を行わず、外部 ERP/POS API に接続しません。
- **入力サイズ上限**: 最大 **20 MB** の CSV ファイルに対応します。
- **出力パス制限と CSV 安全性**: 出力先は `$DSH_HOME/dsh-store-replenish/exports/` に限定され、表計算ソフトの数式プレフィックスを無害化します。
- **フェイルファスト検証**: 不正数量（`E_REPL_QTY`）、不正行（`E_REPL_CSV_ROW`）、空ファイル（`E_REPL_EMPTY`）、不正パス（`E_REPL_PATH_INVALID`）は即座にエラー終了します。

## 互換性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node.js `^24.22.3 || >=26.13.1` · ランタイム依存ゼロ
<!-- /automd:compat -->

## 拡張と高度な使い方

- `window_days`（`1–3650`、既定 `30`）を調整して、販促期の急増需要と通常需要を比較できます。
- 発注不要の SKU を含む全量スナップショットが必要な場合は、`replenish_export` に `include_zero: true` を指定してください。
- 出力 CSV はそのまま下流の発注・承認システムへ取り込めます。

## FAQ

**Q: 中国語の CSV 列ヘッダーは使えますか？**
A: はい。必須 10 列すべてで標準の英語ヘッダーと中国語エイリアスの両方に対応しています（[docs/configuration.md](docs/configuration.md) を参照）。

**Q: 単価を整数セント（`unit_price_cents`）で保持するのはなぜですか？**
A: 浮動小数点の丸め誤差を防ぎ、店舗別合計金額を正確に一致させるためです。

**Q: 補充数量が 0 の SKU が出力 CSV に含まれないのはなぜですか？**
A: `include_zero` の既定値が `false` のためです。全 SKU を含めるには `include_zero: true` を指定してください。

## エコシステムと相互運用性

- `dsh-table-ingest` など PerryLink の表整形・小売系 DSH プラグインと組み合わせ、複数形式の業務帳票を正規化してから店舗補充を計算できます。
- 全 99 の PerryLink DSH プラグインは [docs/family.md](docs/family.md) で一覧できます。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

`pnpm run check` は `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate` を実行します。

ライセンスは [Apache-2.0](LICENSE) です。

<!-- automd:footer -->
<!-- /automd:footer -->
