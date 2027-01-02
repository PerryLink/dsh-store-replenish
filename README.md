# dsh-store-replenish

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

基于本地门店-SKU 销售库存 CSV 计算补货建议、汇总门店补货计划并导出安全转义的补货 CSV。

![dsh-store-replenish 工具卡片](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)


### 装完后第一句试试

> 用这份 2 门店 × 8 SKU 的销售库存表，按 30 天窗口算补货建议，汇总成门店补货单并导出补货 CSV。

## 简介

`dsh-store-replenish` 是面向零售连锁与多门店运营的 DeepSeek Harness（DSH）本地补货计算插件。它直接读取门店-SKU 销售与库存 CSV，按目标库存与最小起订量（MOQ）向上取整规则生成补货建议、标记断货与滞销风险，并可按门店汇总输出补货单与标准 13 列 CSV。

## 快速上手

### 1. 安装插件

```bash
dsh plugin add dsh-store-replenish
```

### 2. 使用自带样例试跑

在 DeepSeek Harness 对话中直接输入：

> 用这份 2 门店 × 8 SKU 的销售库存表，按 30 天窗口算补货建议，汇总成门店补货单并导出补货 CSV。

插件将读取自带样例 `samples/quickstart/input/store-replenish.csv`，计算各 SKU 补货量与断货风险，并导出补货表至 `$DSH_HOME/dsh-store-replenish/exports/`。

![dsh-store-replenish 快速上手示例](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **确定性补货测算**：`replenish_suggest` 按日均销量 ×（补货周期 + 安全天数）计算目标库存，扣减在库与在途库存后按 MOQ 整数倍向上取整。
- **三类库存风险标记**：自动标注当前已断货（`stockout_now`）、断货风险（`stockout_risk`）与滞销（`slow_moving`，周转天数 > 60 天）。
- **门店级优先级汇总**：`replenish_plan` 按门店聚合补货数量与金额，并按 `stockout_now` → `stockout_risk` → 补货金额 → 门店名排序，便于优先配货。
- **防公式注入 CSV 导出**：`replenish_export` 导出固定 13 列补货 CSV，默认过滤零补货行（`include_zero: false`），对单元格公式前缀进行安全中和并返回 `sha256`。

## 工作原理

插件零运行时依赖、纯本地运行：解析支持中英文表头别名的 10 列销售库存 CSV，执行库存缺口与 MOQ 取整计算，按风险与金额聚合门店计划，并将结果导出至受限本地目录。

![dsh-store-replenish 工作流程图](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## 命令、工具与界面

| 工具名 | 风险等级 | 作用 |
|---|---|---|
| `replenish_suggest` | R0（只读） | 读取 10 列销售库存 CSV，按指定 `window_days` 输出逐 SKU 补货建议与风险标记 |
| `replenish_plan` | R0（只读） | 按门店维度聚合补货清单并按断货优先级与金额排序 |
| `replenish_export` | R1（本地写入） | 导出固定 13 列补货 CSV 至本地导出目录，返回文件 `sha256` |

详细字段表头、计算公式与错误码见 [docs/configuration.md](docs/configuration.md)。

## 配置

无需额外配置文件；如需更改默认导出根目录，可设置环境变量 `DSH_STORE_REPLENISH_HOME`（默认 `$DSH_HOME/dsh-store-replenish`）。完整参数与错误码请参阅 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地离线**：不访问网络，不连接任何外部 ERP 或 POS 接口。
- **文件体积上限**：单次输入 CSV 上限为 **20 MB**，避免超大表格阻塞会话。
- **输出目录隔离与防注入**：导出文件限定在 `$DSH_HOME/dsh-store-replenish/exports/`，并对可能触发 Excel 公式执行的字符做中和转义。
- **异常即止**：数量非法（`E_REPL_QTY`）、行格式错误（`E_REPL_CSV_ROW`）、空文件（`E_REPL_EMPTY`）或非法路径（`E_REPL_PATH_INVALID`）立即报错返回。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node.js `^24.22.3 || >=26.13.1` · 零运行时依赖
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,947**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-store-replenish)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 扩展与进阶

- 可针对不同促销季节灵活调整 `window_days`（支持 `1–3650` 天，默认 `30`），对比短周期爆品与长周期常态补货差异。
- 在导出全量盘点视图时，可将 `include_zero` 设为 `true` 以保留无需补货的 SKU 行。
- 导出 CSV 可直接导入供应链或门店订货系统进行下游审批。

## FAQ

**Q：表头一定要用英文列名吗？**
A：不需要，`replenish_suggest` 同时支持 10 个标准英文列名及其常见中文别名，详情见 [docs/configuration.md](docs/configuration.md)。

**Q：单价为什么以分为单位（`unit_price_cents`）？**
A：使用整数分可避免浮点数舍入误差，确保门店补货总金额精确可核对。

**Q：为什么部分低销量商品没有出现在导出文件中？**
A：`replenish_export` 默认 `include_zero: false`，会自动过滤补货量为 0 的行；如需保留请显式传入 `include_zero: true`。

## 生态与互操作

- 可与 PerryLink 零售、财务及表格清洗类 DSH 插件（如 [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest)）配合，先从多格式报表抽表再生成门店补货单。
- 浏览全部 99 个 PerryLink 插件请见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

`pnpm run check` 将依次执行 `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate`。

本仓库采用 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
