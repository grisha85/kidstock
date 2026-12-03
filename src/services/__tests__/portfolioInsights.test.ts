import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeInvestorMilestones, computePortfolioDiversity } from '../portfolioInsights.ts';
import type { AccountStatus, AggregatedHolding, StockCategory } from '../../types/index.ts';

function makeAccountStatus(totalNetWorth: number): AccountStatus {
  return {
    cashBalance: totalNetWorth,
    investedValue: 0,
    totalNetWorth,
    todayGainLoss: 0,
    todayReturnPercent: 0,
    lifetimeNetGainLoss: 0,
    lifetimeReturnPercent: 0,
    totalDeposited: totalNetWorth,
    totalWithdrawn: 0,
  };
}

function makeHolding(
  ticker: string,
  category: StockCategory,
  currentValue: number,
  buyDate = '2026-03-01T00:00:00.000Z',
  remainingShares = 1,
  gainLossPercent = 0
): AggregatedHolding {
  return {
    ticker,
    companyName: ticker,
    category,
    emoji: '',
    totalShares: remainingShares,
    avgBuyPrice: currentValue,
    totalCost: currentValue,
    currentPrice: currentValue,
    currentValue,
    unrealizedGainLoss: 0,
    gainLossPercent,
    lots: [
      {
        id: `lot_${ticker}`,
        childId: 'child_1',
        ticker,
        buyDate,
        originalShares: remainingShares,
        remainingShares,
        buyPrice: currentValue,
        totalCost: currentValue,
        note: '',
      },
    ],
  };
}

describe('computeInvestorMilestones', () => {
  const nowMs = Date.parse('2026-04-01T00:00:00.000Z');

  it('returns 0 of 6 unlocked with progress hints on an empty portfolio', () => {
    const milestones = computeInvestorMilestones({
      holdings: [],
      transactions: [],
      accountStatus: makeAccountStatus(50),
      nowMs,
    });

    assert.equal(milestones.length, 6);
    assert.equal(milestones.filter((m) => m.unlocked).length, 0);
    assert.equal(milestones.find((m) => m.id === 'diversifier')?.progressText?.en, '0 / 3 sectors');
    assert.equal(milestones.find((m) => m.id === 'patient_holder')?.progressText?.en, '0 / 30 days');
    assert.equal(milestones.find((m) => m.id === 'ten_percent_gain')?.progressText?.en, '0% / 10%');
    assert.equal(milestones.find((m) => m.id === 'hundred_club')?.progressText?.en, '50 / 100');
  });

  it('unlocks each milestone when its specific habit is met', () => {
    const holdings = [
      makeHolding('RBLX', 'gaming', 30, '2026-03-01T00:00:00.000Z', 1, 10), // 31 days held, +10%
      makeHolding('AAPL', 'tech', 40, '2026-03-20T00:00:00.000Z'),
      makeHolding('SPY', 'etfs', 50, '2026-03-25T00:00:00.000Z'),
    ];
    const milestones = computeInvestorMilestones({
      holdings,
      transactions: [],
      accountStatus: makeAccountStatus(120),
      nowMs,
    });

    for (const m of milestones) {
      assert.equal(m.unlocked, true, `Expected ${m.id} to be unlocked`);
      assert.equal(m.progressText, undefined);
    }
  });

  it('tracks ten_percent_gain progress below 10% and tracks patient_holder days', () => {
    const holdings = [
      makeHolding('NKE', 'fashion', 40, '2026-03-17T00:00:00.000Z', 1, 4.5), // 15 days held, +4.5%
    ];

    const milestones = computeInvestorMilestones({
      holdings,
      transactions: [],
      accountStatus: makeAccountStatus(40),
      nowMs,
    });

    assert.equal(milestones.find((m) => m.id === 'first_share')?.unlocked, true);
    assert.equal(milestones.find((m) => m.id === 'ten_percent_gain')?.unlocked, false);
    assert.equal(milestones.find((m) => m.id === 'ten_percent_gain')?.progressText?.en, '4.5% / 10%');
    assert.equal(milestones.find((m) => m.id === 'patient_holder')?.unlocked, false);
    assert.equal(milestones.find((m) => m.id === 'patient_holder')?.progressText?.en, '15 / 30 days');
    assert.equal(milestones.find((m) => m.id === 'diversifier')?.progressText?.en, '1 / 3 sectors');
  });
});

describe('computePortfolioDiversity', () => {
  it('returns empty summary when there are no positive holdings', () => {
    const summary = computePortfolioDiversity([]);
    assert.equal(summary.level, 'empty');
    assert.equal(summary.segments.length, 0);
  });

  it('classifies a single non-ETF category as concentrated', () => {
    const summary = computePortfolioDiversity([
      makeHolding('RBLX', 'gaming', 50),
      makeHolding('EA', 'gaming', 50),
    ]);
    assert.equal(summary.level, 'concentrated');
    assert.equal(summary.categoryCount, 1);
    assert.equal(summary.segments[0].percent, 100);
  });

  it('classifies 2 non-ETF categories as growing', () => {
    const summary = computePortfolioDiversity([
      makeHolding('RBLX', 'gaming', 70),
      makeHolding('AAPL', 'tech', 30),
    ]);
    assert.equal(summary.level, 'growing');
    assert.equal(summary.categoryCount, 2);
    assert.equal(summary.segments.reduce((s, seg) => s + seg.percent, 0), 100);
  });

  it('classifies 3+ categories with top <= 60% as balanced, and 3+ top-heavy as growing', () => {
    const balanced = computePortfolioDiversity([
      makeHolding('RBLX', 'gaming', 40),
      makeHolding('AAPL', 'tech', 35),
      makeHolding('MCD', 'treats', 25),
    ]);
    assert.equal(balanced.level, 'balanced');
    assert.equal(balanced.segments.reduce((s, seg) => s + seg.percent, 0), 100);

    const topHeavy = computePortfolioDiversity([
      makeHolding('RBLX', 'gaming', 80),
      makeHolding('AAPL', 'tech', 10),
      makeHolding('MCD', 'treats', 10),
    ]);
    assert.equal(topHeavy.level, 'growing');
  });

  it('classifies any portfolio with an ETF holding as balanced', () => {
    const summary = computePortfolioDiversity([makeHolding('VOO', 'etfs', 100)]);
    assert.equal(summary.level, 'balanced');
    assert.equal(summary.hasEtf, true);
  });
});
