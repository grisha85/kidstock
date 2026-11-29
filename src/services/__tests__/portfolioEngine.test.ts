import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { portfolioEngine } from '../portfolioEngine.ts';
import { marketService, hasUsMarketOpenedToday } from '../marketService.ts';

describe('PortfolioEngine', () => {
  beforeEach(() => {
    portfolioEngine.reset();
    portfolioEngine.setParentAuthorized(true);
    marketService.setTestQuote('AAPL', 230);
    marketService.setTestQuote('MSFT', 420);
  });

  it('depletes lots in strict FIFO order (oldest first)', () => {
    const child = portfolioEngine.addChild('Leo', 'identicon', '#3B82F6', 'leo@example.com', 500);
    const stock = marketService.getStock('AAPL');
    assert.ok(stock, 'AAPL should exist in curated stocks');

    // Load two lots with distinct buyDates and buyPrices
    portfolioEngine.loadFamilyData({
      currencySymbol: '$',
      lastSync: new Date().toISOString(),
      profiles: [child],
      buyLots: [
        // Newer lot prepended first in array (simulating buyStock)
        {
          id: 'lot_new',
          childId: child.id,
          ticker: 'AAPL',
          buyDate: '2026-02-01T00:00:00.000Z',
          originalShares: 1,
          remainingShares: 1,
          buyPrice: 200,
          totalCost: 200,
          note: 'Newer lot',
        },
        // Older lot
        {
          id: 'lot_old',
          childId: child.id,
          ticker: 'AAPL',
          buyDate: '2026-01-01T00:00:00.000Z',
          originalShares: 1,
          remainingShares: 1,
          buyPrice: 100,
          totalCost: 100,
          note: 'Older lot',
        },
      ],
      transactions: [],
    });

    // Sell 1 share: should deplete lot_old (cost basis $100), leaving lot_new intact
    const res = portfolioEngine.sellStock(child.id, 'AAPL', 1);
    assert.equal(res.success, true);

    const data = portfolioEngine.getFamilyData();
    const oldLot = data.buyLots.find((l) => l.id === 'lot_old');
    const newLot = data.buyLots.find((l) => l.id === 'lot_new');
    assert.equal(oldLot?.remainingShares, 0);
    assert.equal(newLot?.remainingShares, 1);

    const expectedProfit = Number((stock.currentPrice - 100).toFixed(2));
    assert.equal(res.realizedProfit, expectedProfit);
  });

  it('liquidates 100% of shares with zero dust when sellAll is true', () => {
    const child = portfolioEngine.addChild('Maya', 'identicon', '#EC4899', 'maya@example.com', 100);
    const buyRes = portfolioEngine.buyStock(child.id, 'MSFT', { dollarAmount: 17.33 });
    assert.equal(buyRes.success, true);

    const holdingsBefore = portfolioEngine.getAggregatedHoldings(child.id);
    assert.equal(holdingsBefore.length, 1);

    const sellRes = portfolioEngine.sellStock(
      child.id,
      'MSFT',
      holdingsBefore[0].totalShares,
      undefined,
      { sellAll: true }
    );
    assert.equal(sellRes.success, true);

    const holdingsAfter = portfolioEngine.getAggregatedHoldings(child.id);
    assert.equal(holdingsAfter.length, 0);
  });

  it('rejects NaN, zero, and negative amounts', () => {
    const child = portfolioEngine.addChild('Noah', 'identicon', '#10B981', 'noah@example.com', 50);
    assert.equal(portfolioEngine.depositCash(child.id, Number.NaN), false);
    assert.equal(portfolioEngine.depositCash(child.id, -10), false);
    assert.equal(portfolioEngine.withdrawCash(child.id, Number.POSITIVE_INFINITY), false);
    assert.equal(portfolioEngine.buyStock(child.id, 'AAPL', { dollarAmount: -5 }).success, false);
    assert.equal(portfolioEngine.buyStock(child.id, 'AAPL', { dollarAmount: Number.NaN }).success, false);
  });

  it('resets state and revokes parent authorization on reset()', () => {
    portfolioEngine.addChild('Leo', 'identicon', '#3B82F6', 'leo@example.com', 50);
    portfolioEngine.reset();

    assert.equal(portfolioEngine.getFamilyData().profiles.length, 0);
    assert.throws(() => portfolioEngine.addChild('Test', 'identicon', '#000', 't@example.com', 10));
  });

  it('neutralizes CSV formula injection in exported transactions', () => {
    const child = portfolioEngine.addChild('Leo', 'identicon', '#3B82F6', 'leo@example.com', 50);
    portfolioEngine.depositCash(child.id, 10, '=CMD|"/C calc"!A0');
    const csv = portfolioEngine.exportTransactionsCsv(child.id);
    assert.ok(csv.includes(`"'=CMD|`));
  });

  it('enforces parent authorization and schema validation on importFamilyJson', () => {
    portfolioEngine.setParentAuthorized(false);
    assert.equal(
      portfolioEngine.importFamilyJson(JSON.stringify({ profiles: [], buyLots: [], transactions: [] })),
      false
    );

    portfolioEngine.setParentAuthorized(true);
    assert.equal(
      portfolioEngine.importFamilyJson(
        JSON.stringify({
          profiles: [{ id: 'c1', name: 'Bad', cashBalance: -100, totalDeposited: 0, totalWithdrawn: 0 }],
          buyLots: [],
          transactions: [],
        })
      ),
      false
    );
    assert.equal(
      portfolioEngine.importFamilyJson(JSON.stringify({ profiles: [], buyLots: [], transactions: [] })),
      true
    );
  });

  it('preserves 6-decimal share precision for high-priced stocks like COST ($1097.81)', () => {
    marketService.setTestQuote('COST', 1097.81);
    const child = portfolioEngine.addChild('Leo', 'identicon', '#3B82F6', 'leo@example.com', 50);
    const buyRes = portfolioEngine.buyStock(child.id, 'COST', { dollarAmount: 10 });
    assert.equal(buyRes.success, true);

    const holdings = portfolioEngine.getAggregatedHoldings(child.id);
    assert.equal(holdings.length, 1);
    assert.equal(holdings[0].currentValue, 10);
    assert.equal(holdings[0].unrealizedGainLoss, 0);

    const sellRes = portfolioEngine.sellStock(child.id, 'COST', holdings[0].totalShares, undefined, {
      sellAll: true,
    });
    assert.equal(sellRes.success, true);
    assert.equal(sellRes.proceeds, 10);
  });

  it('zeros daily change when US market has not opened today (weekends, pre-market, holidays)', () => {
    // Sunday 2026-11-29 15:00 UTC (10:00 AM ET Sunday) -> closed
    assert.equal(hasUsMarketOpenedToday(undefined, new Date('2026-11-29T15:00:00Z')), false);
    // Monday 2026-11-30 14:15 UTC (09:15 AM ET Monday, before 09:30 open) -> closed
    assert.equal(hasUsMarketOpenedToday(undefined, new Date('2026-11-30T14:15:00Z')), false);
    // Monday 2026-11-30 16:00 UTC (11:00 AM ET Monday) with Friday quote timestamp -> holiday/stale, closed
    const fridayCloseSec = Math.floor(new Date('2026-11-27T21:00:00Z').getTime() / 1000);
    assert.equal(hasUsMarketOpenedToday(fridayCloseSec, new Date('2026-11-30T16:00:00Z')), false);
    // Monday 2026-11-30 16:00 UTC with Monday quote timestamp -> open
    const mondayTradeSec = Math.floor(new Date('2026-11-30T15:30:00Z').getTime() / 1000);
    assert.equal(hasUsMarketOpenedToday(mondayTradeSec, new Date('2026-11-30T16:00:00Z')), true);
  });

  it('repairs stale buy lot price to live market price and supports cancel & refund', () => {
    const child = portfolioEngine.addChild('Leo', 'identicon', '#3B82F6', 'leo@example.com', 50);
    // Simulate a lot bought at stale 915.00 price before live 1097.81 quote loaded
    marketService.setTestQuote('COST', 915);
    const buyRes = portfolioEngine.buyStock(child.id, 'COST', { dollarAmount: 10 });
    assert.equal(buyRes.success, true);
    assert.ok(buyRes.lot);

    // Live price loads at 1097.81 -> phantom +1.97 profit
    marketService.setTestQuote('COST', 1097.81);
    assert.equal(portfolioEngine.getAggregatedHoldings(child.id)[0].unrealizedGainLoss, 2);

    // Parent syncs lot to live price -> 0.00 unrealized gain/loss, $10.00 value preserved
    const repairRes = portfolioEngine.repriceBuyLotToLive(buyRes.lot.id);
    assert.equal(repairRes.success, true);
    const repairedHolding = portfolioEngine.getAggregatedHoldings(child.id)[0];
    assert.equal(repairedHolding.avgBuyPrice, 1097.81);
    assert.equal(repairedHolding.currentValue, 10);
    assert.equal(repairedHolding.unrealizedGainLoss, 0);

    // Parent cancels lot -> $10.00 refunded to cash (back to $50.00), 0 holdings
    const cancelRes = portfolioEngine.cancelBuyLotAndRefund(buyRes.lot.id);
    assert.equal(cancelRes.success, true);
    assert.equal(portfolioEngine.getChild(child.id)?.cashBalance, 50);
    assert.equal(portfolioEngine.getAggregatedHoldings(child.id).length, 0);
  });
});
