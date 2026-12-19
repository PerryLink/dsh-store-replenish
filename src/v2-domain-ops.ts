export interface ReplenishPolicySnapshot {
  readonly snapshotId: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly safetyStockDays: number;
  readonly reviewCycleDays: number;
}

export interface SkuInventoryState {
  readonly sku: string;
  readonly onHand: number;
  readonly onOrder: number;
  readonly avgDailySales: number;
  readonly leadTimeDays: number;
  readonly packSize: number;
  readonly unitCostText: string;
}

export interface ReplenishOrderLine {
  readonly sku: string;
  readonly targetStock: number;
  readonly recommendedQty: number;
  readonly estimatedCostFormatted: string;
}

export interface DomainResultV1<T> {
  readonly schemaVersion: 'DomainResult/v1';
  readonly domain: 'store-replenish';
  readonly pinnedSnapshotId: string;
  readonly data: T;
  readonly warnings: readonly string[];
}

function parseCents(raw: string): bigint {
  const clean = raw.trim().replace(/[,_\s¥$]/g, '');
  if (!/^\d+(\.\d+)?$/.test(clean)) throw new Error(`Invalid unit cost: ${raw}`);
  const [w, f = ''] = clean.split('.');
  return BigInt(w ?? '0') * 100n + BigInt(f.padEnd(2, '0').slice(0, 2));
}

function formatCents(v: bigint): string {
  return `${(v / 100n).toString()}.${(v % 100n).toString().padStart(2, '0')}`;
}

export function planStoreReplenishmentV2(
  items: readonly SkuInventoryState[],
  snapshot: ReplenishPolicySnapshot,
  asOfDate: string,
): DomainResultV1<readonly ReplenishOrderLine[]> {
  const warnings: string[] = [];
  if (asOfDate < snapshot.effectiveFrom || asOfDate > snapshot.effectiveTo) {
    warnings.push(`Replenishment policy ${snapshot.snapshotId} is outside effective period.`);
  }
  const lines = items.map((item) => {
    const coverDays = item.leadTimeDays + snapshot.reviewCycleDays + snapshot.safetyStockDays;
    const targetStock = Math.ceil(item.avgDailySales * coverDays);
    const deficit = Math.max(0, targetStock - (item.onHand + item.onOrder));
    const pack = Math.max(1, item.packSize);
    const recommendedQty = deficit > 0 ? Math.ceil(deficit / pack) * pack : 0;
    const cost = parseCents(item.unitCostText) * BigInt(recommendedQty);
    return {
      sku: item.sku,
      targetStock,
      recommendedQty,
      estimatedCostFormatted: formatCents(cost),
    };
  });
  return {
    schemaVersion: 'DomainResult/v1',
    domain: 'store-replenish',
    pinnedSnapshotId: snapshot.snapshotId,
    data: lines,
    warnings,
  };
}
