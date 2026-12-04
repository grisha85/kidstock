import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeInvestorMilestones,
  computeLeveledMilestones,
  computePortfolioDiversity,
  doesStockMatchResearchMission,
} from '../portfolioInsights.ts';
import { portfolioEngine } from '../portfolioEngine.ts';
import { marketService } from '../marketService.ts';
import type { AccountStatus, AggregatedHolding, StockCategory, TransactionRecord } from '../../types/index.ts';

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

describe('computeLeveledMilestones', () => {
  const nowMs = Date.parse('2026-06-01T00:00:00.000Z');

  it('locks Levels 2-5 until prior levels are completed and unlocks Level 1 quiz when 6/6 achieved', () => {
    const holdings = [
      makeHolding('AAPL', 'tech', 20),
      makeHolding('VOO', 'etfs', 20),
    ];
    const status: AccountStatus = {
      ...makeAccountStatus(55),
      cashBalance: 15,
      investedValue: 40,
    };

    const summary = computeLeveledMilestones({
      holdings,
      transactions: [],
      accountStatus: status,
      child: {
        hasCompletedTour: true,
        completedMilestoneLevels: [],
      },
      nowMs,
    });

    assert.equal(summary.currentLevelNumber, 1);
    assert.equal(summary.earnedBadges.length, 0);
    assert.equal(summary.levels[0].status, 'active');
    assert.equal(summary.levels[0].unlockedCount, 6);
    assert.equal(summary.levels[0].canTakeQuiz, true);
    assert.equal(summary.levels[1].status, 'locked');
    assert.equal(summary.levels[1].canTakeQuiz, false);

    // Without a low-volatility ('turtle') holding, research_l1_steady stays locked
    const withoutSteady = computeLeveledMilestones({
      holdings: [
        makeHolding('RBLX', 'gaming', 20),
        makeHolding('TSLA', 'cars', 20),
      ],
      transactions: [],
      accountStatus: status,
      child: {
        hasCompletedTour: true,
        completedMilestoneLevels: [],
      },
      stockLookup: () => ({
        volatility: 'cheetah',
        dividendYield: 0,
        marketCapCategory: 'giant',
        marketCap: 50,
        peRatio: 40,
        yearlyGrowthPercent: 5,
      }),
      nowMs,
    });
    assert.equal(withoutSteady.levels[0].unlockedCount, 5);
    assert.equal(withoutSteady.levels[0].canTakeQuiz, false);
    assert.equal(
      withoutSteady.levels[0].milestones.find((m) => m.id === 'research_l1_steady')?.unlocked,
      false
    );
  });

  it('enforces 70% ETF core in Level 5 (locked at 69%, unlocked at 70%)', () => {
    const makeBuyTx = (i: number): TransactionRecord => ({
      id: `tx_${i}`,
      timestamp: '2026-02-01T00:00:00.000Z',
      childId: 'child_1',
      type: 'BUY_STOCK',
      ticker: 'VOO',
      shares: 1,
      pricePerShare: 50,
      totalAmount: -50,
      postBalance: 100,
      note: '',
    });

    const holdings69 = [
      makeHolding('VOO', 'etfs', 69, '2026-02-01T00:00:00.000Z', 1, 25),
      makeHolding('AAPL', 'tech', 10, '2026-02-01T00:00:00.000Z', 1, 5),
      makeHolding('RBLX', 'gaming', 8, '2026-02-01T00:00:00.000Z', 1, 5),
      makeHolding('MCD', 'treats', 7, '2026-02-01T00:00:00.000Z', 1, 5),
      makeHolding('NKE', 'fashion', 6, '2026-02-01T00:00:00.000Z', 1, 5),
    ];
    const holdings70 = [
      makeHolding('VOO', 'etfs', 70, '2026-02-01T00:00:00.000Z', 1, 25),
      makeHolding('AAPL', 'tech', 10, '2026-02-01T00:00:00.000Z', 1, 5),
      makeHolding('RBLX', 'gaming', 8, '2026-02-01T00:00:00.000Z', 1, 5),
      makeHolding('MCD', 'treats', 6, '2026-02-01T00:00:00.000Z', 1, 5),
      makeHolding('NKE', 'fashion', 6, '2026-02-01T00:00:00.000Z', 1, 5),
    ];

    const status: AccountStatus = {
      ...makeAccountStatus(260),
      cashBalance: 160,
      investedValue: 100,
      lifetimeNetGainLoss: 30,
      lifetimeReturnPercent: 12,
    };

    const childCompleted1to4 = {
      hasCompletedTour: true,
      completedMilestoneLevels: [1, 2, 3, 4],
      completedResearchLevels: [1, 2, 3, 4, 5],
    };

    const res69 = computeLeveledMilestones({
      holdings: holdings69,
      transactions: [1, 2, 3, 4, 5].map(makeBuyTx),
      accountStatus: status,
      child: childCompleted1to4,
      stockLookup: (ticker) =>
        ticker === 'VOO'
          ? {
              volatility: 'turtle',
              dividendYield: 1.5,
              marketCapCategory: 'mega_titan',
              marketCap: 500,
              peRatio: 24,
              yearlyGrowthPercent: 12,
            }
          : {
              volatility: 'dolphin',
              dividendYield: 0.5,
              marketCapCategory: 'mega_titan',
              marketCap: 300,
              peRatio: 25,
              yearlyGrowthPercent: 15,
            },
      nowMs,
    });
    assert.equal(res69.currentLevelNumber, 5);
    assert.equal(res69.earnedBadges.length, 4);
    assert.equal(
      res69.levels[4].milestones.find((m) => m.id === 'etf_core_70')?.unlocked,
      false
    );
    assert.equal(res69.levels[4].canTakeQuiz, false);

    const res70 = computeLeveledMilestones({
      holdings: holdings70,
      transactions: [1, 2, 3, 4, 5].map(makeBuyTx),
      accountStatus: status,
      child: childCompleted1to4,
      stockLookup: (ticker) =>
        ticker === 'VOO'
          ? {
              volatility: 'turtle',
              dividendYield: 1.5,
              marketCapCategory: 'mega_titan',
              marketCap: 500,
              peRatio: 24,
              yearlyGrowthPercent: 12,
            }
          : {
              volatility: 'dolphin',
              dividendYield: 0.5,
              marketCapCategory: 'mega_titan',
              marketCap: 300,
              peRatio: 25,
              yearlyGrowthPercent: 15,
            },
      nowMs,
    });
    assert.equal(
      res70.levels[4].milestones.find((m) => m.id === 'etf_core_70')?.unlocked,
      true
    );
    assert.equal(res70.levels[4].unlockedCount, 6);
    assert.equal(res70.levels[4].canTakeQuiz, true);
  });

  it('evaluates progressive Research & Buy parameter rules across Levels 1-5', () => {
    const base = {
      volatility: 'turtle' as const,
      dividendYield: 1.5,
      marketCapCategory: 'mega_titan' as const,
      marketCap: 250,
      peRatio: 22,
      yearlyGrowthPercent: 14,
    };

    assert.equal(doesStockMatchResearchMission(base, 1, 10), true);
    assert.equal(doesStockMatchResearchMission({ ...base, volatility: 'cheetah' }, 1, 10), false);

    assert.equal(doesStockMatchResearchMission(base, 2, 10), true);
    assert.equal(doesStockMatchResearchMission({ ...base, yearlyGrowthPercent: 6 }, 2, 10), false);

    assert.equal(doesStockMatchResearchMission(base, 3, 10), true);
    assert.equal(doesStockMatchResearchMission({ ...base, peRatio: 35 }, 3, 10), false);

    assert.equal(doesStockMatchResearchMission(base, 4, 10), true);
    assert.equal(doesStockMatchResearchMission({ ...base, dividendYield: 0.5 }, 4, 10), false);

    assert.equal(doesStockMatchResearchMission(base, 5, 10), true);
    assert.equal(doesStockMatchResearchMission({ ...base, yearlyGrowthPercent: 9 }, 5, 10), false);
  });

  it('credits configured levelRewardAmount once per completed level in portfolioEngine', () => {
    portfolioEngine.reset();
    portfolioEngine.setParentAuthorized(true);
    const child = portfolioEngine.addChild('Maya', 'identicon', '#3B82F6', 'maya@example.com', 20);
    portfolioEngine.updateFamilySettings({ levelRewardAmount: 15 });

    const first = portfolioEngine.completeMilestoneLevel(child.id, 1);
    assert.deepEqual(first, { completed: true, rewardCredited: 15 });

    const updatedChild = portfolioEngine.getChild(child.id);
    assert.deepEqual(updatedChild?.completedMilestoneLevels, [1]);
    assert.equal(updatedChild?.cashBalance, 35);
    assert.equal(updatedChild?.totalDeposited, 35);

    const txs = portfolioEngine.getTransactions(child.id);
    assert.equal(txs[0].type, 'DEPOSIT_CASH');
    assert.equal(txs[0].totalAmount, 15);

    // Re-completing the same level must be a no-op
    const duplicate = portfolioEngine.completeMilestoneLevel(child.id, 1);
    assert.deepEqual(duplicate, { completed: false, rewardCredited: 0 });
    assert.equal(portfolioEngine.getChild(child.id)?.cashBalance, 35);

    // Research level completion is idempotent and monotonic
    assert.equal(portfolioEngine.completeResearchLevel(child.id, 1), true);
    assert.equal(portfolioEngine.completeResearchLevel(child.id, 1), false);
    assert.deepEqual(portfolioEngine.getChild(child.id)?.completedResearchLevels, [1]);
  });

  it('starts Level 2 at 0/6 right after completing Level 1 with 2 stocks across 2 sectors', () => {
    const tL1 = '2026-06-01T10:00:00.000Z';
    const tL2Start = '2026-06-01T11:00:00.000Z';
    const l1Holdings = [
      makeHolding('AAPL', 'tech', 20, tL1),
      makeHolding('MCD', 'treats', 20, tL1),
    ];
    const l1Txs: TransactionRecord[] = [
      {
        id: 'tx_1',
        timestamp: tL1,
        childId: 'child_1',
        type: 'BUY_STOCK',
        ticker: 'AAPL',
        shares: 1,
        pricePerShare: 20,
        totalAmount: -20,
        postBalance: 30,
        note: '',
      },
      {
        id: 'tx_2',
        timestamp: tL1,
        childId: 'child_1',
        type: 'BUY_STOCK',
        ticker: 'MCD',
        shares: 1,
        pricePerShare: 20,
        totalAmount: -20,
        postBalance: 10,
        note: '',
      },
    ];
    const status: AccountStatus = {
      ...makeAccountStatus(50),
      cashBalance: 10,
      investedValue: 40,
    };

    const level2StartSummary = computeLeveledMilestones({
      holdings: l1Holdings,
      transactions: l1Txs,
      accountStatus: status,
      child: {
        hasCompletedTour: true,
        completedMilestoneLevels: [1],
      },
      levelStartTimes: { 2: tL2Start },
      stockLookup: () => ({
        volatility: 'turtle',
        dividendYield: 1,
        marketCapCategory: 'mega_titan',
        marketCap: 200,
        peRatio: 22,
        yearlyGrowthPercent: 12,
      }),
      nowMs: Date.parse(tL2Start),
    });

    assert.equal(level2StartSummary.currentLevelNumber, 2);
    assert.equal(level2StartSummary.levels[1].unlockedCount, 0);
  });

  it('populates synthetic quotes only when demo mode is enabled and clears them when disabled', () => {
    marketService.setDemoMode(false);
    assert.equal(marketService.getStock('SPY')?.currentPrice, 0);

    marketService.setDemoMode(true);
    const spy = marketService.getStock('SPY');
    assert.ok((spy?.currentPrice ?? 0) > 0, 'Demo mode should populate SPY price');
    assert.ok((spy?.history1M?.length ?? 0) > 0, 'Demo mode should populate 1M chart');

    marketService.setDemoMode(false);
    assert.equal(marketService.getStock('SPY')?.currentPrice, 0);
  });
});
