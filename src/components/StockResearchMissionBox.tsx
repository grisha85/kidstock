import React from 'react';
import { AggregatedHolding, StockInfo } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { marketService } from '../services/marketService';
import { doesStockMatchResearchMission } from '../services/portfolioInsights';
import { CheckCircle2, Search, XCircle } from 'lucide-react';

interface StockResearchMissionBoxProps {
  stock: StockInfo;
  holdings: AggregatedHolding[];
  currentLevel: number;
  isMissionCompleted?: boolean;
}

export const StockResearchMissionBox: React.FC<StockResearchMissionBoxProps> = ({
  stock,
  holdings,
  currentLevel,
  isMissionCompleted,
}) => {
  const { language } = useLanguage();
  const isHe = language === 'he';

  const vooYearlyGrowth = marketService.getStock('SPY')?.yearlyGrowthPercent ?? 0;
  const stockQualifies = doesStockMatchResearchMission(stock, currentLevel, vooYearlyGrowth);
  const alreadyCompleted =
    isMissionCompleted ??
    holdings.some((h) =>
      doesStockMatchResearchMission(marketService.getStock(h.ticker), currentLevel, vooYearlyGrowth)
    );

  if (alreadyCompleted) {
    return (
      <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-2.5 text-xs font-extrabold text-emerald-800">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>
          {isHe
            ? `משימת המחקר והקנייה של שלב ${currentLevel} הושלמה!`
            : `Level ${currentLevel} Research & Buy mission completed!`}
        </span>
      </div>
    );
  }

  const ruleText = (() => {
    switch (currentLevel) {
      case 1:
        return {
          en: 'Mission: Buy a Low Volatility (Stable) stock or ETF.',
          he: 'משימה: קנה מניה או תעודת סל עם תנודתיות נמוכה (יציבה).',
          detailEn: `This stock: ${
            stock.volatility === 'turtle'
              ? 'Low Volatility (Stable)'
              : stock.volatility === 'dolphin'
                ? 'Medium Volatility'
                : 'High Volatility'
          }`,
          detailHe: `המניה הזו: ${
            stock.volatility === 'turtle'
              ? 'תנודתיות נמוכה (יציבה)'
              : stock.volatility === 'dolphin'
                ? 'תנודתיות בינונית'
                : 'תנודתיות גבוהה'
          }`,
        };
      case 2:
        return {
          en: 'Mission: Buy a stock with 1-Year Growth above +6%.',
          he: 'משימה: קנה מניה עם צמיחה שנתית (1Y) מעל 6%+. ',
          detailEn: `This stock 1Y Growth: ${
            stock.yearlyGrowthPercent !== undefined ? `${stock.yearlyGrowthPercent}%` : '—'
          }`,
          detailHe: `צמיחה שנתית במניה זו: ${
            stock.yearlyGrowthPercent !== undefined ? `${stock.yearlyGrowthPercent}%` : '—'
          }`,
        };
      case 3:
        return {
          en: 'Mission: Buy a stock with P/E Ratio 1–30 AND positive 1Y Growth (> 0%).',
          he: 'משימה: קנה מניה עם מכפיל רווח (P/E) בין 1 ל-30 וגם צמיחה שנתית חיובית (> 0%).',
          detailEn: `This stock: P/E ${stock.peRatio > 0 ? `${stock.peRatio}x` : 'N/A'} · 1Y ${
            stock.yearlyGrowthPercent !== undefined ? `${stock.yearlyGrowthPercent}%` : '—'
          }`,
          detailHe: `המניה הזו: P/E ${stock.peRatio > 0 ? `${stock.peRatio}x` : 'ללא'} · 1Y ${
            stock.yearlyGrowthPercent !== undefined ? `${stock.yearlyGrowthPercent}%` : '—'
          }`,
        };
      case 4:
        return {
          en: 'Mission: Buy a large company ($100B+ Market Cap) with Dividend Yield >= 1%.',
          he: 'משימה: קנה חברת ענק ($100B+ שווי שוק) עם תשואת דיבידנד של 1% לפחות.',
          detailEn: `This stock: $${stock.marketCap.toFixed(0)}B · Dividend ${stock.dividendYield.toFixed(2)}%`,
          detailHe: `המניה הזו: $${stock.marketCap.toFixed(0)}B · דיבידנד ${stock.dividendYield.toFixed(2)}%`,
        };
      default:
        return {
          en: `Mission: Buy a profitable stock (P/E 1–35) beating S&P 500 SPY (${vooYearlyGrowth.toFixed(1)}% 1Y).`,
          he: `משימה: קנה מניה רווחית (P/E 1–35) שעוקפת את מדד S&P 500 SPY (${vooYearlyGrowth.toFixed(1)}% שנתי).`,
          detailEn: `This stock: P/E ${stock.peRatio > 0 ? `${stock.peRatio}x` : 'N/A'} · 1Y ${
            stock.yearlyGrowthPercent !== undefined ? `${stock.yearlyGrowthPercent}%` : '—'
          }`,
          detailHe: `המניה הזו: P/E ${stock.peRatio > 0 ? `${stock.peRatio}x` : 'ללא'} · 1Y ${
            stock.yearlyGrowthPercent !== undefined ? `${stock.yearlyGrowthPercent}%` : '—'
          }`,
        };
    }
  })();

  return (
    <div
      className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
        stockQualifies
          ? 'bg-emerald-50/70 border-emerald-200'
          : 'bg-slate-50 border-slate-200'
      }`}
    >
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
          <Search className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span>{isHe ? ruleText.he : ruleText.en}</span>
        </div>
        <p className="text-[11px] font-semibold text-slate-600">
          {isHe ? ruleText.detailHe : ruleText.detailEn}
        </p>
      </div>

      <span
        className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 self-start sm:self-center ${
          stockQualifies
            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
            : 'bg-white text-slate-500 border-slate-200'
        }`}
      >
        {stockQualifies ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isHe ? 'עומדת בתנאי — קנה להשלמה' : 'Qualifies — Buy to Complete'}</span>
          </>
        ) : (
          <>
            <XCircle className="w-3.5 h-3.5 text-slate-400" />
            <span>{isHe ? 'לא עומדת בתנאי שלב זה' : 'Does not match yet'}</span>
          </>
        )}
      </span>
    </div>
  );
};
