import React, { useState, useMemo } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { StockInfo } from '../types';
import { Calendar } from 'lucide-react';
import { formatGainLoss, formatCurrency } from '../utils/formatters';

interface StockMonthChartProps {
  stock: StockInfo;
}

interface ChartPoint {
  index: number;
  dateLabel: string;
  price: number;
}

export const StockMonthChart: React.FC<StockMonthChartProps> = ({ stock }) => {
  const { language } = useLanguage();
  const isHe = language === 'he';

  // Prefer real 1M daily closing history; fall back to Finnhub return milestones
  const points: ChartPoint[] = useMemo(() => {
    if (stock.currentPrice <= 0) return [];

    if (stock.history1M && stock.history1M.length >= 2) {
      return stock.history1M.map((pt, idx) => ({
        index: idx,
        dateLabel: idx === stock.history1M!.length - 1 ? (isHe ? 'היום' : 'Today') : pt.d,
        price: idx === stock.history1M!.length - 1 ? stock.currentPrice : pt.p,
      }));
    }

    const rawPoints: Array<{ label: string; price: number }> = [];
    const fromReturn = (pct?: number): number | null => {
      if (pct === undefined || 1 + pct / 100 <= 0) return null;
      return Number((stock.currentPrice / (1 + pct / 100)).toFixed(2));
    };

    const p1Y = fromReturn(stock.yearlyGrowthPercent);
    if (p1Y !== null) rawPoints.push({ label: isHe ? 'לפני שנה' : '1Y Ago', price: p1Y });

    const p6M = fromReturn(stock.sixMonthGrowthPercent);
    if (p6M !== null) rawPoints.push({ label: isHe ? 'לפני 6 ח׳' : '6M Ago', price: p6M });

    const p3M = fromReturn(stock.threeMonthGrowthPercent);
    if (p3M !== null) rawPoints.push({ label: isHe ? 'לפני 3 ח׳' : '3M Ago', price: p3M });

    const p1M = fromReturn(stock.monthlyGrowthPercent);
    if (p1M !== null) rawPoints.push({ label: isHe ? 'תחילת חודש' : '1M / MTD', price: p1M });

    const p1W = fromReturn(stock.weeklyGrowthPercent);
    if (p1W !== null) rawPoints.push({ label: isHe ? 'לפני שבוע' : '5D Ago', price: p1W });

    if (stock.previousClose > 0) {
      rawPoints.push({ label: isHe ? 'סגירה קודמת' : 'Prev Close', price: stock.previousClose });
    }
    rawPoints.push({ label: isHe ? 'היום' : 'Today', price: stock.currentPrice });

    return rawPoints.map((pt, idx) => ({
      index: idx,
      dateLabel: pt.label,
      price: pt.price,
    }));
  }, [
    stock.currentPrice,
    stock.previousClose,
    stock.history1M,
    stock.weeklyGrowthPercent,
    stock.monthlyGrowthPercent,
    stock.threeMonthGrowthPercent,
    stock.sixMonthGrowthPercent,
    stock.yearlyGrowthPercent,
    isHe,
  ]);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const resolvedIdx = hoveredIdx !== null && points[hoveredIdx] ? hoveredIdx : points.length - 1;
  const activePoint = points[resolvedIdx];

  if (points.length < 2) {
    return (
      <div className="bg-slate-50/70 rounded-2xl border border-slate-200/80 p-4 text-center text-xs text-slate-500">
        {isHe ? 'טוען נתוני שוק חיים מ-Finnhub...' : 'Loading live Finnhub market data...'}
      </div>
    );
  }

  const firstPrice = points[0].price;
  const isOverallPositive = stock.currentPrice >= firstPrice;
  const hasPrevDay = resolvedIdx > 0;
  const prevDayPrice = hasPrevDay ? points[resolvedIdx - 1].price : activePoint.price;
  const activeDiff = activePoint.price - prevDayPrice;
  const activeDiffPct = prevDayPrice > 0 ? (activeDiff / prevDayPrice) * 100 : 0;
  const activeFmt = formatGainLoss(activeDiff, activeDiffPct);

  const svgW = 640;
  const svgH = 140;
  const padX = 24;
  const padY = 18;

  const prices = points.map((p) => p.price);
  const minPrice = Math.min(...prices) * 0.995;
  const maxPrice = Math.max(...prices) * 1.005;
  const priceRange = maxPrice - minPrice || 1;

  const getX = (idx: number) =>
    padX + (idx / Math.max(1, points.length - 1)) * (svgW - padX * 2);
  const getY = (price: number) =>
    svgH - padY - ((price - minPrice) / priceRange) * (svgH - padY * 2);

  const linePoints = points.map((p) => `${getX(p.index)},${getY(p.price)}`).join(' ');
  const areaPoints = `${padX},${svgH - padY} ${linePoints} ${svgW - padX},${svgH - padY}`;
  const lineColor = isOverallPositive ? '#10B981' : '#F43F5E';

  return (
    <div className="bg-slate-50/70 rounded-2xl border border-slate-200/80 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
          <Calendar className="w-4 h-4 text-blue-500" />
          <span>
            {stock.history1M && stock.history1M.length >= 2
              ? (isHe ? 'ביצועי חודש אחרון (1M):' : 'Last Month Performance (1M):')
              : (isHe ? 'ביצועי מניה (נתוני Finnhub):' : 'Finnhub Price & Return History:')}
          </span>
        </div>

        <div className="text-xs font-bold bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs flex items-center gap-2">
          <span className="text-slate-400">{activePoint.dateLabel}:</span>
          <span className="font-black text-slate-900">{formatCurrency(activePoint.price)}</span>
          {hasPrevDay && (
            <span dir="ltr" className={`font-bold ${activeFmt.textClasses}`}>
              {activeFmt.combined}
            </span>
          )}
        </div>
      </div>

      <div className="relative" dir="ltr">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto overflow-visible select-none touch-none"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="stockChartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.25" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          <polygon points={areaPoints} fill="url(#stockChartGrad)" />
          <polyline
            fill="none"
            stroke={lineColor}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={linePoints}
          />

          {points.map((p) => {
            const cx = getX(p.index);
            const cy = getY(p.price);
            const isActive = resolvedIdx === p.index;
            return (
              <g key={p.index}>
                {isActive && (
                  <line
                    x1={cx}
                    y1={padY}
                    x2={cx}
                    y2={svgH - padY}
                    stroke="#94A3B8"
                    strokeWidth="1"
                    strokeDasharray="3,3"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 5 : 3.2}
                  fill={isActive ? '#FFFFFF' : lineColor}
                  stroke={lineColor}
                  strokeWidth={isActive ? 2.5 : 1.5}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={18}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(p.index)}
                  onTouchStart={() => setHoveredIdx(p.index)}
                />
              </g>
            );
          })}
        </svg>

        <div className="flex justify-between text-[10px] font-bold text-slate-400 px-1 mt-1">
          <span>{points[0].dateLabel}</span>
          {points.length > 2 && <span>{points[Math.floor(points.length / 2)].dateLabel}</span>}
          <span className="text-blue-600">{points[points.length - 1].dateLabel}</span>
        </div>
      </div>
    </div>
  );
};
