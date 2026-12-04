import React, { useState, useEffect } from 'react';
import { AccountStatus, AggregatedHolding, ChildProfile, TransactionRecord } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { soundService } from '../services/soundService';
import { computeLeveledMilestones } from '../services/portfolioInsights';
import { portfolioEngine } from '../services/portfolioEngine';
import { marketService } from '../services/marketService';
import { LEVEL_5_DEEP_GUIDES } from '../data/milestoneLevels';
import { LevelQuizModal } from './LevelQuizModal';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
} from 'lucide-react';

interface InvestorMilestonesCardProps {
  child: ChildProfile;
  holdings: AggregatedHolding[];
  transactions: TransactionRecord[];
  accountStatus: AccountStatus;
  levelRewardAmount: number;
  onCompleteMilestoneLevel: (level: number) => void;
}

export const InvestorMilestonesCard: React.FC<InvestorMilestonesCardProps> = ({
  child,
  holdings,
  transactions,
  accountStatus,
  levelRewardAmount,
  onCompleteMilestoneLevel,
}) => {
  const { language } = useLanguage();
  const isHe = language === 'he';
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [quizLevelNumber, setQuizLevelNumber] = useState<number | null>(null);
  const [openGuideId, setOpenGuideId] = useState<'compounding' | 'sp500'>('compounding');

  const summary = computeLeveledMilestones({
    holdings,
    transactions,
    accountStatus,
    child,
    levelStartTimes: portfolioEngine.getLevelStartTimes(child.id),
  });

  const activeLevelObj =
    summary.levels.find((l) => l.level === summary.currentLevelNumber) ?? summary.levels[0];

  useEffect(() => {
    if (activeLevelObj.level === 5) {
      void marketService.fetchStockDetails('SPY');
    }
  }, [activeLevelObj.level]);
  const quizLevelObj =
    quizLevelNumber !== null
      ? summary.levels.find((l) => l.level === quizLevelNumber) ?? null
      : null;

  const headerProgressPercent =
    activeLevelObj.milestones.length > 0
      ? Math.round((activeLevelObj.unlockedCount / activeLevelObj.milestones.length) * 100)
      : 0;

  return (
    <>
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200">
        {/* Collapsed / Header Row */}
        <div
          onClick={() => {
            soundService.playClick();
            setIsExpanded((prev) => !prev);
          }}
          className="flex items-center justify-between gap-4 cursor-pointer select-none"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                {isHe ? 'אבני דרך למשקיע' : 'Investor Milestones'}
              </h4>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {isHe
                  ? `שלב ${activeLevelObj.level} · ${activeLevelObj.subject.he}`
                  : `Level ${activeLevelObj.level} · ${activeLevelObj.subject.en}`}
              </span>
              <span
                dir="ltr"
                className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
              >
                {activeLevelObj.unlockedCount} / {activeLevelObj.milestones.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {activeLevelObj.canTakeQuiz
                ? isHe
                  ? 'השלמת את כל 6 אבני הדרך! פתח וענה על החידון כדי לקבל את התג.'
                  : 'All 6 milestones complete! Expand and pass the quiz to earn your badge.'
                : isHe
                  ? activeLevelObj.summary.he
                  : activeLevelObj.summary.en}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block w-24 md:w-32 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${headerProgressPercent}%` }}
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

        {/* Expanded Body: Only the 6 Milestones (+ Quiz CTA when 6/6 & Level 5 Deep Guides) */}
        {isExpanded && (
          <div className="mt-5 pt-5 border-t border-slate-100 space-y-4 animate-in fade-in duration-150">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeLevelObj.milestones.map((m) => (
                <div
                  key={m.id}
                  className={`p-4 rounded-2xl border transition-colors flex flex-col justify-between gap-2.5 ${
                    m.unlocked
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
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
                        {isHe ? m.whyItMatters.he : m.whyItMatters.en}
                      </p>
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

            {activeLevelObj.canTakeQuiz && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setQuizLevelNumber(activeLevelObj.level);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-sm transition-colors"
                >
                  {isHe
                    ? `התחל חידון שלב ${activeLevelObj.level} וקבל תג`
                    : `Take Level ${activeLevelObj.level} Quiz to Earn Badge`}
                </button>
              </div>
            )}

            {/* Level 5 Deep Guides: Compounding & S&P 500 */}
            {activeLevelObj.level === 5 && (
              <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {LEVEL_5_DEEP_GUIDES.map((guide) => {
                    const active = openGuideId === guide.id;
                    return (
                      <button
                        key={guide.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setOpenGuideId(guide.id);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors ${
                          active
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-blue-200 hover:bg-blue-50'
                        }`}
                      >
                        {isHe ? guide.title.he : guide.title.en}
                      </button>
                    );
                  })}
                </div>

                {LEVEL_5_DEEP_GUIDES.filter((g) => g.id === openGuideId).map((guide) => (
                  <div key={guide.id} className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                    <p className="font-bold text-slate-900">
                      {isHe ? guide.subtitle.he : guide.subtitle.en}
                    </p>
                    {guide.paragraphs.map((p, idx) => (
                      <p key={idx} className="leading-relaxed font-medium">
                        {isHe ? p.he : p.en}
                      </p>
                    ))}
                    <div className="p-3.5 rounded-xl bg-white border border-blue-200/80 space-y-1.5">
                      <span className="font-extrabold text-blue-900 text-xs block">
                        {isHe ? guide.examplesTitle.he : guide.examplesTitle.en}
                      </span>
                      {guide.examples.map((ex, idx) => (
                        <p key={idx} className="text-xs text-slate-600 leading-relaxed font-medium">
                          {isHe ? ex.he : ex.en}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {quizLevelObj && (
        <LevelQuizModal
          levelDef={quizLevelObj}
          rewardAmount={levelRewardAmount}
          onPass={(lvl) => onCompleteMilestoneLevel(lvl)}
          onClose={() => setQuizLevelNumber(null)}
        />
      )}
    </>
  );
};
