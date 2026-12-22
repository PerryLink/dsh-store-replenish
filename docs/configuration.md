# dsh-store-replenish 配置与工具参考

## 环境变量

| 变量 | 默认值 | 说明 |
|---|---|---|
| `DSH_STORE_REPLENISH_HOME` | `$DSH_HOME/dsh-store-replenish` | 指定导出目录根路径；`replenish_export` 输出文件位于 `<home>/exports/` |

## 工具与参数清单

| 工具 | 风险等级 | 核心参数 | 说明 |
|---|---|---|---|
| `replenish_suggest` | R0（只读） | `csv_path`, `window_days`（默认 `30`，范围 `1–3650`） | 解析门店-SKU 销售库存 CSV，按目标库存公式计算补货建议与异常标记 |
| `replenish_plan` | R0（只读） | `csv_path`, `window_days` | 按门店维度聚合补货计划，按 `stockout_now` → `stockout_risk` → 补货金额 → 门店名排序 |
| `replenish_export` | R1（本地写入） | `csv_path`, `window_days`, `include_zero`（默认 `false`）, `filename` | 导出固定 13 列补货 CSV 至 `$DSH_HOME/dsh-store-replenish/exports/`（默认 `replenish-<window_days>d.csv`），对公式字符做安全转义并返回 `sha256` |

## 输入 CSV 字段规范

支持英文标准表头与对应中文别名（单文件上限 **20 MB**）：

| 标准列名 | 说明 |
|---|---|
| `store` | 门店编码或名称 |
| `sku` | 商品编码 |
| `name` | 商品名称 |
| `sales_qty` | 统计窗口内销量 |
| `stock_qty` | 当前在库库存 |
| `in_transit` | 在途库存 |
| `safety_days` | 安全库存天数 |
| `cycle_days` | 补货周期天数 |
| `moq` | 最小起订量（向上取整至整数倍） |
| `unit_price_cents` | 单价（分） |

## 补货算法与异常标记

- 目标库存：`target = avg_daily * (cycle_days + safety_days)`，其中 `avg_daily = sales_qty / window_days`。
- 缺口数量：`gap = target - stock_qty - in_transit`，按 `moq` 向上取整。
- 异常标记：`stockout_now`（当前已断货）、`stockout_risk`（存在断货风险）、`slow_moving`（周转天数超过 60 天）。

## 错误码速查

| 错误码 | 触发原因 | 处理建议 |
|---|---|---|
| `E_REPL_QTY` | 销量、库存、MOQ 或天数等数值非法（如负数或非数字） | 检查对应单元格是否为非负有效数值 |
| `E_REPL_CSV_ROW` | CSV 行结构或必填列缺失 | 核对 10 列必需表头与行格式 |
| `E_REPL_EMPTY` | CSV 无有效数据行 | 确认输入文件包含数据记录 |
| `E_REPL_PATH_INVALID` | 导出文件名或路径不合法 | 使用不含路径穿越的纯文件名 |
