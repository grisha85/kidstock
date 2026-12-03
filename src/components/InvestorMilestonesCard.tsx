import React, { useState } from 'react';
import { AccountStatus, AggregatedHolding, TransactionRecord } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { soundService } from '../services/soundService';
import { computeInvestorMilestones } from '../services/portfolioInsights';
import { CheckCircle2, ChevronDown, ChevronUp, Circle } from 'lucide-react';

interface InvestorMilestonesCardProps {
  holdings: AggregatedHolding[];
  transactions: TransactionRecord[];
  accountStatus: AccountStatus;
}

export const InvestorMilestonesCard: React.FC<InvestorMilestonesCardProps> = ({
  holdings,
  transactions,
  accountStatus,
}) => {
  const { language } = useLanguage();
  const isHe = language === 'he';
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const milestones = computeInvestorMilestones({
    holdings,
    transactions,
    accountStatus,
  });

  const unlockedCount = milestones.filter((m) => m.unlocked).length;
  const progressPercent =
    milestones.length > 0 ? Math.round((unlockedCount / milestones.length) * 100) : 0;

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200">
      <div
        onClick={() => {
          soundService.playClick();
          setIsExpanded((prev) => !prev);
        }}
        className="flex items-center justify-between gap-4 cursor-pointer select-none"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h4 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
              {isHe ? 'אבני דרך למשקיע' : 'Investor Milestones'}
            </h4>
            <span
              dir="ltr"
              className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
            >
              {unlockedCount} / {milestones.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {isHe
              ? 'הרגלי השקעה חכמים שנפתחים אוטומטית מהתיק שלך'
              : 'Good investing habits unlocked from your real portfolio'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block w-24 md:w-32 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <button
            type="button"
            aria-label={isExpanded ? 'Collapse milestones' : 'Expand milestones'}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-in fade-in duration-150">
          {milestones.map((m) => (
            <div
              key={m.id}
              className={`p-4 rounded-2xl border transition-colors flex flex-col justify-between gap-2.5 ${
                m.unlocked
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  {m.unlocked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h5 className="text-sm font-extrabold text-slate-900 leading-tight">
                      {isHe ? m.title.he : m.title.en}
                    </h5>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed mt-1">
                      {isHe ? m.description.he : m.description.en}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                {m.unlocked ? (
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {isHe ? 'הושלם' : 'Unlocked'}
                  </span>
                ) : (
                  m.progressText && (
                    <span
                      dir="ltr"
                      className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-slate-500 border border-slate-200"
                    >
                      {isHe ? m.progressText.he : m.progressText.en}
                    </span>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
