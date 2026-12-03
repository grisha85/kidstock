import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { ChildProfile, AccountStatus, AggregatedHolding, StockCategory, TransactionRecord } from '../types';
import { marketService } from '../services/marketService';
import { soundService } from '../services/soundService';
import { GrowthHistoryChart } from './GrowthHistoryChart';
import { StockLogo } from './StockLogo';
import { MarketExplainerCard } from './MarketExplainerCard';
import { ExplainerTooltip } from './ExplainerTooltip';
import { PortfolioDiversityBar } from './PortfolioDiversityBar';
import { InvestorMilestonesCard } from './InvestorMilestonesCard';
import { formatGainLoss, formatCurrency, formatDate } from '../utils/formatters';
import {
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  Plus,
  Layers,
  History,
} from 'lucide-react';

interface KidDashboardProps {
  child: ChildProfile;
  accountStatus: AccountStatus;
  holdings: AggregatedHolding[];
  transactions: TransactionRecord[];
  onSelectStock: (ticker: string) => void;
  onOpenHistory: () => void;
  showTourBanner?: boolean;
  onStartTour?: () => void;
  onDismissTour?: () => void;
}

const CATEGORIES: Array<{
  id: StockCategory;
  label: { en: string; he: string };
  emoji: string;
  summary: { en: string; he: string };
}> = [
  {
    id: 'gaming',
    label: { en: 'Gaming & Toys', he: 'משחקים וגיימינג' },
    emoji: '🎮',
    summary: {
      en: 'Video games, consoles, and interactive entertainment companies that earn revenue from games, subscriptions, and digital items.',
      he: 'משחקי וידאו, קונסולות וחברות בידור אינטראקטיבי שמרוויחות ממכירת משחקים, מנויים ופריטים דיגיטליים.',
    },
  },
  {
    id: 'tech',
    label: { en: 'Tech & Phones', he: 'טלפונים וטכנולוגיה' },
    emoji: '📱',
    summary: {
      en: 'Technology leaders building smartphones, cloud platforms, streaming apps, search engines, and AI processors used worldwide.',
      he: 'חברות הטכנולוגיה שמפתחות סמארטפונים, שירותי ענן, אפליקציות סטרימינג, מנועי חיפוש ושבבי AI לשימוש עולמי.',
    },
  },
  {
    id: 'treats',
    label: { en: 'Food & Drinks', he: 'מזון ומשקאות' },
    emoji: '🍔',
    summary: {
      en: 'Global food, beverage, and restaurant brands sold in supermarkets and locations around the world every day.',
      he: 'מותגי מזון, משקאות ומסעדות בינלאומיים שנמכרים במיליוני סופרמרקטים וסניפים בכל יום.',
    },
  },
  {
    id: 'fashion',
    label: { en: 'Shoes & Apparel', he: 'נעליים ואופנה' },
    emoji: '👟',
    summary: {
      en: 'Athletic footwear, sportswear, and lifestyle apparel brands worn by athletes, students, and consumers globally.',
      he: 'מותגי נעלי ספורט, הלבשה וציוד אתלטי שספורטאים ובני נוער לובשים ברחבי העולם.',
    },
  },
  {
    id: 'movies',
    label: { en: 'Media & Parks', he: 'סרטים ופארקים' },
    emoji: '🍿',
    summary: {
      en: 'Film studios, theme parks, live events, and publishing companies creating blockbuster franchises and entertainment.',
      he: 'אולפני קולנוע, פארקי שעשועים, הופעות חיות והוצאות ספרים שיוצרים תכני בידור מובילים.',
    },
  },
  {
    id: 'cars',
    label: { en: 'Autos & Mobility', he: 'מכוניות ותחבורה' },
    emoji: '🚗',
    summary: {
      en: 'Electric vehicles, automakers, and ride-hailing networks transforming modern transportation.',
      he: 'כלי רכב חשמליים, יצרניות רכב ורשתות תחבורה חכמות שמשנים את עולם הניידות.',
    },
  },
  {
    id: 'stores',
    label: { en: 'Retail & Travel', he: 'קמעונאות וחופשות' },
    emoji: '🛒',
    summary: {
      en: 'Major retail chains, wholesale clubs, and travel platforms where millions of households shop and book trips.',
      he: 'רשתות קמעונאות גדולות, מועדוני צרכנות ופלטפורמות תיירות שבהן מיליוני משפחות קונות ומזמינות חופשות.',
    },
  },
  {
    id: 'etfs',
    label: { en: 'Index Funds (ETFs)', he: 'תעודות סל (ETFs)' },
    emoji: '🌍',
    summary: {
      en: 'Index Funds (ETFs) bundle hundreds of leading companies into a single share. If one company dips, the others help balance your portfolio.',
      he: 'תעודות סל מחזיקות מאות חברות מובילות ביחד ביחידה אחת! אם חברה אחת יורדת, האחרות מאזנות את התיק—הדרך החכמה לפיזור סיכונים.',
    },
  },
];

export const KidDashboard: React.FC<KidDashboardProps> = ({
  child,
  accountStatus,
  holdings,
  transactions,
  onSelectStock,
  onOpenHistory,
  showTourBanner,
  onStartTour,
  onDismissTour,
}) => {
  const { language, t } = useLanguage();
  const isHe = language === 'he';
  const [selectedCategory, setSelectedCategory] = useState<StockCategory>('gaming');
  const [expandedTickers, setExpandedTickers] = useState<Record<string, boolean>>({});
  const ignoreStockClickUntilRef = useRef<number>(0);

  useEffect(() => {
    void marketService.refreshCategory(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    const ownedTickers = holdings.map((h) => h.ticker);
    if (ownedTickers.length > 0) {
      void marketService.refreshTickers(ownedTickers);
    }
  }, [holdings.length]);

  const toggleExpand = (ticker: string) => {
    soundService.playClick();
    setExpandedTickers((prev) => ({
      ...prev,
      [ticker]: !prev[ticker],
    }));
  };

  const isNetProfitPositive = accountStatus.lifetimeNetGainLoss >= 0;
  const lifetimeGainFmt = formatGainLoss(
    accountStatus.lifetimeNetGainLoss,
    accountStatus.lifetimeReturnPercent
  );

  // Direct category lookup without redundant multi-field string scanning
  const categoryStocks = marketService.getStocksByCategory(selectedCategory);
  const selectedCategoryObj = CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-slate-900 pb-16">
      {/* First-Visit Quick Tour Prompt Banner (tracked per child) */}
      {showTourBanner && onStartTour && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-5 sm:p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-300">
          <div>
            <h3 className="text-base sm:text-lg font-black leading-tight text-white">
              {t.howItWorks.firstVisitBannerTitle}
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 font-medium mt-0.5">
              {t.howItWorks.firstVisitBannerText}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                soundService.playClick();
                onDismissTour?.();
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              {t.howItWorks.firstVisitDismissBtn}
            </button>
            <button
              onClick={() => {
                soundService.playTradeSuccess();
                onStartTour();
              }}
              className="px-4 py-2.5 rounded-xl bg-white text-blue-700 font-black text-xs shadow-md hover:bg-blue-50 transition-all hover:scale-105"
            >
              {t.howItWorks.firstVisitStartBtn}
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 1: THE BALANCE + TRANSACTION HISTORY POPUP BUTTON + GROWTH GRAPH
         ========================================================================= */}
      <div
        data-tour="total-balance"
        className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left: Total Balance, Piggy Bank, Profit & History Button */}
          <div className="space-y-4">
            {/* Total Balance */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  {isHe ? 'שווי תיק כולל' : 'Total Balance'}
                </span>
                <ExplainerTooltip topic="totalBalance" />
              </div>
              <div className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                {formatCurrency(accountStatus.totalNetWorth)}
              </div>
            </div>

            {/* Quick Summary Pills: Piggy Bank Cash, Profit, & Transaction History Popup */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Cash in Piggy Bank */}
              <div
                data-tour="piggy-cash"
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-emerald-50 border border-emerald-200"
              >
                <span className="text-xs font-bold text-emerald-800">
                  {isHe ? 'מזומן בקופה:' : 'Piggy Bank Cash:'}
                </span>
                <span className="text-sm font-black text-emerald-700">
                  {formatCurrency(accountStatus.cashBalance)}
                </span>
                <ExplainerTooltip topic="piggyCash" />
              </div>

              {/* All-time Profit / Loss */}
              <div
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-2xl border ${
                  isNetProfitPositive
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                {isNetProfitPositive ? (
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-rose-600" />
                )}
                <div className="text-left rtl:text-right">
                  <span className="text-[11px] font-bold block leading-tight">
                    {isHe ? 'רווח/הפסד כולל:' : 'Total Profit:'}
                  </span>
                  <span dir="ltr" className="text-sm font-black block leading-tight">
                    {lifetimeGainFmt.combined}
                  </span>
                </div>
                <ExplainerTooltip topic="percent" />
              </div>

              {/* Transaction History Popup Trigger Button */}
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onOpenHistory();
                }}
                className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-300 font-extrabold text-xs transition-all shadow-2xs"
              >
                <History className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{isHe ? 'היסטוריית עסקאות' : 'History'}</span>
              </button>
            </div>
          </div>

          {/* Right: Weekly Growth History Chart */}
          <div className="flex-1 w-full lg:max-w-md">
            <GrowthHistoryChart child={child} accountStatus={accountStatus} />
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 2: CURRENT STOCK TABLE (WITH BATCH BUY EXPANSION)
         ========================================================================= */}
      <div
        data-tour="stock-holdings"
        className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200"
      >
        <div className="flex items-center justify-between mb-4 gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {isHe ? 'המניות שלך' : 'Your Stocks'}
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 font-bold text-slate-600">
              {holdings.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onOpenHistory();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold transition-colors"
          >
            <History className="w-3.5 h-3.5 text-blue-600" />
            <span>{isHe ? 'יומן פעולות מלא' : 'Transaction History'}</span>
          </button>
        </div>

        <PortfolioDiversityBar holdings={holdings} />

        {holdings.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400">
            <p className="text-sm font-bold text-slate-700">
              {isHe ? 'עדיין לא קנית מניות!' : "You don't own any stocks yet!"}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isHe
                ? 'בחר קטגוריה למטה ולחץ על "קנה" כדי לקנות את חלק המניה הראשון שלך!'
                : 'Pick a category below and click Buy to own your first share!'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {holdings.map((h) => {
              const isExpanded = !!expandedTickers[h.ticker];
              const stockData = marketService.getStock(h.ticker);
              const shortDesc = stockData
                ? isHe
                  ? stockData.kidDescription.he
                  : stockData.kidDescription.en
                : '';
              const holdingGainFmt = formatGainLoss(
                h.unrealizedGainLoss,
                h.gainLossPercent
              );

              return (
                <div
                  key={h.ticker}
                  className="rounded-2xl border border-slate-200 overflow-hidden hover:border-blue-400 transition-all bg-white"
                >
                  {/* Main Holding Row */}
                  <div
                    onClick={() => toggleExpand(h.ticker)}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/60 transition-colors"
                  >
                    {/* Left: Company Logo, Name & Short Description */}
                    <div className="flex items-center gap-3.5">
                      <StockLogo
                        ticker={h.ticker}
                        name={h.companyName}
                        emoji={h.emoji}
                        domain={h.domain}
                        size="md"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-black text-slate-900">
                            {h.companyName}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-bold uppercase">
                            {h.ticker}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium line-clamp-1 max-w-sm mt-0.5">
                          {shortDesc}
                        </p>
                      </div>
                    </div>

                    {/* Right: Value, Profit ($ and %), and Action */}
                    <div className="flex items-center justify-between sm:justify-end gap-6">
                      <div className="text-left sm:text-right">
                        <span className="text-xs text-slate-400 font-bold block">
                          {isHe ? 'שווי שברשותך:' : 'What You Own:'}
                        </span>
                        <span className="text-base sm:text-lg font-black text-slate-900 block">
                          {formatCurrency(h.currentValue)}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-slate-400 font-bold block mb-0.5">
                          {isHe ? 'רווח/הפסד:' : 'Gain / Loss:'}
                        </span>
                        <div
                          dir="ltr"
                          className={`text-xs sm:text-sm font-black inline-flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap shadow-2xs ${holdingGainFmt.badgeClasses}`}
                        >
                          <span>{holdingGainFmt.amountFormatted}</span>
                          <span className="text-[11px] opacity-80 font-bold">
                            ({holdingGainFmt.percentFormatted})
                          </span>
                        </div>
                      </div>

                      {/* Buy More / Sell Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          soundService.playClick();
                          onSelectStock(h.ticker);
                        }}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-xs transition-colors shrink-0"
                      >
                        {isHe ? 'קנה / מכור' : 'Buy / Sell'}
                      </button>

                      {/* Expand Chevron */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpand(h.ticker);
                        }}
                        className="p-1 rounded-full text-slate-400 hover:text-slate-700"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expandable Per-Batch Buy Lots Drawer */}
                  {isExpanded && (
                    <div className="bg-slate-50 p-4 border-t border-slate-200 space-y-2 animate-in fade-in duration-100">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        <Layers className="w-4 h-4 text-blue-600" />
                        <span>
                          {isHe
                            ? `מנות קנייה נפרדות (${h.lots.length} רכישות)`
                            : `Individual Buy Batches (${h.lots.length} purchases)`}
                        </span>
                        <ExplainerTooltip topic="batchLots" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {h.lots.map((lot, idx) => {
                          const lotVal = Number(
                            (lot.remainingShares * h.currentPrice).toFixed(2)
                          );
                          const lotProfit = Number((lotVal - lot.totalCost).toFixed(2));
                          const lotPct =
                            lot.totalCost > 0
                              ? Number(((lotProfit / lot.totalCost) * 100).toFixed(1))
                              : 0;
                          const lotGainFmt = formatGainLoss(lotProfit, lotPct);

                          return (
                            <div
                              key={lot.id}
                              className="p-3 rounded-xl bg-white border border-slate-200 text-xs flex justify-between items-center"
                            >
                              <div className="flex items-center gap-2">
                                <StockLogo ticker={lot.ticker} name={lot.ticker} size="sm" />
                                <div>
                                  <span className="font-extrabold text-slate-900 block">
                                    {isHe
                                      ? `מנה #${h.lots.length - idx}`
                                      : `Batch #${h.lots.length - idx}`}
                                  </span>
                                  <span className="text-[11px] text-slate-400">
                                    <span dir="ltr">{formatDate(lot.buyDate)}</span> •{' '}
                                    <span className="font-semibold text-slate-600">
                                      {isHe ? 'מחיר קנייה' : 'Buy @'} {formatCurrency(lot.buyPrice)}
                                    </span>
                                  </span>
                                </div>
                              </div>

                              <div className="text-right">
                                <span className="text-slate-600 block">
                                  {isHe
                                    ? `השקעת ${formatCurrency(lot.totalCost)}`
                                    : `Invested ${formatCurrency(lot.totalCost)}`}
                                </span>
                                <span
                                  dir="ltr"
                                  className={`font-black ${lotGainFmt.textClasses}`}
                                >
                                  {lotGainFmt.combined}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* =========================================================================
          SECTION 2.2: INVESTOR MILESTONES (AUTO-UNLOCKED HABITS)
         ========================================================================= */}
      <InvestorMilestonesCard
        holdings={holdings}
        transactions={transactions}
        accountStatus={accountStatus}
      />

      {/* =========================================================================
          SECTION 2.5: HOW THE STOCK MARKET WORKS (EDUCATIONAL FOR 10y+ KIDS)
         ========================================================================= */}
      <MarketExplainerCard />

      {/* =========================================================================
          SECTION 3: STOCK MARKET CATALOG (8 SYMMETRIC CATEGORY BUTTONS)
         ========================================================================= */}
      <div
        data-tour="stock-market"
        style={{ overflowAnchor: 'none' }}
        className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {isHe ? 'חנות המניות' : 'Stock Market'}
          </h3>
        </div>

        {/* 8-Column Symmetric Category Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 mb-6">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const label = isHe ? cat.label.he : cat.label.en;

            return (
              <button
                key={cat.id}
                type="button"
                onPointerDown={() => {
                  ignoreStockClickUntilRef.current = Date.now() + 650;
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  soundService.playClick();
                  ignoreStockClickUntilRef.current = Date.now() + 650;
                  setSelectedCategory(cat.id);
                }}
                className={`p-3 rounded-2xl text-xs font-extrabold transition-colors border flex flex-col items-center justify-center gap-1.5 ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/25'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <span className="text-2xl">{cat.emoji}</span>
                <span className="text-center leading-tight">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Category Summary Card */}
        {selectedCategoryObj && (
          <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3 shadow-xs">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                  {isHe ? selectedCategoryObj.label.he : selectedCategoryObj.label.en}
                </h4>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-extrabold">
                  {categoryStocks.length} {isHe ? 'חברות זמינות' : 'Stocks Available'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                {isHe ? selectedCategoryObj.summary.he : selectedCategoryObj.summary.en}
              </p>
            </div>
          </div>
        )}

        {/* Stocks Grid for the Selected Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-h-[380px] content-start">
          {categoryStocks.map((stock) => {
            const desc = isHe ? stock.kidDescription.he : stock.kidDescription.en;
            const dailyFmt = formatGainLoss(
              stock.dailyChangePercent,
              stock.dailyChangePercent
            );

            return (
              <div
                key={stock.ticker}
                onClick={() => {
                  if (Date.now() < ignoreStockClickUntilRef.current) return;
                  soundService.playClick();
                  onSelectStock(stock.ticker);
                }}
                className="p-5 rounded-3xl bg-slate-50/70 border border-slate-200 hover:border-emerald-500 hover:shadow-lg hover:bg-white transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-3">
                      <StockLogo
                        ticker={stock.ticker}
                        name={stock.name}
                        emoji={stock.emoji}
                        domain={stock.domain}
                        size="md"
                        className="group-hover:scale-110 transition-transform shrink-0"
                      />
                      <div>
                        <div className="font-black text-base sm:text-lg text-slate-900 group-hover:text-emerald-600 transition-colors leading-tight">
                          {stock.name}
                        </div>
                        <span className="text-xs text-slate-400 font-bold uppercase">
                          {stock.ticker}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-black text-sm text-slate-900">
                        {stock.currentPrice > 0 ? formatCurrency(stock.currentPrice) : '—'}
                      </div>
                      {stock.currentPrice > 0 && (
                        <span
                          dir="ltr"
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full inline-block ${dailyFmt.badgeClasses}`}
                        >
                          {dailyFmt.percentFormatted}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-medium mt-1">
                    {desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-semibold">
                    {isHe ? 'השקע כל סכום שתרצה' : 'Invest any $ you want'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (Date.now() < ignoreStockClickUntilRef.current) return;
                      soundService.playClick();
                      onSelectStock(stock.ticker);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm transition-transform group-hover:scale-105"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isHe ? 'קנה' : 'Buy'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
