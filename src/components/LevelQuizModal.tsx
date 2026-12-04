import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { soundService } from '../services/soundService';
import { formatCurrency } from '../utils/formatters';
import { MilestoneLevelDefinition } from '../data/milestoneLevels';
import { LevelBadgeEmblem } from './LevelBadgeEmblem';
import { CheckCircle2, RotateCcw, X, XCircle } from 'lucide-react';

interface LevelQuizModalProps {
  levelDef: MilestoneLevelDefinition;
  rewardAmount: number;
  onPass: (level: number) => void;
  onClose: () => void;
}

export const LevelQuizModal: React.FC<LevelQuizModalProps> = ({
  levelDef,
  rewardAmount,
  onPass,
  onClose,
}) => {
  const { language } = useLanguage();
  const isHe = language === 'he';

  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [hasRecordedPass, setHasRecordedPass] = useState<boolean>(false);

  const questions = levelDef.quiz;
  const currentQ = questions[questionIdx];
  const passed = correctCount === questions.length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (isFinished && passed && !hasRecordedPass) {
      setHasRecordedPass(true);
      soundService.playTradeSuccess();
      soundService.triggerConfetti();
      onPass(levelDef.level);
    }
  }, [isFinished, passed, hasRecordedPass, levelDef.level, onPass]);

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return;
    soundService.playClick();
    setSelectedOption(idx);
    if (idx === currentQ.correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    soundService.playClick();
    if (questionIdx + 1 < questions.length) {
      setQuestionIdx((i) => i + 1);
      setSelectedOption(null);
    } else {
      setIsFinished(true);
    }
  };

  const handleRetry = () => {
    soundService.playClick();
    setQuestionIdx(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setIsFinished(false);
    setHasRecordedPass(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-150 text-slate-900"
      >
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onClose();
          }}
          aria-label={isHe ? 'סגור' : 'Close'}
          className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-5 pr-8 rtl:pr-0 rtl:pl-8">
          <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 block">
            {isHe
              ? `שלב ${levelDef.level} · ${levelDef.subject.he}`
              : `Level ${levelDef.level} · ${levelDef.subject.en}`}
          </span>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
            {isHe ? 'חידון השלמת שלב' : 'Level Completion Quiz'}
          </h3>
        </div>

        {!isFinished ? (
          <div className="space-y-4">
            {/* Progress indicator */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>
                {isHe
                  ? `שאלה ${questionIdx + 1} מתוך ${questions.length}`
                  : `Question ${questionIdx + 1} of ${questions.length}`}
              </span>
              <span dir="ltr">
                {correctCount} / {questions.length}
              </span>
            </div>

            <p className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
              {isHe ? currentQ.question.he : currentQ.question.en}
            </p>

            {/* Answer options */}
            <div className="space-y-2">
              {currentQ.options.map((opt, idx) => {
                const isAnswered = selectedOption !== null;
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correctIndex;

                let btnStyle =
                  'bg-slate-50 hover:bg-blue-50/60 border-slate-200 text-slate-800';
                if (isAnswered) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-50 border-rose-300 text-rose-900';
                  } else {
                    btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left rtl:text-right p-3.5 rounded-2xl border text-xs sm:text-sm font-bold transition-all flex items-start justify-between gap-3 ${btnStyle}`}
                  >
                    <span>{isHe ? opt.he : opt.en}</span>
                    {isAnswered && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Always show explanation after answering (right or wrong) */}
            {selectedOption !== null && (
              <div
                className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed space-y-1 animate-in fade-in duration-150 ${
                  selectedOption === currentQ.correctIndex
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50/80 border-amber-200 text-amber-950'
                }`}
              >
                <span className="font-extrabold block text-xs uppercase tracking-wider">
                  {selectedOption === currentQ.correctIndex
                    ? isHe
                      ? 'נכון! ההסבר:'
                      : 'Correct! Why this matters:'
                    : isHe
                      ? 'לא מדויק — הנה ההסבר:'
                      : 'Not quite — here is why:'}
                </span>
                <p className="font-medium">
                  {isHe ? currentQ.explanation.he : currentQ.explanation.en}
                </p>
              </div>
            )}

            {selectedOption !== null && (
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-sm transition-colors"
              >
                {questionIdx + 1 < questions.length
                  ? isHe
                    ? 'לשאלה הבאה'
                    : 'Next Question'
                  : isHe
                    ? 'סיום ובדיקת תוצאות'
                    : 'See Results'}
              </button>
            )}
          </div>
        ) : passed ? (
          <div className="space-y-4 text-center py-2">
            <div className="flex items-center justify-center mx-auto">
              <LevelBadgeEmblem icon={levelDef.badge.icon} size="lg" />
            </div>
            <div>
              <h4 className="text-lg font-black text-slate-900">
                {isHe
                  ? `כל הכבוד! השגת תג "${levelDef.badge.title.he}"`
                  : `Badge Unlocked: ${levelDef.badge.title.en}`}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                {isHe
                  ? `ענית נכון על כל ${questions.length} השאלות והשלמת את שלב ${levelDef.level}.`
                  : `You answered all ${questions.length} questions right and completed Level ${levelDef.level}.`}
              </p>
            </div>

            {rewardAmount > 0 && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-extrabold text-emerald-800">
                {isHe
                  ? `בונוס של ${formatCurrency(rewardAmount)} נוסף אוטומטית לקופת החיסכון שלך!`
                  : `${formatCurrency(rewardAmount)} allowance bonus was credited to your Piggy Bank!`}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-sm transition-colors"
            >
              {isHe ? 'המשך לתיק שלי' : 'Back to Dashboard'}
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-center py-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <RotateCcw className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-lg font-black text-slate-900">
                {isHe
                  ? `ענית נכון על ${correctCount} מתוך ${questions.length}`
                  : `You scored ${correctCount} out of ${questions.length}`}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                {isHe
                  ? 'כדי לעבור שלב ולקבל את התג יש לענות נכון על כל 3 השאלות. נסה שוב!'
                  : 'You need all 3 answers correct to unlock the badge and advance. Review what you learned and try again!'}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-sm transition-colors"
              >
                {isHe ? 'סגור' : 'Close'}
              </button>
              <button
                type="button"
                onClick={handleRetry}
                className="flex-1 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-sm transition-colors"
              >
                {isHe ? 'נסה שוב' : 'Try Again'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
