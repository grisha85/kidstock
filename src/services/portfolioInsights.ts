import {
  AccountStatus,
  AggregatedHolding,
  ChildProfile,
  LocalizedText,
  StockCategory,
  StockInfo,
  TransactionRecord,
} from '../types';
import { marketService } from './marketService';
import {
  LevelBadgeDefinition,
  MILESTONE_LEVELS,
  MilestoneDefinition,
  MilestoneLevelDefinition,
} from '../data/milestoneLevels';

export interface InvestorMilestone {
  id: string;
  unlocked: boolean;
  title: LocalizedText;
  description: LocalizedText;
  progressText?: LocalizedText;
}

export type DiversityLevel = 'empty' | 'concentrated' | 'growing' | 'balanced';

export interface DiversitySegment {
  category: StockCategory;
  value: number;
  percent: number;
  barColorClass: string;
  dotColorClass: string;
  label: LocalizedText;
}

export interface PortfolioDiversitySummary {
  segments: DiversitySegment[];
  categoryCount: number;
  hasEtf: boolean;
  topCategoryPercent: number;
  level: DiversityLevel;
  statusLabel: LocalizedText;
  tip: LocalizedText;
}

const MS_PER_DAY = 86_400_000;

const CATEGORY_META: Record<
  StockCategory,
  {
    label: LocalizedText;
    barColorClass: string;
    dotColorClass: string;
  }
> = {
  gaming: {
    label: { en: 'Gaming & Toys', he: 'משחקים וגיימינג' },
    barColorClass: 'bg-indigo-500',
    dotColorClass: 'bg-indigo-500',
  },
  tech: {
    label: { en: 'Tech & Phones', he: 'טלפונים וטכנולוגיה' },
    barColorClass: 'bg-blue-500',
    dotColorClass: 'bg-blue-500',
  },
  treats: {
    label: { en: 'Food & Drinks', he: 'מזון ומשקאות' },
    barColorClass: 'bg-amber-500',
    dotColorClass: 'bg-amber-500',
  },
  fashion: {
    label: { en: 'Shoes & Apparel', he: 'נעליים ואופנה' },
    barColorClass: 'bg-pink-500',
    dotColorClass: 'bg-pink-500',
  },
  movies: {
    label: { en: 'Media & Parks', he: 'סרטים ופארקים' },
    barColorClass: 'bg-purple-500',
    dotColorClass: 'bg-purple-500',
  },
  cars: {
    label: { en: 'Autos & Mobility', he: 'מכוניות ותחבורה' },
    barColorClass: 'bg-cyan-500',
    dotColorClass: 'bg-cyan-500',
  },
  stores: {
    label: { en: 'Retail & Travel', he: 'קמעונאות וחופשות' },
    barColorClass: 'bg-orange-500',
    dotColorClass: 'bg-orange-500',
  },
  etfs: {
    label: { en: 'Index Funds (ETFs)', he: 'תעודות סל (ETFs)' },
    barColorClass: 'bg-emerald-500',
    dotColorClass: 'bg-emerald-500',
  },
};

export function computeInvestorMilestones({
  holdings,
  transactions,
  accountStatus,
  nowMs = Date.now(),
}: {
  holdings: AggregatedHolding[];
  transactions: TransactionRecord[];
  accountStatus: AccountStatus;
  nowMs?: number;
}): InvestorMilestone[] {
  const hasFirstShare =
    holdings.length > 0 || transactions.some((tx) => tx.type === 'BUY_STOCK');

  const hasIndexFund = holdings.some((h) => h.category === 'etfs');

  const distinctCategories = new Set(holdings.map((h) => h.category)).size;
  const isDiversified = distinctCategories >= 3;

  let maxHeldDays = 0;
  for (const holding of holdings) {
    for (const lot of holding.lots) {
      if (lot.remainingShares <= 0) continue;
      const buyMs = Date.parse(lot.buyDate);
      if (!Number.isFinite(buyMs)) continue;
      const heldDays = Math.max(0, Math.floor((nowMs - buyMs) / MS_PER_DAY));
      if (heldDays > maxHeldDays) {
        maxHeldDays = heldDays;
      }
    }
  }
  const isPatientHolder = maxHeldDays >= 30;

  const bestGainPercent = holdings.reduce(
    (best, h) =>
      Number.isFinite(h.gainLossPercent) && h.gainLossPercent > best ? h.gainLossPercent : best,
    0
  );
  const hasTenPercentGain = holdings.some(
    (h) => Number.isFinite(h.gainLossPercent) && h.gainLossPercent >= 10
  );
  const bestGainLabel = `${Number(bestGainPercent.toFixed(1))}% / 10%`;

  const netWorthProgress = Math.min(100, Math.floor(Math.max(0, accountStatus.totalNetWorth)));
  const isHundredClub = accountStatus.totalNetWorth >= 100;

  return [
    {
      id: 'first_share',
      unlocked: hasFirstShare,
      title: { en: 'First Share', he: 'מניה ראשונה' },
      description: {
        en: 'Buy your first stock or ETF to become a co-owner.',
        he: 'קנה את המניה או תעודת הסל הראשונה שלך והפוך לשותף בחברה.',
      },
      ...(hasFirstShare
        ? {}
        : { progressText: { en: '0 / 1 trade', he: '0 / 1 עסקה' } }),
    },
    {
      id: 'index_investor',
      unlocked: hasIndexFund,
      title: { en: 'Index Investor', he: 'משקיע בתעודת סל' },
      description: {
        en: 'Own an Index Fund (ETF) that bundles many companies together.',
        he: 'החזק תעודת סל (ETF) שכוללת בתוכה עשרות או מאות חברות.',
      },
      ...(hasIndexFund
        ? {}
        : { progressText: { en: '0 / 1 ETF', he: '0 / 1 תעודת סל' } }),
    },
    {
      id: 'diversifier',
      unlocked: isDiversified,
      title: { en: 'Diversified Portfolio', he: 'תיק מפוזר' },
      description: {
        en: 'Hold companies across at least 3 different sectors.',
        he: 'החזק מניות של חברות מ-3 תחומים שונים לפחות.',
      },
      ...(isDiversified
        ? {}
        : {
            progressText: {
              en: `${distinctCategories} / 3 sectors`,
              he: `${distinctCategories} / 3 תחומים`,
            },
          }),
    },
    {
      id: 'patient_holder',
      unlocked: isPatientHolder,
      title: { en: 'Patient Investor', he: 'משקיע סבלני' },
      description: {
        en: 'Hold a stock lot for 30 days or longer without selling.',
        he: 'החזק מניה במשך 30 ימים או יותר בלי למכור.',
      },
      ...(isPatientHolder
        ? {}
        : {
            progressText: {
              en: `${maxHeldDays} / 30 days`,
              he: `${maxHeldDays} / 30 ימים`,
            },
          }),
    },
    {
      id: 'ten_percent_gain',
      unlocked: hasTenPercentGain,
      title: { en: '+10% Holding', he: 'רווח של 10%+' },
      description: {
        en: 'Grow one of your stock holdings by 10% or more.',
        he: 'הגע לרווח של 10% או יותר באחת מהמניות שבתיק שלך.',
      },
      ...(hasTenPercentGain
        ? {}
        : { progressText: { en: bestGainLabel, he: bestGainLabel } }),
    },
    {
      id: 'hundred_club',
      unlocked: isHundredClub,
      title: { en: '100 Club', he: 'מועדון ה-100' },
      description: {
        en: 'Grow your total balance (cash + stocks) to 100 or more.',
        he: 'הגע לשווי תיק כולל (מזומן + מניות) של 100 או יותר.',
      },
      ...(isHundredClub
        ? {}
        : {
            progressText: {
              en: `${netWorthProgress} / 100`,
              he: `${netWorthProgress} / 100`,
            },
          }),
    },
  ];
}

export function computePortfolioDiversity(
  holdings: AggregatedHolding[]
): PortfolioDiversitySummary {
  const totalsByCategory = new Map<StockCategory, number>();
  let totalValue = 0;

  for (const holding of holdings) {
    if (holding.currentValue <= 0) continue;
    totalsByCategory.set(
      holding.category,
      (totalsByCategory.get(holding.category) ?? 0) + holding.currentValue
    );
    totalValue += holding.currentValue;
  }

  if (totalValue <= 0 || totalsByCategory.size === 0) {
    return {
      segments: [],
      categoryCount: 0,
      hasEtf: false,
      topCategoryPercent: 0,
      level: 'empty',
      statusLabel: { en: '', he: '' },
      tip: { en: '', he: '' },
    };
  }

  const sorted = Array.from(totalsByCategory.entries()).sort((a, b) => b[1] - a[1]);

  const rawPercents = sorted.map(([, val]) => Math.max(1, Math.round((val / totalValue) * 100)));
  const sum = rawPercents.reduce((acc, p) => acc + p, 0);
  if (sum !== 100 && rawPercents.length > 0) {
    rawPercents[0] = Math.max(1, rawPercents[0] + (100 - sum));
  }

  const segments: DiversitySegment[] = sorted.map(([category, value], idx) => {
    const meta = CATEGORY_META[category];
    return {
      category,
      value: Number(value.toFixed(2)),
      percent: rawPercents[idx],
      barColorClass: meta.barColorClass,
      dotColorClass: meta.dotColorClass,
      label: meta.label,
    };
  });

  const categoryCount = segments.length;
  const hasEtf = segments.some((s) => s.category === 'etfs');
  const topCategoryPercent = segments[0]?.percent ?? 0;

  let level: DiversityLevel;
  if (hasEtf || (categoryCount >= 3 && topCategoryPercent <= 60)) {
    level = 'balanced';
  } else if (categoryCount >= 2) {
    level = 'growing';
  } else {
    level = 'concentrated';
  }

  const statusLabels: Record<Exclude<DiversityLevel, 'empty'>, LocalizedText> = {
    balanced: { en: 'Balanced', he: 'מפוזר היטב' },
    growing: { en: 'Growing Mix', he: 'פיזור מתפתח' },
    concentrated: { en: 'Single Sector', he: 'תחום אחד' },
  };

  const tips: Record<Exclude<DiversityLevel, 'empty'>, LocalizedText> = {
    balanced: {
      en: 'Your investments are spread out, so a bad week in one company will not sink your whole portfolio.',
      he: 'ההשקעות שלך מפוזרות היטב, כך ששבוע חלש בחברה אחת לא יפיל את כל התיק שלך.',
    },
    growing: {
      en: 'Nice start spreading across sectors. Adding a third sector or an Index Fund (ETF) lowers your risk even more.',
      he: 'התחלה טובה בפיזור בין תחומים. הוספת תחום שלישי או תעודת סל (ETF) תוריד את הסיכון עוד יותר.',
    },
    concentrated: {
      en: 'All your stock money is in one sector. Try adding a different sector or an ETF so your eggs are not in one basket.',
      he: 'כל הכסף המושקע שלך נמצא בתחום אחד. כדאי לשלב תחום נוסף או תעודת סל כדי לא לשים את כל הביצים בסל אחד.',
    },
  };

  return {
    segments,
    categoryCount,
    hasEtf,
    topCategoryPercent,
    level,
    statusLabel: statusLabels[level],
    tip: tips[level],
  };
}

export type LevelStatus = 'completed' | 'active' | 'locked';

export interface EvaluatedMilestone extends MilestoneDefinition {
  unlocked: boolean;
  progressText?: LocalizedText;
}

export interface EvaluatedMilestoneLevel extends Omit<MilestoneLevelDefinition, 'milestones'> {
  status: LevelStatus;
  milestones: EvaluatedMilestone[];
  unlockedCount: number;
  allMilestonesAchieved: boolean;
  canTakeQuiz: boolean;
}

export interface LeveledMilestonesSummary {
  levels: EvaluatedMilestoneLevel[];
  currentLevelNumber: number;
  earnedBadges: LevelBadgeDefinition[];
  totalBadges: number;
}

type StockMetricSlice = Pick<
  StockInfo,
  'volatility' | 'dividendYield' | 'marketCapCategory' | 'marketCap' | 'peRatio' | 'yearlyGrowthPercent'
>;

export function doesStockMatchResearchMission(
  stock: StockMetricSlice | undefined,
  level: number,
  vooYearlyGrowth = 0
): boolean {
  if (!stock) return false;
  switch (level) {
    case 1:
      return stock.volatility === 'turtle';
    case 2:
      return (stock.yearlyGrowthPercent ?? 0) > 6;
    case 3:
      return stock.peRatio > 0 && stock.peRatio <= 30 && (stock.yearlyGrowthPercent ?? 0) > 0;
    case 4:
      return stock.marketCap >= 100 && stock.dividendYield >= 1;
    case 5:
      return (
        stock.peRatio > 0 &&
        stock.peRatio <= 35 &&
        stock.yearlyGrowthPercent !== undefined &&
        stock.yearlyGrowthPercent >= vooYearlyGrowth
      );
    default:
      return false;
  }
}

function formatProgressRatio(current: number, target: number, unitEn: string, unitHe: string): LocalizedText {
  const clamped = Math.min(target, Math.max(0, Math.floor(current)));
  return {
    en: `${clamped} / ${target} ${unitEn}`.trim(),
    he: `${clamped} / ${target} ${unitHe}`.trim(),
  };
}

export function computeLeveledMilestones({
  holdings,
  transactions,
  accountStatus,
  child,
  levelStartTimes = {},
  stockLookup = (ticker: string) => marketService.getStock(ticker),
  nowMs = Date.now(),
}: {
  holdings: AggregatedHolding[];
  transactions: TransactionRecord[];
  accountStatus: AccountStatus;
  child: Pick<
    ChildProfile,
    'hasCompletedTour' | 'completedMilestoneLevels' | 'completedResearchLevels'
  >;
  levelStartTimes?: Record<number, string>;
  stockLookup?: (ticker: string) => StockMetricSlice | undefined;
  nowMs?: number;
}): LeveledMilestonesSummary {
  const completedSet = new Set(
    (child.completedMilestoneLevels ?? []).filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)
  );

  let currentLevelNumber = 5;
  for (let lvl = 1; lvl <= 5; lvl++) {
    if (!completedSet.has(lvl)) {
      currentLevelNumber = lvl;
      break;
    }
  }

  // Precompute portfolio metrics once across all 5 levels
  const buyTxCount = transactions.filter((tx) => tx.type === 'BUY_STOCK').length;
  const hasAnyBuy = holdings.length > 0 || buyTxCount > 0;
  const holdingCount = holdings.length;
  const distinctCategories = new Set(holdings.map((h) => h.category)).size;
  const diversity = computePortfolioDiversity(holdings);

  let maxHeldDays = 0;
  for (const h of holdings) {
    for (const lot of h.lots) {
      if (lot.remainingShares <= 0) continue;
      const buyMs = Date.parse(lot.buyDate);
      if (!Number.isFinite(buyMs)) continue;
      const days = Math.max(0, Math.floor((nowMs - buyMs) / MS_PER_DAY));
      if (days > maxHeldDays) maxHeldDays = days;
    }
  }

  const maxLotsInHolding = holdings.reduce((m, h) => Math.max(m, h.lots.length), 0);
  const bestGainPercent = holdings.reduce(
    (best, h) =>
      Number.isFinite(h.gainLossPercent) && h.gainLossPercent > best ? h.gainLossPercent : best,
    0
  );

  const totalInvested = holdings.reduce((sum, h) => sum + Math.max(0, h.currentValue), 0);
  const etfValue = holdings
    .filter((h) => h.category === 'etfs')
    .reduce((sum, h) => sum + Math.max(0, h.currentValue), 0);
  const etfSharePercent = totalInvested > 0 ? Math.round((etfValue / totalInvested) * 100) : 0;

  const maxSingleHoldingShare =
    totalInvested > 0
      ? Math.max(...holdings.map((h) => (Math.max(0, h.currentValue) / totalInvested) * 100))
      : 0;

  const stockInfos = holdings.map((h) => stockLookup(h.ticker));
  const vooYearlyGrowth = stockLookup('SPY')?.yearlyGrowthPercent ?? 0;
  const turtleCount = stockInfos.filter((s) => s?.volatility === 'turtle').length;
  const dividendCount = stockInfos.filter((s) => (s?.dividendYield ?? 0) > 0).length;
  const megaTitanCount = stockInfos.filter((s) => s?.marketCapCategory === 'mega_titan').length;

  const heldTickers = new Set(holdings.map((h) => h.ticker.toUpperCase()));
  const hasBuySince = (
    level: number,
    predicate: (ticker: string, holding?: AggregatedHolding) => boolean
  ): boolean => {
    const startIso = levelStartTimes[level];
    const startMs = startIso ? Date.parse(startIso) : NaN;
    if (!Number.isFinite(startMs)) {
      return holdings.some((h) => predicate(h.ticker, h));
    }
    return transactions.some((tx) => {
      if (tx.type !== 'BUY_STOCK' || !tx.ticker) return false;
      const txMs = Date.parse(tx.timestamp);
      if (!Number.isFinite(txMs) || txMs < startMs) return false;
      const sym = tx.ticker.toUpperCase();
      if (!heldTickers.has(sym)) return false;
      const holding = holdings.find((h) => h.ticker.toUpperCase() === sym);
      return predicate(sym, holding);
    });
  };

  const hasEtfInL2 = hasBuySince(2, (_t, h) => h?.category === 'etfs');
  const hasSteadyInL2 = hasBuySince(2, (t) => stockLookup(t)?.volatility === 'turtle');
  const hasBatchInL3 = hasBuySince(3, (_t, h) => (h?.lots.length ?? 0) >= 2);
  const hasResearchL1 = stockInfos.some((s) => doesStockMatchResearchMission(s, 1, vooYearlyGrowth));
  const hasResearchL2 = hasBuySince(2, (t) =>
    doesStockMatchResearchMission(stockLookup(t), 2, vooYearlyGrowth)
  );
  const hasResearchL3 = hasBuySince(3, (t) =>
    doesStockMatchResearchMission(stockLookup(t), 3, vooYearlyGrowth)
  );
  const hasResearchL4 = hasBuySince(4, (t) =>
    doesStockMatchResearchMission(stockLookup(t), 4, vooYearlyGrowth)
  );
  const hasResearchL5 = hasBuySince(5, (t) =>
    doesStockMatchResearchMission(stockLookup(t), 5, vooYearlyGrowth)
  );

  const hasProfitableSell = transactions.some(
    (tx) => tx.type === 'SELL_STOCK' && (tx.realizedGainLoss ?? 0) > 0
  );

  const cashTarget = Math.max(10, Number((accountStatus.totalNetWorth * 0.1).toFixed(2)));
  const hasCashReserve =
    accountStatus.cashBalance >= 10 ||
    (accountStatus.totalNetWorth > 0 && accountStatus.cashBalance >= cashTarget);

  const evaluateMilestone = (def: MilestoneDefinition): EvaluatedMilestone => {
    let unlocked = false;
    let progressText: LocalizedText | undefined;

    switch (def.id) {
      // Level 1
      case 'first_share':
        unlocked = hasAnyBuy;
        if (!unlocked) progressText = { en: '0 / 1 trade', he: '0 / 1 עסקה' };
        break;
      case 'cash_reserve':
        unlocked = hasCashReserve;
        if (!unlocked) {
          progressText = {
            en: `${Math.floor(accountStatus.cashBalance)} / 10 cash`,
            he: `${Math.floor(accountStatus.cashBalance)} / 10 מזומן`,
          };
        }
        break;
      case 'two_companies':
        unlocked = holdingCount >= 2;
        if (!unlocked) progressText = formatProgressRatio(holdingCount, 2, 'stocks', 'מניות');
        break;
      case 'two_sectors':
        unlocked = distinctCategories >= 2;
        if (!unlocked) progressText = formatProgressRatio(distinctCategories, 2, 'sectors', 'תחומים');
        break;
      case 'invested_25':
        unlocked = accountStatus.investedValue >= 25;
        if (!unlocked) progressText = formatProgressRatio(accountStatus.investedValue, 25, '', '');
        break;
      case 'research_l1_steady':
        unlocked = hasResearchL1;
        if (!unlocked) progressText = { en: 'Buy 1 Low-Volatility stock', he: 'קנה מניה יציבה אחת' };
        break;

      // Level 2
      case 'index_investor':
        unlocked = hasEtfInL2;
        if (!unlocked) progressText = { en: '0 / 1 ETF', he: '0 / 1 תעודת סל' };
        break;
      case 'three_sectors':
        unlocked = distinctCategories >= 3;
        if (!unlocked) progressText = formatProgressRatio(distinctCategories, 3, 'sectors', 'תחומים');
        break;
      case 'balanced_mix':
        unlocked =
          diversity.level === 'balanced' &&
          diversity.categoryCount >= 3 &&
          diversity.topCategoryPercent <= 55;
        if (!unlocked) {
          progressText =
            diversity.categoryCount < 3
              ? formatProgressRatio(diversity.categoryCount, 3, 'sectors', 'תחומים')
              : diversity.statusLabel;
        }
        break;
      case 'no_single_giant':
        unlocked = holdingCount >= 4 && maxSingleHoldingShare <= 40;
        if (!unlocked) {
          progressText =
            holdingCount < 4
              ? formatProgressRatio(holdingCount, 4, 'stocks', 'מניות')
              : {
                  en: `Top: ${Math.round(maxSingleHoldingShare)}% (max 40%)`,
                  he: `מובילה: ${Math.round(maxSingleHoldingShare)}% (עד 40%)`,
                };
        }
        break;
      case 'steady_anchor':
        unlocked = hasSteadyInL2 && turtleCount >= 2;
        if (!unlocked) progressText = formatProgressRatio(turtleCount, 2, 'steady stocks', 'מניות יציבות');
        break;
      case 'research_l2_growth':
        unlocked = hasResearchL2;
        if (!unlocked) progressText = { en: 'Buy 1 stock > +6% 1Y', he: 'קנה מניה מעל 6% שנתי' };
        break;

      // Level 3
      case 'seven_day_holder':
        unlocked = maxHeldDays >= 7;
        if (!unlocked) progressText = formatProgressRatio(maxHeldDays, 7, 'days', 'ימים');
        break;
      case 'thirty_day_holder':
        unlocked = maxHeldDays >= 30;
        if (!unlocked) progressText = formatProgressRatio(maxHeldDays, 30, 'days', 'ימים');
        break;
      case 'batch_buyer':
        unlocked = hasBatchInL3;
        if (!unlocked) progressText = formatProgressRatio(maxLotsInHolding, 2, 'batches', 'מנות');
        break;
      case 'research_l3_pe_growth':
        unlocked = hasResearchL3;
        if (!unlocked) progressText = { en: 'Buy P/E 1–30 & 1Y > 0%', he: 'קנה P/E 1–30 וצמיחה חיובית' };
        break;
      case 'ten_percent_gain':
        unlocked = bestGainPercent >= 10;
        if (!unlocked) {
          const pctLabel = `${Number(bestGainPercent.toFixed(1))}% / 10%`;
          progressText = { en: pctLabel, he: pctLabel };
        }
        break;
      case 'hundred_club':
        unlocked = accountStatus.totalNetWorth >= 100;
        if (!unlocked) progressText = formatProgressRatio(accountStatus.totalNetWorth, 100, '', '');
        break;

      // Level 4
      case 'dividend_earner':
        unlocked = dividendCount >= 2;
        if (!unlocked) progressText = formatProgressRatio(dividendCount, 2, 'dividend stocks', 'מניות דיבידנד');
        break;
      case 'global_titan':
        unlocked = megaTitanCount >= 2;
        if (!unlocked) progressText = formatProgressRatio(megaTitanCount, 2, 'mega titans', 'ענקיות שוק');
        break;
      case 'four_sectors':
        unlocked = distinctCategories >= 4;
        if (!unlocked) progressText = formatProgressRatio(distinctCategories, 4, 'sectors', 'תחומים');
        break;
      case 'research_l4_dividend_giant':
        unlocked = hasResearchL4;
        if (!unlocked) progressText = { en: 'Buy $100B+ & Div >= 1%', he: 'קנה ענקית $100B+ ודיבידנד 1%+' };
        break;
      case 'positive_portfolio':
        unlocked = accountStatus.lifetimeNetGainLoss > 0;
        if (!unlocked) {
          progressText = { en: 'Need net profit > 0', he: 'נדרש רווח כולל חיובי' };
        }
        break;
      case 'invested_150':
        unlocked = accountStatus.investedValue >= 150;
        if (!unlocked) progressText = formatProgressRatio(accountStatus.investedValue, 150, '', '');
        break;

      // Level 5
      case 'ninety_day_holder':
        unlocked = maxHeldDays >= 90;
        if (!unlocked) progressText = formatProgressRatio(maxHeldDays, 90, 'days', 'ימים');
        break;
      case 'research_l5_beat_market':
        unlocked = hasResearchL5;
        if (!unlocked) progressText = { en: 'Buy P/E 1–35 >= VOO 1Y', he: 'קנה P/E 1–35 מעל VOO' };
        break;
      case 'twenty_percent_gain':
        unlocked = bestGainPercent >= 20;
        if (!unlocked) {
          const pctLabel = `${Number(bestGainPercent.toFixed(1))}% / 20%`;
          progressText = { en: pctLabel, he: pctLabel };
        }
        break;
      case 'etf_core_70':
        unlocked = etfSharePercent >= 70;
        if (!unlocked) {
          const pctLabel = `${etfSharePercent}% / 70% ETF`;
          progressText = { en: pctLabel, he: pctLabel };
        }
        break;
      case 'smart_gain_rebalance':
        unlocked = hasProfitableSell || accountStatus.lifetimeReturnPercent >= 10;
        if (!unlocked) {
          progressText = {
            en: '1 profitable sale or +10% total',
            he: 'מכירה ברווח או +10% בתיק',
          };
        }
        break;
      case 'two_fifty_club':
        unlocked = accountStatus.totalNetWorth >= 250;
        if (!unlocked) progressText = formatProgressRatio(accountStatus.totalNetWorth, 250, '', '');
        break;
    }

    return {
      ...def,
      unlocked,
      ...(unlocked ? {} : { progressText }),
    };
  };

  const levels: EvaluatedMilestoneLevel[] = MILESTONE_LEVELS.map((lvlDef) => {
    const status: LevelStatus = completedSet.has(lvlDef.level)
      ? 'completed'
      : lvlDef.level === currentLevelNumber
        ? 'active'
        : 'locked';

    const evaluatedMilestones = lvlDef.milestones.map(evaluateMilestone);
    const unlockedCount = evaluatedMilestones.filter((m) => m.unlocked).length;
    const allMilestonesAchieved = unlockedCount === evaluatedMilestones.length;

    return {
      ...lvlDef,
      status,
      milestones: evaluatedMilestones,
      unlockedCount,
      allMilestonesAchieved,
      canTakeQuiz: status === 'active' && allMilestonesAchieved,
    };
  });

  const earnedBadges = MILESTONE_LEVELS.filter((l) => completedSet.has(l.level)).map((l) => l.badge);

  return {
    levels,
    currentLevelNumber,
    earnedBadges,
    totalBadges: MILESTONE_LEVELS.length,
  };
}

