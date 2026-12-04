import { LocalizedText } from '../types';

export type BadgeIconKey = 'compass' | 'pie' | 'clock' | 'bar' | 'award';

export interface LevelBadgeDefinition {
  level: number;
  id: string;
  icon: BadgeIconKey;
  title: LocalizedText;
  colorClasses: string;
}

export interface MilestoneDefinition {
  id: string;
  title: LocalizedText;
  whyItMatters: LocalizedText;
}

export interface MilestoneQuizQuestion {
  id: string;
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface MilestoneLevelDefinition {
  level: number;
  subject: LocalizedText;
  summary: LocalizedText;
  badge: LevelBadgeDefinition;
  milestones: MilestoneDefinition[];
  quiz: MilestoneQuizQuestion[];
}

export interface Level5DeepGuide {
  id: 'compounding' | 'sp500';
  title: LocalizedText;
  subtitle: LocalizedText;
  paragraphs: LocalizedText[];
  examplesTitle: LocalizedText;
  examples: LocalizedText[];
}

export const MILESTONE_LEVELS: MilestoneLevelDefinition[] = [
  {
    level: 1,
    subject: { en: 'First Steps', he: 'צעדים ראשונים' },
    summary: {
      en: 'Learn what owning shares means and build your first investing habits.',
      he: 'למד מה המשמעות של בעלות על מניות ובנה את הרגלי ההשקעה הראשונים שלך.',
    },
    badge: {
      level: 1,
      id: 'badge_level_1',
      icon: 'compass',
      title: { en: 'Market Starter', he: 'צעד ראשון בשוק' },
      colorClasses: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    milestones: [
      {
        id: 'first_share',
        title: { en: 'First Share', he: 'מניה ראשונה' },
        whyItMatters: {
          en: 'Buying your first share turns you from just a customer into a real co-owner of a business. Even a small fractional share lets you learn with real skin in the game.',
          he: 'קניית המניה הראשונה הופכת אותך מצרכן רגיל לשותף אמיתי בחברה. אפילו חלק קטן ממניה מאפשר לך ללמוד תוך כדי התנסות אמיתית.',
        },
      },
      {
        id: 'cash_reserve',
        title: { en: 'Cash Reserve', he: 'כרית מזומן' },
        whyItMatters: {
          en: 'Keeping at least $10 (or 10% of your balance) in Piggy Bank cash gives you flexibility. When a great stock goes on sale, you have cash ready without being forced to sell.',
          he: 'שמירה על לפחות $10 (או 10% מהשווי) כמזומן בקופה נותנת לך גמישות. כשמניה טובה יורדת במחיר, יש לך מזומן פנוי בלי להיאלץ למכור מניות אחרות.',
        },
      },
      {
        id: 'two_companies',
        title: { en: 'Two Companies', he: 'שתי חברות' },
        whyItMatters: {
          en: 'Owning at least two different companies means your entire savings do not depend on one business having a good week. It is your first step toward spreading out risk.',
          he: 'החזקה של שתי חברות שונות לפחות מונעת מצב שכל הכסף שלך תלוי בהצלחה של חברה אחת. זהו הצעד הראשון בפיזור סיכונים.',
        },
      },
      {
        id: 'two_sectors',
        title: { en: 'Two Sectors', he: 'שני תחומים' },
        whyItMatters: {
          en: 'Different industries move in different cycles—when video games slow down, food or tech might stay strong. Mixing sectors smooths out the bumps in your portfolio.',
          he: 'תעשיות שונות מגיבות אחרת לתקופות שונות—כשעולם הגיימינג נרגע, חברות מזון או טכנולוגיה עשויות להמשיך לצמוח. שילוב תחומים מרכך תנודות.',
        },
      },
      {
        id: 'invested_25',
        title: { en: 'Invest $25+ in Stocks', he: 'השקע לפחות $25 במניות' },
        whyItMatters: {
          en: 'Buy at least $25 worth of stocks in total (you can split it across multiple purchases). Money invested in real businesses can grow over time instead of sitting idle.',
          he: 'קנה מניות בסכום כולל של לפחות $25 (אפשר לפצל לכמה רכישות). כסף שמושקע בעסקים אמיתיים יכול לצמוח לאורך זמן במקום לשבת בצד.',
        },
      },
      {
        id: 'research_l1_steady',
        title: { en: 'Research & Buy: Low Volatility', he: 'מחקר וקנייה: תנודתיות נמוכה' },
        whyItMatters: {
          en: 'Check stocks’ Volatility indicator and buy a Low Volatility (Stable) stock or ETF. Checking risk before buying helps you avoid surprises.',
          he: 'בדוק את מדד התנודתיות של מניות וקנה מניה או תעודת סל עם תנודתיות נמוכה (יציבה). בדיקת סיכון לפני קנייה מונעת הפתעות.',
        },
      },
    ],
    quiz: [
      {
        id: 'l1_q1',
        question: {
          en: 'When you buy a share (or fractional share) of a company, what happens?',
          he: 'כשאתה קונה מניה (או חלק ממניה) של חברה, מה בעצם קורה?',
        },
        options: [
          {
            en: 'You become a legal co-owner of a tiny slice of that company',
            he: 'אתה הופך לשותף רשמי בחלק קטן מהחברה',
          },
          {
            en: 'You are loaning money to the store for 24 hours',
            he: 'אתה מלווה כסף לחנות ל-24 שעות בלבד',
          },
          {
            en: 'You get free products from the company every month',
            he: 'אתה מקבל מוצרים בחינם מהחברה בכל חודש',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'A share represents real ownership in a company. As the company grows its profits and value over time, your slice becomes more valuable too.',
          he: 'מניה מייצגת בעלות אמיתית בחברה. ככל שהחברה מרוויחה וצומחת לאורך זמן, גם החלק שלך שווה יותר.',
        },
      },
      {
        id: 'l1_q2',
        question: {
          en: 'Why is it smart to keep some Piggy Bank cash available?',
          he: 'למה חכם לשמור חלק מהכסף כמזומן פנוי בקופה?',
        },
        options: [
          {
            en: 'Because stocks expire if you do not keep cash next to them',
            he: 'כי מניות פגות תוקף אם אין לידן מזומן',
          },
          {
            en: 'So you are ready to buy opportunities without being forced to sell stocks',
            he: 'כדי שתוכל לנצל הזדמנויות קנייה בלי להיאלץ למכור מניות קיימות',
          },
          {
            en: 'Because cash always grows faster than companies',
            he: 'כי מזומן תמיד צומח מהר יותר מחברות',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Having a cash cushion gives you choices—you can buy a great company on a dip without selling your other investments at a bad time.',
          he: 'כרית מזומן נותנת לך חופש בחירה—אפשר לקנות חברה טובה בירידה בלי למכור השקעות אחרות בזמן לא מתאים.',
        },
      },
      {
        id: 'l1_q3',
        question: {
          en: 'Why did Level 1 ask you to research Volatility and pick a Low-Volatility (Stable) stock?',
          he: 'למה שלב 1 ביקש ממך לבדוק תנודתיות ולקנות מניה עם תנודתיות נמוכה (יציבה)?',
        },
        options: [
          {
            en: 'Because Low-Volatility stocks never change price',
            he: 'כי מניות יציבות לעולם אינן משנות מחיר',
          },
          {
            en: 'Because starting with steadier companies protects you from sharp rollercoaster swings while you learn',
            he: 'כי התחלה עם חברות יציבות מגנה עליך מתנודות חדות כמו רכבת הרים בזמן שאתה לומד',
          },
          {
            en: 'Because High-Volatility stocks cannot be bought with $25',
            he: 'כי אי אפשר לקנות מניות תנודתיות ב-$25',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Low-volatility stocks move more smoothly day to day, making them a calmer foundation when you invest your first $25+ across 2 companies.',
          he: 'מניות עם תנודתיות נמוכה זזות בצורה רגועה יותר מיום ליום, ולכן הן בסיס בטוח יותר כשמשקיעים את ה-$25+ הראשונים ב-2 חברות.',
        },
      },
    ],
  },
  {
    level: 2,
    subject: { en: 'Risk & Diversification', he: 'סיכון ופיזור השקעות' },
    summary: {
      en: 'Spread your investments across sectors and companies so one bad week cannot sink you.',
      he: 'פזר את ההשקעות בין תחומים וחברות כדי ששבוע חלש של חברה אחת לא יפיל את התיק.',
    },
    badge: {
      level: 2,
      id: 'badge_level_2',
      icon: 'pie',
      title: { en: 'Balance Builder', he: 'בונה האיזון' },
      colorClasses: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    milestones: [
      {
        id: 'index_investor',
        title: { en: 'Index Investor', he: 'משקיע בתעודת סל' },
        whyItMatters: {
          en: 'An Index Fund (ETF) bundles dozens or hundreds of companies into one share. Buying an ETF gives you instant diversification in a single click.',
          he: 'תעודת סל (ETF) מאגדת עשרות או מאות חברות במניה אחת. קנייה אחת נותנת לך פיזור מיידי בכל השוק.',
        },
      },
      {
        id: 'three_sectors',
        title: { en: 'Three Sectors', he: 'שלושה תחומים' },
        whyItMatters: {
          en: 'Spreading across 3+ sectors protects your portfolio if one entire industry hits a slump. You stop relying on just one trend.',
          he: 'פיזור ל-3 תחומים או יותר מגן על התיק אם תעשייה שלמה נחלשת זמנית. כך אינך תלוי בטרנד אחד בלבד.',
        },
      },
      {
        id: 'balanced_mix',
        title: { en: 'Balanced Mix (3+ Sectors)', he: 'פיזור מאוזן (3+ תחומים)' },
        whyItMatters: {
          en: 'Spread your invested money across at least 3 sectors with no single sector above 55%. Many colors spread equally keep any single industry from dominating your risk.',
          he: 'פזר את הכסף המושקע על פני לפחות 3 תחומים כך שאף תחום אחד לא יעבור 55%. הרבה צבעים מחולקים שווה מונעים מתעשייה אחת לשלוט בסיכון.',
        },
      },
      {
        id: 'no_single_giant',
        title: { en: 'No Single Giant', he: 'בלי תלות בחברה אחת' },
        whyItMatters: {
          en: 'Holding at least 4 stocks with no single company over 40% of your invested money prevents one surprise headline from wiping out most of your gains.',
          he: 'החזקה של 4 חברות לפחות בלי שאחת מהן תופסת מעל 40% מהתיק מונעת מחדשה מפתיעה אחת לפגוע ברוב הרווחים שלך.',
        },
      },
      {
        id: 'steady_anchor',
        title: { en: 'Two Steady Anchors', he: 'שני עוגנים יציבים' },
        whyItMatters: {
          en: 'Owning at least 2 Low-Volatility ("turtle") stocks or broad ETFs makes your portfolio much calmer when fast-moving stocks swing.',
          he: 'החזקה של לפחות 2 מניות יציבות (תנודתיות נמוכה) או תעודות סל הופכת את התיק לרגוע יותר כשמניות תנודתיות קופצות.',
        },
      },
      {
        id: 'research_l2_growth',
        title: { en: 'Research & Buy: +6% 1Y Growth', he: 'מחקר וקנייה: צמיחה שנתית מעל 6%' },
        whyItMatters: {
          en: 'Research stocks’ 1-Year Growth indicator and buy one growing faster than +6% over the past year. Real business growth beats guessing.',
          he: 'חקור את מדד הצמיחה השנתית של מניות וקנה מניה שצמחה ביותר מ-6% בשנה האחרונה. צמיחה עסקית אמיתית מנצחת ניחושים.',
        },
      },
    ],
    quiz: [
      {
        id: 'l2_q1',
        question: {
          en: 'On the Portfolio Mix bar, what pattern gives you the best protection?',
          he: 'בסרגל פיזור התיק (Portfolio Mix), איזה מצב נותן את ההגנה הטובה ביותר?',
        },
        options: [
          {
            en: 'One solid color at 100% so it is easy to remember',
            he: 'צבע אחד של 100% כדי שיהיה קל לזכור',
          },
          {
            en: 'Many different colors spread as equally as possible',
            he: 'הרבה צבעים שונים בחלוקה כמה שיותר שווה',
          },
          {
            en: 'Two colors where one is 95% and the other is 5%',
            he: 'שני צבעים כשאחד הוא 95% והשני 5%',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'We want many colors spread as equally as possible! That way, if one sector has a bad month, the other equal slices keep your portfolio steady.',
          he: 'אנחנו רוצים הרבה צבעים בחלוקה כמה שיותר שווה! כך, אם תחום אחד יורד החודש, שאר החלקים שומרים על יציבות התיק.',
        },
      },
      {
        id: 'l2_q2',
        question: {
          en: 'How is an Index Fund (ETF) different from buying a single company stock?',
          he: 'במה תעודת סל (ETF) שונה מקנייה של מניה של חברה אחת?',
        },
        options: [
          {
            en: 'An ETF bundles hundreds of companies together in one share',
            he: 'תעודת סל מאגדת מאות חברות שונות ביחידה אחת',
          },
          {
            en: 'An ETF can never change price from day to day',
            he: 'המחיר של תעודת סל לעולם אינו משתנה',
          },
          {
            en: 'An ETF only includes toy companies',
            he: 'תעודת סל כוללת רק חברות צעצועים',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'An ETF lets you own a tiny slice of hundreds of top companies at once—if one company struggles, the others help balance it out.',
          he: 'תעודת סל מאפשרת לך להחזיק חלק קטן ממאות חברות מובילות בבת אחת—אם חברה אחת מתקשה, האחרות מאזנות אותה.',
        },
      },
      {
        id: 'l2_q3',
        question: {
          en: 'Suppose 90% of your money is in Gaming and 10% in ETFs. Gaming drops 20%. What happens?',
          he: 'נניח ש-90% מהתיק שלך בגיימינג ו-10% בתעודת סל, ותחום הגיימינג יורד ב-20%. מה יקרה?',
        },
        options: [
          {
            en: 'Almost your whole portfolio drops sharply because one sector dominated',
            he: 'כמעט כל התיק יורד בחדות כי תחום אחד שלט בתיק',
          },
          {
            en: 'Nothing happens because you own two categories',
            he: 'שום דבר לא קורה כי יש לך שתי קטגוריות',
          },
          {
            en: 'The 10% ETF automatically doubles to erase the loss',
            he: 'ה-10% בתעודת הסל מוכפל אוטומטית כדי למחוק את ההפסד',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Having 2 categories is not enough if one slice is 90%! Keeping slices more balanced prevents one sector drop from hurting your whole portfolio.',
          he: 'לא מספיק שיש 2 תחומים אם תחום אחד הוא 90%! חלוקה מאוזנת יותר מונעת מירידה בתחום אחד לפגוע בכל התיק.',
        },
      },
    ],
  },
  {
    level: 3,
    subject: { en: 'Patience & Discipline', he: 'סבלנות ומשמעת' },
    summary: {
      en: 'Avoid panic selling and let time and steady buying habits work in your favor.',
      he: 'הימנע ממכירות בהלה ותן לזמן ולקניות מדורגות לעבוד לטובתך.',
    },
    badge: {
      level: 3,
      id: 'badge_level_3',
      icon: 'clock',
      title: { en: 'Time Master', he: 'אלוף הסבלנות' },
      colorClasses: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    milestones: [
      {
        id: 'seven_day_holder',
        title: { en: '7-Day Holder', he: 'החזקה של 7 ימים' },
        whyItMatters: {
          en: 'Day-to-day stock moves are mostly short-term noise. Holding past your first week proves you do not jump in and out on daily mood swings.',
          he: 'תנודות יומיות הן ברובן רעש קצר טווח. החזקה מעבר לשבוע הראשון מראה שאינך קופץ פנימה והחוצה לפי מצבי רוח יומיים.',
        },
      },
      {
        id: 'thirty_day_holder',
        title: { en: '30-Day Patient Investor', he: 'משקיע סבלני (30 יום)' },
        whyItMatters: {
          en: 'Real companies build new products and earn profits over months and years, not hours. Holding 30+ days builds the patience of a real long-term investor.',
          he: 'חברות אמיתיות מפתחות מוצרים ומגדילות רווחים לאורך חודשים ושנים, לא שעות. החזקה של 30+ ימים בונה סבלנות של משקיע אמיתי.',
        },
      },
      {
        id: 'batch_buyer',
        title: { en: 'Batch Buyer (DCA)', he: 'קנייה במנות (DCA)' },
        whyItMatters: {
          en: 'Buying the same stock in 2+ separate batches over time is called Dollar-Cost Averaging. It prevents you from accidentally investing everything on a single peak day.',
          he: 'קניית אותה מניה ב-2 מנות או יותר לאורך זמן נקראת מיצוע עלויות (DCA). זה מונע ממך להשקיע את כל הכסף ביום שיא אחד.',
        },
      },
      {
        id: 'research_l3_pe_growth',
        title: { en: 'Research & Buy: Fair P/E + Growth', he: 'מחקר וקנייה: P/E סביר + צמיחה' },
        whyItMatters: {
          en: 'Screen two parameters together: buy a stock with a P/E Ratio between 1 and 30 AND positive 1-Year Growth (> 0%). You want growth without overpaying.',
          he: 'בדוק שני מדדים יחד: קנה מניה עם מכפיל רווח (P/E) בין 1 ל-30 וגם צמיחה שנתית חיובית (> 0%). כך מוצאים צמיחה במחיר הוגן.',
        },
      },
      {
        id: 'ten_percent_gain',
        title: { en: '+10% Holding', he: 'רווח של 10%+' },
        whyItMatters: {
          en: 'Seeing one of your holdings grow by 10% or more shows how patience lets real business growth turn into meaningful dollar gains.',
          he: 'כשאחת המניות שלך צומחת ב-10% או יותר, אתה רואה מקרוב איך סבלנות הופכת צמיחה עסקית לרווח ממשי.',
        },
      },
      {
        id: 'hundred_club',
        title: { en: '100 Club', he: 'מועדון ה-100' },
        whyItMatters: {
          en: 'Reaching 100+ in total net worth proves how regular deposits combined with smart investing steadily build bigger milestones.',
          he: 'הגעה לשווי כולל של 100+ מוכיחה שחיסכון קבוע יחד עם השקעה חכמה בונים תיק משמעותי צעד אחר צעד.',
        },
      },
    ],
    quiz: [
      {
        id: 'l3_q1',
        question: {
          en: 'A strong company you own drops 8% this week, even though nothing changed in its business. What is usually smartest?',
          he: 'חברה חזקה שבבעלותך יורדת ב-8% השבוע למרות ששום דבר בעסק שלה לא השתנה. מה בדרך כלל הכי חכם לעשות?',
        },
        options: [
          {
            en: 'Panic and sell everything immediately so it cannot drop more',
            he: 'להיבהל ולמכור מיד את הכול',
          },
          {
            en: 'Stay calm, review why you bought it, and avoid panic-selling',
            he: 'להישאר רגוע, להיזכר למה קנית אותה ולהימנע ממכירה מתוך בהלה',
          },
          {
            en: 'Delete the app and never check prices again',
            he: 'למחוק את האפליקציה ולא לבדוק יותר',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Short-term dips are normal in the stock market. Panic-selling locks in a temporary drop as a permanent loss, while patient holders give strong businesses time to recover.',
          he: 'ירידות קצרות טווח הן חלק רגיל מהשוק. מכירה מתוך בהלה הופכת ירידה זמנית להפסד סופי, בעוד שסבלנות נותנת לחברה טובה זמן להתאושש.',
        },
      },
      {
        id: 'l3_q2',
        question: {
          en: 'What is the main benefit of buying in smaller batches over time (Dollar-Cost Averaging)?',
          he: 'מה היתרון המרכזי של קנייה במנות קטנות לאורך זמן (DCA)?',
        },
        options: [
          {
            en: 'It guarantees the stock will go up tomorrow',
            he: 'זה מבטיח שהמניה תעלה מחר',
          },
          {
            en: 'It averages out your buy price so you do not put everything in at a peak',
            he: 'זה ממצע את מחיר הקנייה ומונע ממך לקנות את הכול בדיוק בשיא',
          },
          {
            en: 'It removes the need to research companies',
            he: 'זה מייתר את הצורך לבדוק חברות',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Buying in batches means when prices are higher you buy fewer shares, and when prices dip you automatically buy more shares—smoothing out your average cost.',
          he: 'קנייה במנות אומרת שכשהמחיר גבוה אתה קונה פחות יחידות, וכשהמחיר יורד אתה קונה יותר יחידות—וכך המחיר הממוצע שלך מתאזן.',
        },
      },
      {
        id: 'l3_q3',
        question: {
          en: 'In Level 3 you looked for P/E 1–30 AND positive 1-Year growth. Why combine both instead of checking only 1-Year growth?',
          he: 'בשלב 3 חיפשת P/E בין 1 ל-30 וגם צמיחה שנתית חיובית. למה לשלב את שניהם במקום לבדוק רק צמיחה?',
        },
        options: [
          {
            en: 'Because it helps you find growing companies without paying an extreme hype price',
            he: 'כי זה עוזר למצוא חברות צומחות בלי לשלם מחיר מופרז על הייפ',
          },
          {
            en: 'Because companies with P/E over 30 are never profitable',
            he: 'כי חברות עם P/E מעל 30 אף פעם לא מרוויחות',
          },
          {
            en: 'Because P/E measures how many days you held the stock',
            he: 'כי P/E מודד כמה ימים החזקת את המניה',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Checking both growth and P/E keeps you disciplined: you confirm the business is growing over 1 year AND still reasonably priced.',
          he: 'בדיקה משולבת של צמיחה ומכפיל רווח (P/E) שומרת על משמעת: גם חברה שצומחת וגם מחיר סביר.',
        },
      },
    ],
  },
  {
    level: 4,
    subject: { en: 'Understanding Businesses', he: 'הבנת עסקים ונתונים' },
    summary: {
      en: 'Read key company metrics like Market Cap, Dividends, and P/E like a real analyst.',
      he: 'קרא מדדים עסקיים כמו שווי שוק, דיבידנדים ומכפיל רווח (P/E) כמו אנליסט אמיתי.',
    },
    badge: {
      level: 4,
      id: 'badge_level_4',
      icon: 'bar',
      title: { en: 'Market Analyst', he: 'חוקר חברות' },
      colorClasses: 'bg-violet-50 text-violet-700 border-violet-200',
    },
    milestones: [
      {
        id: 'dividend_earner',
        title: { en: 'Two Dividend Earners', he: 'שתי מניות דיבידנד' },
        whyItMatters: {
          en: 'Owning at least 2 companies that pay dividends builds a habit of looking for profitable businesses that share real cash with owners.',
          he: 'החזקה של לפחות 2 חברות שמחלקות דיבידנד בונה הרגל לחפש עסקים רווחיים שמשתפים מזומן אמיתי עם הבעלים.',
        },
      },
      {
        id: 'global_titan',
        title: { en: 'Two Global Titans', he: 'שתי ענקיות גלובליות' },
        whyItMatters: {
          en: 'Owning 2+ Mega-Titan ($1T+) companies teaches you that Market Cap—total value of all shares—measures a company’s true size, not 1 share’s price.',
          he: 'החזקה של 2+ חברות ענק (Mega-Titan) מלמדת ששווי השוק—ולא מחיר מניה בודדת—הוא המדד האמיתי לגודל החברה.',
        },
      },
      {
        id: 'four_sectors',
        title: { en: 'Four Sectors', he: 'ארבעה תחומים' },
        whyItMatters: {
          en: 'Investing across 4+ sectors exposes you to totally different business models: subscriptions, retail stores, hardware, and broad indexes.',
          he: 'השקעה ב-4+ תחומים חושפת אותך למודלים עסקיים שונים לגמרי: מנויים, חנויות, חומרה ותעודות סל.',
        },
      },
      {
        id: 'research_l4_dividend_giant',
        title: { en: 'Research & Buy: Dividend Giant', he: 'מחקר וקנייה: ענקית דיבידנד' },
        whyItMatters: {
          en: 'Check Dividend Yield and Market Cap together: buy a large company ($100B+) paying at least 1% Dividend Yield to share profits with you.',
          he: 'בדוק דיבידנד ושווי שוק יחד: קנה חברת ענק ($100B+) שמחלקת תשואת דיבידנד של 1% לפחות מתוך רווחיה.',
        },
      },
      {
        id: 'positive_portfolio',
        title: { en: 'Positive Portfolio', he: 'תיק ברווח כולל' },
        whyItMatters: {
          en: 'Judging your total net gain across all holdings—rather than obsessing over one pick—is how disciplined analysts measure success.',
          he: 'מדידת הרווח הכולל של כל התיק—ולא רק מניה בודדת—היא הדרך המקצועית לבחון הצלחה בהשקעות.',
        },
      },
      {
        id: 'invested_150',
        title: { en: 'Invest $150+ in Stocks', he: 'השקע לפחות $150 במניות' },
        whyItMatters: {
          en: 'Build your invested stocks and ETFs to at least $150 total. As your invested base grows, every +5% or +10% gain generates noticeably larger real dollar growth.',
          he: 'הגע לסכום מושקע כולל של לפחות $150 במניות ותעודות סל. ככל שהבסיס המושקע גדל, כל עלייה של 5% או 10% מייצרת רווח משמעותי יותר.',
        },
      },
    ],
    quiz: [
      {
        id: 'l4_q1',
        question: {
          en: 'Company A has a $50 share price; Company B has a $200 share price. Which company is bigger?',
          he: 'לחברה א׳ מחיר מניה של $50 ולחברה ב׳ מחיר מניה של $200. איזו חברה גדולה יותר?',
        },
        options: [
          {
            en: 'Always Company B because $200 > $50',
            he: 'תמיד חברה ב׳ כי $200 גדול מ-$50',
          },
          {
            en: 'You cannot tell from share price alone—you must check Market Cap',
            he: 'אי אפשר לדעת ממחיר מניה בודדת—צריך לבדוק שווי שוק (Market Cap)',
          },
          {
            en: 'Company A because cheaper shares always mean bigger companies',
            he: 'חברה א׳ כי מחיר נמוך תמיד אומר חברה גדולה יותר',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Market Cap = Share Price × Total Shares. A company with 10 billion shares at $50 ($500B) is much larger than one with 100 million shares at $200 ($20B).',
          he: 'שווי שוק = מחיר מניה × מספר המניות הכולל. חברה עם 10 מיליארד מניות ב-$50 שווה פי 25 מחברה עם 100 מיליון מניות ב-$200.',
        },
      },
      {
        id: 'l4_q2',
        question: {
          en: 'What is a dividend?',
          he: 'מהו דיבידנד?',
        },
        options: [
          {
            en: 'A fee a kid pays to open an account',
            he: 'עמלה שמשלמים כדי לפתוח חשבון',
          },
          {
            en: 'A regular cash payout a profitable company shares with its shareholders',
            he: 'תשלום מזומן שחברה רווחית מחלקת לבעלי המניות שלה',
          },
          {
            en: 'A penalty when a stock price falls',
            he: 'קנס כשהמניה יורדת',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Dividends are real cash rewards paid out of a company’s profits to shareholders—even if you do not sell a single share!',
          he: 'דיבידנד הוא חלק מהרווחים שהחברה מחלקת במזומן לבעלי המניות—גם בלי למכור אף מניה!',
        },
      },
      {
        id: 'l4_q3',
        question: {
          en: 'What does a high P/E (Price-to-Earnings) ratio usually tell you about investors’ expectations?',
          he: 'מה מכפיל רווח (P/E) גבוה בדרך כלל מספר על הציפיות של המשקיעים?',
        },
        options: [
          {
            en: 'Investors expect strong future growth, so they are paying more per $1 of current profit',
            he: 'המשקיעים מצפים לצמיחה חזקה בעתיד ולכן מוכנים לשלם יותר על כל דולר של רווח היום',
          },
          {
            en: 'The company has zero customers',
            he: 'שלמניה אין בכלל לקוחות',
          },
          {
            en: 'The stock is guaranteed to never go down',
            he: 'שהמניה מובטחת לא לרדת לעולם',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'A high P/E means the stock is pricey compared to today’s profits because investors expect big future growth—which also means it can drop faster if growth slows.',
          he: 'מכפיל P/E גבוה אומר שהמשקיעים משלמים ביוקר ביחס לרווחי ההווה מתוך ציפייה לצמיחה עתידית—ולכן המניה עלולה להיות תנודתית יותר.',
        },
      },
    ],
  },
  {
    level: 5,
    subject: { en: 'Compounding & Mastery', he: 'ריבית דריבית ושליטה בשוק' },
    summary: {
      en: 'Master long-term compounding, build a 70%+ ETF core like S&P 500, and manage winners wisely.',
      he: 'שלוט בכוח של ריבית דריבית, בנה ליבת ETF של 70%+ כמו S&P 500 ונהל תיק בוגר.',
    },
    badge: {
      level: 5,
      id: 'badge_level_5',
      icon: 'award',
      title: { en: 'Portfolio Pro', he: 'מקצוען תיקים' },
      colorClasses: 'bg-amber-100 text-amber-900 border-amber-300',
    },
    milestones: [
      {
        id: 'ninety_day_holder',
        title: { en: '90-Day Veteran', he: 'ותיק של 90 יום' },
        whyItMatters: {
          en: 'Holding an investment for a full 90-day quarter shows you can stay focused on long-term compounding instead of chasing daily headlines.',
          he: 'החזקה של 90 יום (רבעון שלם) מוכיחה שאתה ממוקד בצמיחה ארוכת טווח ולא רודף אחרי כותרות יומיות.',
        },
      },
      {
        id: 'research_l5_beat_market',
        title: { en: 'Research & Buy: Beat S&P 500', he: 'מחקר וקנייה: לנצח את S&P 500' },
        whyItMatters: {
          en: 'Compare a stock against the S&P 500 (SPY) benchmark: buy a profitable company (P/E 1–35) whose 1-Year Growth matches or beats SPY.',
          he: 'השווה מניה מול מדד הייחוס S&P 500 (SPY): קנה חברה רווחית (P/E 1–35) שהצמיחה השנתית שלה שווה או גבוהה משל SPY.',
        },
      },
      {
        id: 'twenty_percent_gain',
        title: { en: '+20% Star Holding', he: 'מניה בצמיחה של 20%+' },
        whyItMatters: {
          en: 'Letting your strongest investments keep growing to +20% or more is how compounding creates big winners over time.',
          he: 'מתן זמן להשקעות הטובות שלך לצמוח ל-20%+ הוא הדרך שבה ריבית דריבית מייצרת מנצחים גדולים לאורך זמן.',
        },
      },
      {
        id: 'etf_core_70',
        title: { en: 'ETF Core (70%+)', he: 'ליבת ETF של 70%+' },
        whyItMatters: {
          en: 'Keep at least 70% of your invested money in broad ETFs (like S&P 500 SPY) by adding new deposits or rebalancing individual stocks. This anchors your wealth in the whole market.',
          he: 'שמור לפחות 70% מהכסף המושקע בתעודות סל רחבות (כמו S&P 500 SPY) באמצעות הפקדות חדשות או איזון מחדש של מניות בודדות—כך התיק מעוגן בכל השוק.',
        },
      },
      {
        id: 'smart_gain_rebalance',
        title: { en: 'Smart Gain / Rebalance', he: 'מימוש או איזון חכם' },
        whyItMatters: {
          en: 'Either locking in a profitable sale to rebalance or maintaining +10% total portfolio return proves you manage gains with a clear plan.',
          he: 'מכירה ברווח לצורך איזון מחדש או שמירה על תשואה כוללת של +10% מראות שאתה מנהל רווחים לפי תוכנית ולא מתוך רגש.',
        },
      },
      {
        id: 'two_fifty_club',
        title: { en: '250 Club', he: 'מועדון ה-250' },
        whyItMatters: {
          en: 'Reaching 250+ combines regular saving, 70%+ broad-market anchoring, and multi-month patience into lasting financial momentum.',
          he: 'הגעה ל-250+ משלבת חיסכון קבוע, ליבת שוק רחבה של 70%+ וסבלנות של חודשים לכדי תנופה פיננסית אמיתית.',
        },
      },
    ],
    quiz: [
      {
        id: 'l5_q1',
        question: {
          en: 'Why does compounding grow much faster in years 10–20 than in years 1–5?',
          he: 'למה ריבית דריבית צומחת מהר הרבה יותר בשנים 10–20 מאשר בשנים 1–5?',
        },
        options: [
          {
            en: 'Because your past profits start earning profits of their own (a snowball effect)',
            he: 'כי הרווחים מהשנים הקודמות מתחילים לייצר בעצמם רווחים חדשים (אפקט כדור השלג)',
          },
          {
            en: 'Because stock exchanges pay bonus interest after 10 years',
            he: 'כי הבורסה נותנת בונוס אוטומטי אחרי 10 שנים',
          },
          {
            en: 'Because taxes and inflation disappear after 10 years',
            he: 'כי אינפלציה נעלמת אחרי 10 שנים',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Compounding means you earn returns not only on your original cash, but on all the previous years’ growth too—like a snowball rolling downhill.',
          he: 'ריבית דריבית אומרת שאתה מרוויח תשואה לא רק על הכסף שהפקדת, אלא גם על כל הרווחים שכבר הצטברו—כמו כדור שלג שגדל תוך כדי תנועה.',
        },
      },
      {
        id: 'l5_q2',
        question: {
          en: 'Why do experienced investors call the S&P 500 "the market" benchmark?',
          he: 'למה משקיעים מנוסים קוראים למדד S&P 500 ״השוק״ (Benchmark)?',
        },
        options: [
          {
            en: 'Because it only tracks 5 tech companies',
            he: 'כי הוא עוקב רק אחרי 5 חברות טכנולוגיה',
          },
          {
            en: 'Because it tracks 500 leading US companies across all major industries and automatically updates as leaders change',
            he: 'כי הוא עוקב אחרי 500 החברות המובילות בארה״ב בכל הענפים ומתעדכן אוטומטית כשהמובילות משתנות',
          },
          {
            en: 'Because it is run by a single retail store',
            he: 'כי הוא מנוהל על ידי רשת חנויות אחת',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Since 1957, the S&P 500 has represented ~80% of the US stock market’s value, automatically replacing shrinking companies with rising leaders—making it the gold-standard benchmark.',
          he: 'מאז 1957, מדד S&P 500 מייצג כ-80% משווי שוק המניות האמריקאי ומחליף אוטומטית חברות נחלשות במובילות חדשות—לכן הוא מדד הייחוס המרכזי בעולם.',
        },
      },
      {
        id: 'l5_q3',
        question: {
          en: 'Why is an S&P 500 ETF often considered the best core holding for a long-term investor?',
          he: 'למה תעודת סל על S&P 500 נחשבת לעוגן הטוב ביותר למשקיע לטווח ארוך?',
        },
        options: [
          {
            en: 'You get instant diversification across 500 top companies, low fees, and automatic updates over decades',
            he: 'מקבלים פיזור מיידי על 500 חברות מובילות, דמי ניהול נמוכים ועדכון אוטומטי לאורך עשורים',
          },
          {
            en: 'Because it never experiences a red year',
            he: 'כי אין לו אף פעם שנה של ירידות',
          },
          {
            en: 'Because you can only buy it once a year',
            he: 'כי אפשר לקנות אותו רק פעם בשנה',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Most professional stock pickers fail to beat the S&P 500 over 15+ years. Anchoring 70%+ in a broad ETF captures long-term market growth with minimal guesswork.',
          he: 'רוב מנהלי ההשקעות המקצועיים לא מצליחים לנצח את S&P 500 לאורך 15+ שנים. השקעה של 70%+ בליבת ETF רחבה לוכדת את צמיחת השוק בלי לנחש.',
        },
      },
    ],
  },
];

export const LEVEL_5_DEEP_GUIDES: Level5DeepGuide[] = [
  {
    id: 'compounding',
    title: {
      en: 'Deep Dive: The Power of Compounding',
      he: 'העמקה: הכוח של ריבית דריבית (Compounding)',
    },
    subtitle: {
      en: 'How time turns small regular investments into a financial snowball',
      he: 'איך הזמן הופך השקעות קטנות וקבועות לכדור שלג פיננסי',
    },
    paragraphs: [
      {
        en: 'Compounding happens when the profits your investments earn stay invested and start earning profits of their own. In the first couple of years it feels slow, because most of your balance is still just the cash you put in. Over 10, 20, or 30 years, however, the growth on top of past growth becomes much bigger than your original deposits.',
        he: 'ריבית דריבית קורית כשהרווחים שההשקעות שלך מייצרות נשארים מושקעים ומתחילים לייצר רווחים בעצמם. בשנים הראשונות הקצב נראה איטי כי רוב הכסף הוא מה שהפקדת; אבל לאורך 10, 20 או 30 שנה, הצמיחה על הצמיחה הופכת לגדולה הרבה יותר מההפקדות המקוריות.',
      },
      {
        en: 'Two things supercharge compounding: starting early and staying invested. Even a small amount invested at age 12 has many more years to double and re-double than a much larger amount started at age 35.',
        he: 'שני דברים מאיצים ריבית דריבית: להתחיל מוקדם ולהישאר מושקע. גם סכום קטן שמושקע בגיל 12 מקבל הרבה יותר שנים להכפיל את עצמו שוב ושוב לעומת סכום גדול שמתחילים איתו בגיל 35.',
      },
    ],
    examplesTitle: {
      en: 'Simple Concrete Examples (at ~10% average yearly growth):',
      he: 'דוגמאות פשוטות (בקצב צמיחה ממוצע של כ-10% בשנה):',
    },
    examples: [
      {
        en: 'One-time $100 deposit: Year 1 = $110 (+$10) → Year 2 = $121 (+$11) → Year 10 = ~$259 → Year 20 = ~$673 → Year 30 = ~$1,745 (more than 17x your $100 without adding another dollar!).',
        he: 'הפקדה חד-פעמית של $100: שנה 1 = $110 → שנה 2 = $121 → שנה 10 = כ-$259 → שנה 20 = כ-$673 → שנה 30 = כ-$1,745 (פי 17 מהסכום שהתחלת איתו בלי להוסיף דולר נוסף!).',
      },
      {
        en: 'Monthly habit ($20/month from age 12 to 22): You put in $2,400 of your own cash over 10 years, and compounding adds ~$1,730 in growth for a total of ~$4,130.',
        he: 'הרגל חודשי ($20 בחודש מגיל 12 עד 22): הפקדת $2,400 מהכסף שלך במשך 10 שנים, וריבית דריבית הוסיפה כ-$1,730 רווח—לסכום כולל של כ-$4,130.',
      },
    ],
  },
  {
    id: 'sp500',
    title: {
      en: 'Deep Dive: The S&P 500 — Why It Is "The Market"',
      he: 'העמקה: מדד S&P 500 — למה קוראים לו ״השוק״',
    },
    subtitle: {
      en: 'History, automatic self-updating, and why it is the best long-term anchor',
      he: 'ההיסטוריה שלו, העדכון האוטומטי, ולמה הוא העוגן הטוב ביותר לטווח ארוך',
    },
    paragraphs: [
      {
        en: 'The S&P 500 (Standard & Poor’s 500) tracks 500 of the largest, strongest public companies in the United States across technology, healthcare, food, retail, finance, and more. Because those 500 giants make up roughly 80% of the entire US stock market’s value, investors and news anchors call the S&P 500 "the market" benchmark—every investor compares their results against it.',
        he: 'מדד S&P 500 עוקב אחרי 500 מהחברות הציבוריות הגדולות והחזקות ביותר בארה״ב—מטכנולוגיה ובריאות ועד מזון וקמעונאות. מכיוון ש-500 החברות האלו מהוות כ-80% מכל שווי השוק האמריקאי, משקיעים קוראים לו ״השוק״ ומשווים אליו את הביצועים שלהם.',
      },
      {
        en: 'History & Self-Cleaning Superpower: Launched in its modern 500-company form in 1957, the S&P 500 has survived recessions, inflation waves, the 2000 tech crash, the 2008 financial crisis, and the 2020 pandemic—and still averaged ~10% per year over the long run (before inflation). Its secret is that it updates itself automatically: when old leaders fade, they are removed and rising stars (like Apple, Microsoft, Amazon, and NVIDIA) take their place.',
        he: 'היסטוריה וכוח העדכון העצמי: המדד הושק בצורתו המודרנית בשנת 1957 ושרד משברים כלכליים, גלי אינפלציה, משבר הדוט-קום ב-2000, משבר 2008 ומגפת 2020—ועדיין הניב בממוצע כ-10% בשנה בטווח הארוך. הסוד שלו הוא עדכון אוטומטי: כשחברות ישנות נחלשות הן יוצאות מהמדד, ומובילות חדשות (כמו אפל, מיקרוסופט, אמזון ואנבידיה) נכנסות במקומן.',
      },
    ],
    examplesTitle: {
      en: 'Why It Is the Best Core Investment for Long-Term Holders:',
      he: 'למה הוא ההשקעה המרכזית הטובה ביותר לטווח ארוך:',
    },
    examples: [
      {
        en: '1. Instant 500-company diversification + ultra-low fees (often ~0.03% per year in ETFs like VOO or SPY).',
        he: '1. פיזור מיידי על פני 500 חברות מובילות בדמי ניהול זעירים (כ-0.03% בשנה בתעודות סל כמו VOO או SPY).',
      },
      {
        en: '2. Beats ~90% of professional stock pickers over 15+ year periods—that is why putting 70%+ of your portfolio in broad ETFs like the S&P 500 gives you the strongest foundation.',
        he: '2. מנצח כ-90% ממנהלי ההשקעות המקצועיים לאורך 15+ שנים—לכן בניית ליבה של 70%+ בתעודות סל רחבות כמו S&P 500 נותנת את הבסיס החזק ביותר.',
      },
    ],
  },
];
