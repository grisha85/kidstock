import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { StockInfo } from '../types';
import { Info, X, Lightbulb } from 'lucide-react';
import { soundService } from '../services/soundService';

interface StockKidIndicatorsProps {
  stock: StockInfo;
}

type IndicatorType =
  | 'pe'
  | 'yearlyGrowth'
  | 'volatility'
  | 'growthPeriods'
  | 'dividend'
  | 'marketCap';

interface ExplainerDetail {
  title: { en: string; he: string };
  analogy: { en: string; he: string };
  whatItMeansForYou: { en: string; he: string };
}

const INDICATOR_EXPLAINERS: Record<IndicatorType, ExplainerDetail> = {
  pe: {
    title: {
      en: 'What is the Value Tag (P/E Ratio)?',
      he: 'מה זה תג מחיר ומכפיל רווח (P/E)?',
    },
    analogy: {
      en: "Imagine buying a lemonade stand from a friend. If the stand makes $10 in profit every summer and you buy it for $100, the P/E is 10 (it takes 10 years of earnings to pay for the purchase price).",
      he: "תחשוב שאתה קונה דוכן לימונדה מחבר. אם הדוכן מרוויח 10$ בכל קיץ ואתה קונה אותו ב-100$, מכפיל הרווח (P/E) הוא 10 (ייקח לרווחים 10 שנים להחזיר את המחיר).",
    },
    whatItMeansForYou: {
      en: 'If P/E is low (under 20), it is priced at a reasonable valuation. If P/E is high, investors expect the company to invent major new products and grow fast.',
      he: 'אם מכפיל הרווח נמוך (מתחת ל-20), המניה נסחרת במחיר סביר. אם הוא גבוה, משקיעים מאמינים שהחברה תמציא מוצרים חדשים ותצמח במהירות.',
    },
  },
  yearlyGrowth: {
    title: {
      en: 'What is 1-Year Growth?',
      he: 'מה זה צמיחה בשנה האחרונה?',
    },
    analogy: {
      en: 'Every day a stock price bounces up and down. Looking at 365 days shows the true trend: is the company growing over the whole year or cooling off?',
      he: 'בכל יום מחיר המניה זז למעלה ולמטה. מבט על 365 ימים מראה את המגמה האמיתית: האם החברה בצמיחה לאורך כל השנה או שהיא נחלשה?',
    },
    whatItMeansForYou: {
      en: 'If you invested $100 one year ago, this tells you how much bigger or smaller your investment would be today.',
      he: 'אם היית משקיע 100$ לפני שנה, האחוז הזה מראה בכמה ההשקעה שלך הייתה גדלה או קטנה עד היום.',
    },
  },
  volatility: {
    title: {
      en: 'What is Price Volatility?',
      he: 'מה זו תנודתיות במחיר?',
    },
    analogy: {
      en: 'Volatility measures how sharply a stock moves day to day—similar to cruising on a smooth highway versus riding a high-speed rollercoaster with steep climbs and drops.',
      he: 'תנודתיות מודדת עד כמה מחיר המניה זז בחדות מיום ליום—בדומה לנסיעה חלקה בכביש מהיר לעומת רכבת הרים מהירה עם עליות וירידות חדות.',
    },
    whatItMeansForYou: {
      en: 'Low volatility stocks (Apple, Coca-Cola) are very stable. High volatility stocks (Roblox, Tesla) can swing quickly. Holding a mix helps balance your portfolio.',
      he: 'מניות עם תנודתיות נמוכה (אפל, קוקה קולה) יציבות מאוד. מניות עם תנודתיות גבוהה (רובלוקס, טסלה) נעות מהר. שילוב של שתיהן מאזן את התיק.',
    },
  },
  growthPeriods: {
    title: {
      en: 'What are Week, Month, Year & 5Y Growth?',
      he: 'מה זה צמיחה לשבוע, חודש, שנה ו-5 שנים?',
    },
    analogy: {
      en: 'Zooming out from 1 week to 5 years is like comparing a single weather day to the full climate of a season or five years.',
      he: 'הסתכלות משבוע אחד ל-5 שנים דומה להשוואה בין יום מזג אוויר בודד לבין האקלים של עונה שלמה או חמש שנים.',
    },
    whatItMeansForYou: {
      en: 'Short timeframes (1W, 1M) show recent momentum, while 1Y and 5Y show whether the company is building lasting value over time.',
      he: 'טווחים קצרים (שבוע, חודש) מראים תנועה עדכנית, בעוד שנה ו-5 שנים מראות אם החברה יוצרת ערך אמיתי לאורך זמן.',
    },
  },
  dividend: {
    title: {
      en: 'What is Dividend Yield?',
      he: 'מה זו תשואת דיבידנד?',
    },
    analogy: {
      en: 'Imagine owning an apple tree. Even without selling the tree, it drops apples every year for you to keep. A dividend is cash a profitable company shares with owners each year.',
      he: 'דמיין שיש לך עץ תפוחים. גם בלי למכור את העץ, הוא נותן לך תפוחים בכל שנה. דיבידנד הוא מזומן שחברה רווחית מחלקת לבעלי המניות בכל שנה.',
    },
    whatItMeansForYou: {
      en: 'Mature companies (like Coca-Cola or Apple) often pay dividends. Younger fast-growing companies usually keep 0% dividend and reinvest every dollar into new products.',
      he: 'חברות ותיקות ויציבות (כמו קוקה קולה או אפל) נוטות לשלם דיבידנד. חברות צמיחה צעירות מעדיפות לרוב 0% דיבידנד ולהשקיע כל דולר בפיתוח מוצרים חדשים.',
    },
  },
  marketCap: {
    title: {
      en: 'What is Company Size (Market Cap)?',
      he: 'מהו גודל החברה (שווי שוק)?',
    },
    analogy: {
      en: 'Share price alone is like the price of one slice of pizza—it does not tell you how big the whole pizza is! Market Cap is the price of ALL shares added together.',
      he: 'מחיר מניה אחת הוא כמו מחיר של משולש פיצה בודד—הוא לא אומר כמה גדול כל המגש! שווי שוק (Market Cap) הוא השווי של כל המניות יחד.',
    },
    whatItMeansForYou: {
      en: 'Companies worth $100B+ or $1T+ are global giants with millions of customers, which usually makes them steadier than tiny startups.',
      he: 'חברות בשווי $100B+ או טריליון דולר הן ענקיות עולמיות עם מיליוני לקוחות, ולכן הן בדרך כלל יציבות יותר מסטארטאפים קטנים.',
    },
  },
};

export const StockKidIndicators: React.FC<StockKidIndicatorsProps> = ({ stock }) => {
  const { language } = useLanguage();
  const isHe = language === 'he';

  const [activeModal, setActiveModal] = useState<IndicatorType | null>(null);

  // 1. Calculate P/E Badge
  const pe = stock.peRatio;
  let peBadge = { text: isHe ? 'מציאה משתלמת' : 'Bargain Value', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
  if (pe <= 0) {
    peBadge = { text: isHe ? 'משקיעה בצמיחה' : 'Growth Company', color: 'bg-blue-50 text-blue-800 border-blue-200' };
  } else if (pe >= 20 && pe <= 35) {
    peBadge = { text: isHe ? 'מחיר הוגן ומאוזן' : 'Fair Balanced Price', color: 'bg-amber-50 text-amber-800 border-amber-200' };
  } else if (pe > 35) {
    peBadge = { text: isHe ? 'ציפיות צמיחה גבוהות' : 'High Growth Expectations', color: 'bg-purple-50 text-purple-800 border-purple-200' };
  }

  // 2. 1-Year Growth (strictly from Finnhub 52WeekPriceReturnDaily)
  const yearlyGrowth = stock.yearlyGrowthPercent;
  const isYearlyPositive = (yearlyGrowth ?? 0) >= 0;

  // 3. Volatility / Danger
  let volBadge = { text: isHe ? 'סיכון נמוך (יציב)' : 'Low Volatility (Stable)', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
  if (stock.volatility === 'dolphin') {
    volBadge = { text: isHe ? 'סיכון בינוני (מאוזן)' : 'Medium Volatility', color: 'bg-blue-50 text-blue-800 border-blue-200' };
  } else if (stock.volatility === 'cheetah') {
    volBadge = { text: isHe ? 'סיכון גבוה (תנודתי)' : 'High Volatility', color: 'bg-rose-50 text-rose-800 border-rose-200' };
  }

  // 4. Growth across real Finnhub return periods (1W, 1M, 3M, 1Y)
  const growthItems: Array<{ label: string; value?: number }> = [
    { label: isHe ? 'שבוע' : '1W', value: stock.weeklyGrowthPercent },
    { label: isHe ? 'חודש' : '1M', value: stock.monthlyGrowthPercent },
    { label: isHe ? '3 ח׳' : '3M', value: stock.threeMonthGrowthPercent },
    { label: isHe ? 'שנה' : '1Y', value: stock.yearlyGrowthPercent },
  ];

  const openInfo = (type: IndicatorType) => {
    soundService.playClick();
    setActiveModal(type);
  };

  return (
    <div className="space-y-2 mb-4">
      {/* Title */}
      <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
        <span>{isHe ? 'מדדים כלכליים' : 'Economic Indicators'}</span>
      </div>

      {/* 2x2 Grid of Kid Parameters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* Param 1: Price Tag (P/E) */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500">
              {isHe ? 'תג מחיר (P/E מכפיל)' : 'Price Tag (P/E Ratio)'}
            </span>
            <button
              type="button"
              onClick={() => openInfo('pe')}
              className="w-5 h-5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 flex items-center justify-center transition-transform hover:scale-110"
              title="Click for kid explanation"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-1 mt-1">
            <span className="text-sm font-black text-slate-900">
              {pe > 0 ? `${pe}x` : (isHe ? 'צמיחה' : 'Growth')}
            </span>
            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${peBadge.color}`}>
              {peBadge.text}
            </span>
          </div>
        </div>

        {/* Param 2: 1-Year Growth */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500">
              {isHe ? 'צמיחה בשנה האחרונה' : '1-Year Growth'}
            </span>
            <button
              type="button"
              onClick={() => openInfo('yearlyGrowth')}
              className="w-5 h-5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 flex items-center justify-center transition-transform hover:scale-110"
              title="Click for kid explanation"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-1 mt-1">
            {yearlyGrowth !== undefined ? (
              <>
                <span className={`text-sm font-black ${isYearlyPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isYearlyPositive ? '+' : ''}{yearlyGrowth}%
                </span>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                    isYearlyPositive
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  {isYearlyPositive
                    ? (isHe ? 'מגמת עלייה' : 'Climbing Up')
                    : (isHe ? 'בהנחה זמנית' : 'On Discount')}
                </span>
              </>
            ) : (
              <span className="text-sm font-black text-slate-400">—</span>
            )}
          </div>
        </div>

        {/* Param 3: Danger / Rollercoaster */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500">
              {isHe ? 'רמת תנודתיות (תנודות במחיר)' : 'Volatility Level'}
            </span>
            <button
              type="button"
              onClick={() => openInfo('volatility')}
              className="w-5 h-5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 flex items-center justify-center transition-transform hover:scale-110"
              title="Click for kid explanation"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-1">
            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border block text-center truncate ${volBadge.color}`}>
              {volBadge.text}
            </span>
          </div>
        </div>

        {/* Param 4: Week / Month / Year / 5Y Growth */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-slate-500">
              {isHe ? 'צמיחה לפי תקופה (%)' : 'Growth Performance (%)'}
            </span>
            <button
              type="button"
              onClick={() => openInfo('growthPeriods')}
              className="w-5 h-5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 flex items-center justify-center transition-transform hover:scale-110"
              title="Click for kid explanation"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5" dir="ltr">
            {growthItems.map((item) => {
              if (item.value === undefined) {
                return (
                  <div
                    key={item.label}
                    className="rounded-xl px-1.5 py-1 text-center border bg-slate-100 border-slate-200 text-slate-400"
                  >
                    <span className="block text-[9px] font-bold text-slate-500 uppercase">
                      {item.label}
                    </span>
                    <span className="block text-[11px] font-black">—</span>
                  </div>
                );
              }
              const pos = item.value >= 0;
              return (
                <div
                  key={item.label}
                  className={`rounded-xl px-1.5 py-1 text-center border ${
                    pos
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50/80 border-rose-200 text-rose-800'
                  }`}
                >
                  <span className="block text-[9px] font-bold text-slate-500 uppercase">
                    {item.label}
                  </span>
                  <span className="block text-[11px] font-black">
                    {pos ? '+' : ''}{item.value}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Param 5: Dividend Yield */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500">
              {isHe ? 'תשואת דיבידנד (חלוקת רווחים)' : 'Dividend Yield'}
            </span>
            <button
              type="button"
              onClick={() => openInfo('dividend')}
              className="w-5 h-5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 flex items-center justify-center transition-transform hover:scale-110"
              title="Click for kid explanation"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-1 mt-1">
            <span className="text-sm font-black text-slate-900" dir="ltr">
              {stock.dividendYield > 0 ? `${stock.dividendYield.toFixed(2)}%` : '0%'}
            </span>
            <span
              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                stock.dividendYield >= 1
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : stock.dividendYield > 0
                    ? 'bg-blue-50 text-blue-800 border-blue-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {stock.dividendYield > 0
                ? isHe
                  ? 'מחלקת מזומן'
                  : 'Pays Cash'
                : isHe
                  ? 'משקיעה בצמיחה'
                  : 'Reinvests Profits'}
            </span>
          </div>
        </div>

        {/* Param 6: Market Cap (Company Size) */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500">
              {isHe ? 'גודל החברה (שווי שוק)' : 'Company Size (Market Cap)'}
            </span>
            <button
              type="button"
              onClick={() => openInfo('marketCap')}
              className="w-5 h-5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 flex items-center justify-center transition-transform hover:scale-110"
              title="Click for kid explanation"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-1 mt-1">
            <span className="text-sm font-black text-slate-900" dir="ltr">
              {stock.marketCap > 0
                ? stock.marketCap >= 1000
                  ? `$${(stock.marketCap / 1000).toFixed(2)}T`
                  : `$${stock.marketCap.toFixed(0)}B`
                : '—'}
            </span>
            <span
              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                stock.marketCap >= 1000
                  ? 'bg-purple-50 text-purple-800 border-purple-200'
                  : stock.marketCap >= 100
                    ? 'bg-blue-50 text-blue-800 border-blue-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {stock.marketCap >= 1000
                ? isHe
                  ? 'טיטאן עולמי'
                  : 'Mega Titan'
                : stock.marketCap >= 100
                  ? isHe
                    ? 'חברת ענק'
                    : 'Large Giant'
                  : isHe
                    ? 'חברה בינונית'
                    : 'Growing Co.'}
            </span>
          </div>
        </div>
      </div>

      {/* Explainer Modal (When kid clicks "ℹ️") */}
      {activeModal && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setActiveModal(null);
          }}
          className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-slate-200 text-left rtl:text-right relative animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                </div>
                <h4 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                  {isHe
                    ? INDICATOR_EXPLAINERS[activeModal].title.he
                    : INDICATOR_EXPLAINERS[activeModal].title.en}
                </h4>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Analogy Box */}
            <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-blue-950 font-medium leading-relaxed mb-3">
              {isHe
                ? INDICATOR_EXPLAINERS[activeModal].analogy.he
                : INDICATOR_EXPLAINERS[activeModal].analogy.en}
            </div>

            {/* What it means */}
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 font-bold leading-relaxed mb-4">
              {isHe
                ? INDICATOR_EXPLAINERS[activeModal].whatItMeansForYou.he
                : INDICATOR_EXPLAINERS[activeModal].whatItMeansForYou.en}
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-colors"
            >
              {isHe ? 'הבנתי, תודה!' : 'Got it!'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
