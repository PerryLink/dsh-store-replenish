import test from 'node:test';
import assert from 'node:assert/strict';
import { planStoreReplenishmentV2 } from '../lib/v2-domain-ops.js';

test('planStoreReplenishmentV2 rounds to packSize and computes BigInt order cost', () => {
  const res = planStoreReplenishmentV2(
    [
      {
        sku: 'SKU-10',
        onHand: 20,
        onOrder: 10,
        avgDailySales: 5,
        leadTimeDays: 3,
        packSize: 12,
        unitCostText: '12.50',
      },
    ],
    {
      snapshotId: 'rep-2026',
      effectiveFrom: '2026-01-01',
      effectiveTo: '2026-12-31',
      safetyStockDays: 4,
      reviewCycleDays: 7,
    },
    '2026-06-01',
  );
  assert.equal(res.schemaVersion, 'DomainResult/v1');
  assert.equal(res.data[0]?.targetStock, 70);
  assert.equal(res.data[0]?.recommendedQty, 48);
  assert.equal(res.data[0]?.estimatedCostFormatted, '600.00');
});
