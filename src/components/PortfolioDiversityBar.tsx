import React from 'react';
import { AggregatedHolding } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { computePortfolioDiversity, DiversityLevel } from '../services/portfolioInsights';
import { ExplainerTooltip } from './ExplainerTooltip';

interface PortfolioDiversityBarProps {
  holdings: AggregatedHolding[];
}

const BADGE_STYLES: Record<Exclude<DiversityLevel, 'empty'>, string> = {
  balanced: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  growing: 'bg-blue-100 text-blue-800 border-blue-200',
  concentrated: 'bg-amber-100 text-amber-800 border-amber-200',
};

export const PortfolioDiversityBar: React.FC<PortfolioDiversityBarProps> = ({ holdings }) => {
  const { language } = useLanguage();
  const isHe = language === 'he';
  const summary = computePortfolioDiversity(holdings);

  if (summary.level === 'empty') {
    return null;
  }

  return (
    <div className="mb-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
            {isHe ? 'פיזור התיק' : 'Portfolio Mix'}
          </span>
          <ExplainerTooltip topic="portfolioMix" />
        </div>
        <span
          className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
            BADGE_STYLES[summary.level]
          }`}
        >
          {isHe ? summary.statusLabel.he : summary.statusLabel.en}
        </span>
      </div>

      {/* Segmented horizontal allocation bar */}
      <div
        className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-slate-200/70"
        role="img"
        aria-label={isHe ? 'גרף פיזור תיק המניות' : 'Portfolio category breakdown'}
      >
        {summary.segments.map((seg) => {
          const labelText = isHe ? seg.label.he : seg.label.en;
          return (
            <div
              key={seg.category}
              style={{ width: `${seg.percent}%` }}
              title={`${labelText}: ${seg.percent}%`}
              className={`h-full transition-all duration-300 ${seg.barColorClass}`}
            />
          );
        })}
      </div>

      {/* Wrapped legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
        {summary.segments.map((seg) => (
          <div key={seg.category} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${seg.dotColorClass}`} />
            <span className="font-semibold text-slate-600">
              {isHe ? seg.label.he : seg.label.en}
            </span>
            <span dir="ltr" className="font-extrabold text-slate-800">
              {seg.percent}%
            </span>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-600 font-medium leading-relaxed">
        {isHe ? summary.tip.he : summary.tip.en}
      </p>
    </div>
  );
};
