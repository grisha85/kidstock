import {
  AccountStatus,
  AggregatedHolding,
  LocalizedText,
  StockCategory,
  TransactionRecord,
} from '../types';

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
