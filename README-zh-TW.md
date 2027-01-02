# dsh-store-replenish

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

依據本機門市-SKU 銷售庫存 CSV 計算補貨建議、彙總門市補貨計畫，並匯出防公式注入的補貨 CSV。

![dsh-store-replenish 工具卡片](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)

## 簡介

`dsh-store-replenish` 是面向零售連鎖與多門市營運的 DeepSeek Harness（DSH）本機補貨計算外掛。它直接讀取 10 欄門市-SKU 銷售與庫存 CSV，依目標庫存與最小起訂量（MOQ）無條件進位規則產生補貨建議、標記斷貨與滯銷風險，並可依門市彙總輸出補貨單與標準 13 欄 CSV。

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin add dsh-store-replenish
```

### 2. 使用內建樣例試跑

在 DeepSeek Harness 對話中直接輸入：

> 用這份 2 門市 × 8 SKU 的銷售庫存表，按 30 天視窗算補貨建議，彙總成門市補貨單並匯出補貨 CSV。

外掛會讀取內建樣例 `samples/quickstart/input/store-replenish.csv`，計算各 SKU 補貨量與斷貨風險，並將補貨表匯出至 `$DSH_HOME/dsh-store-replenish/exports/`。

![dsh-store-replenish 快速上手範例](docs/assets/quickstart.png)

## 核心能力

- **確定性補貨測算**：`replenish_suggest` 依 `target = avg_daily * (cycle_days + safety_days)` 計算目標庫存，扣減在庫與在途庫存後，依 `moq` 整數倍無條件進位。
- **三類庫存風險標記**：自動標註目前已斷貨（`stockout_now`）、斷貨風險（`stockout_risk`）與滯銷（`slow_moving`，庫存周轉天數 > 60 天）。
- **門市級優先序彙總**：`replenish_plan` 依門市彙總補貨數量與金額，並按 `stockout_now` → `stockout_risk` → 補貨金額 → 門市名排序，方便優先配貨。
- **防公式注入 CSV 匯出**：`replenish_export` 匯出固定 13 欄補貨 CSV，預設過濾零補貨列（`include_zero: false`），對試算表公式前綴進行安全中和並回傳 `sha256`。

## 工作原理

外掛零執行階段相依性、純本機離線運行：解析支援中英文表頭別名的 10 欄銷售庫存 CSV，執行庫存缺口與 MOQ 進位計算，依風險與金額彙總門市計畫，並將結果匯出至受限本機目錄。

![dsh-store-replenish 工作流程圖](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## 命令、工具與介面

| 工具名 | 風險等級 | 作用 |
|---|---|---|
| `replenish_suggest` | R0（唯讀） | 讀取 10 欄銷售庫存 CSV，依指定 `window_days` 輸出逐 SKU 補貨建議與風險標記 |
| `replenish_plan` | R0（唯讀） | 依門市維度彙總補貨清單，並按斷貨優先序與金額排序 |
| `replenish_export` | R1（本機寫入） | 匯出固定 13 欄補貨 CSV 至本機匯出目錄並回傳檔案 `sha256` |

完整欄位表頭、計算公式與錯誤碼請參閱 [docs/configuration.md](docs/configuration.md)。

## 配置

開箱即用，無需額外設定檔；如需更改預設匯出根目錄，可設定環境變數 `DSH_STORE_REPLENISH_HOME`（預設 `$DSH_HOME/dsh-store-replenish`）。完整參數與錯誤碼請見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本機離線**：不存取網路，不連接任何外部 ERP 或 POS 介面。
- **檔案體積上限**：單次輸入 CSV 上限為 **20 MB**，避免超大表格阻塞對話。
- **輸出目錄隔離與防注入**：匯出檔案限定於 `$DSH_HOME/dsh-store-replenish/exports/`，並對可能觸發試算表公式執行的字元進行中和轉義。
- **異常即止**：數量非法（`E_REPL_QTY`）、列格式錯誤（`E_REPL_CSV_ROW`）、空檔案（`E_REPL_EMPTY`）或非法路徑（`E_REPL_PATH_INVALID`）立即報錯返回。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node.js `^24.22.3 || >=26.13.1` · 零執行階段相依性
<!-- /automd:compat -->

## 擴充與進階

- 可針對不同促銷檔期靈活調整 `window_days`（支援 `1–3650` 天，預設 `30`），比較短週期爆品與長週期常態補貨差異。
- 需要完整盤點視圖時，可將 `include_zero` 設為 `true` 以保留無需補貨的 SKU 列。
- 匯出 CSV 可直接匯入供應鏈或門市訂貨系統進行下游審批。

## FAQ

**Q：表頭一定要使用英文欄位名嗎？**
A：不需要，`replenish_suggest` 同時支援 10 個標準英文欄位名與常見中文別名，詳見 [docs/configuration.md](docs/configuration.md)。

**Q：單價為何以分為單位（`unit_price_cents`）？**
A：使用整數分可避免浮點數捨入誤差，確保門市補貨總金額精確可核對。

**Q：為何部分低銷量商品未出現在匯出檔案中？**
A：`replenish_export` 預設 `include_zero: false`，會自動過濾補貨量為 0 的列；如需保留請顯式傳入 `include_zero: true`。

## 生態與互操作

- 可與 PerryLink 零售、財務及表格清洗類 DSH 外掛（如 `dsh-table-ingest`）搭配，先從多格式報表抽取資料表再產生門市補貨單。
- 瀏覽全部 99 款 PerryLink 外掛請見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm run check
```

`pnpm run check` 將依序執行 `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate`。

本專案採用 [Apache-2.0](LICENSE) 授權條款開源。

<!-- automd:footer -->
<!-- /automd:footer -->
