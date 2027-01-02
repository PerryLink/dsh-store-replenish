# Store replenish（门店补货计算与导出）

面向零售连锁与多门店运营团队的本地 DeepSeek Harness 插件。直接读取 10 列门店-SKU 销售库存 CSV，按目标库存与最小起订量（MOQ）向上取整规则生成逐 SKU 补货建议、自动标记断货与滞销风险，并汇总为按紧急度排序的门店补货计划及防公式注入的 13 列标准补货 CSV。

![dsh-store-replenish 工具卡片](assets/dsh-store-replenish-tool-card-2026-12-13.png)

## 适用场景

- **日配 / 周配订货测算**：按自定义销售统计窗口（`window_days`，支持 `1–3650` 天，默认 `30` 天）测算目标库存、扣减在库与在途数量，并按 MOQ 整数倍向上取整。
- **断货与滞销分级预警**：自动识别当前已断货（`stockout_now`）、断货风险（`stockout_risk`）和滞销（`slow_moving`，库存周转天数 > 60 天）。
- **门店配货优先级排序**：按 `stockout_now` → `stockout_risk` → 补货金额 → 门店名排序汇总，优先保障高风险门店与高价值缺口。
- **下游系统安全导入**：导出固定 13 列补货 CSV，默认过滤零补货行（`include_zero: false`），对单元格公式前缀做安全中和并返回 `sha256` 校验值。

## 装完后第一句试试

> 用这份 2 门店 × 8 SKU 的销售库存表，按 30 天窗口算补货建议，汇总成门店补货单并导出补货 CSV。

*（内置样例：`samples/quickstart/input/store-replenish.csv`）*

![dsh-store-replenish 快速上手示例](assets/quickstart.png)

## 工具清单

| 工具 | 权限等级 | 核心功能 |
| :--- | :--- | :--- |
| `replenish_suggest` | R0（只读） | 读取 10 列中英文兼容表头 CSV，按 `window_days` 计算逐 SKU 补货量与风险标记 |
| `replenish_plan` | R0（只读） | 按门店汇总补货数量与整数分金额，按断货紧急度与金额排序 |
| `replenish_export` | R1（本地写入） | 导出固定 13 列防公式注入补货 CSV 至 `$DSH_HOME/dsh-store-replenish/exports/` 并返回 `sha256` |

## 权限与安全边界

- **纯本地离线**：`network: false`、`external: []`，不连接任何外部 ERP 或 POS 接口，零运行时依赖。
- **写入范围受限**：仅向 `$DSH_HOME/dsh-store-replenish/exports/`（可通过 `DSH_STORE_REPLENISH_HOME` 覆写）输出补货 CSV。
- **容错与精度保障**：单文件上限 20 MB，单价以整数分（`unit_price_cents`）存储避免浮点误差；非法数量（`E_REPL_QTY`）、行格式错误（`E_REPL_CSV_ROW`）、空文件（`E_REPL_EMPTY`）及非法路径（`E_REPL_PATH_INVALID`）立即报错终止。
