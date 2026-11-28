import { StockCategory, LocalizedText, VolatilityRating } from '../types';

export interface StockCatalogEntry {
  ticker: string;
  name: string;
  category: StockCategory;
  emoji: string;
  domain: string;
  color: string;
  volatility: VolatilityRating;
  fallbackPrice: number;
  kidDescription: LocalizedText;
  howTheyMakeMoney: LocalizedText;
}

export const STOCK_CATALOG: StockCatalogEntry[] = [
  // 1. GAMING & TOYS
  {
    ticker: 'RBLX',
    name: 'Roblox',
    category: 'gaming',
    emoji: '🎮',
    domain: 'roblox.com',
    color: '#E02424',
    volatility: 'cheetah',
    fallbackPrice: 45,
    kidDescription: {
      en: 'Play 3D games with friends, build worlds, and customize your avatar with Robux.',
      he: 'משחקים בתלת-ממד עם חברים, בונים עולמות ומקשטים אווטאר עם מטבעות Robux.',
    },
    howTheyMakeMoney: {
      en: 'Selling virtual Robux currency for avatar items, pets, and game passes.',
      he: 'מכירת מטבעות Robux לפריטי אוואטר, חיות מחמד ושדרוגים במשחקים.',
    },
  },
  {
    ticker: 'MSFT',
    name: 'Microsoft',
    category: 'gaming',
    emoji: '💻',
    domain: 'microsoft.com',
    color: '#00A4EF',
    volatility: 'turtle',
    fallbackPrice: 420,
    kidDescription: {
      en: 'Makers of Xbox, Minecraft, Windows, and leading cloud & AI software.',
      he: 'היוצרת של Xbox, Minecraft, Windows ושירותי ענן ובינה מלאכותית.',
    },
    howTheyMakeMoney: {
      en: 'Cloud computing subscriptions, Windows & Office licenses, and Xbox/Minecraft games.',
      he: 'מנויי מחשוב ענן, רישיונות Office ו-Windows, ומשחקי Xbox ו-Minecraft.',
    },
  },
  {
    ticker: 'EA',
    name: 'Electronic Arts',
    category: 'gaming',
    emoji: '⚽',
    domain: 'ea.com',
    color: '#FF4747',
    volatility: 'dolphin',
    fallbackPrice: 145,
    kidDescription: {
      en: 'Creators of EA Sports FC, Madden NFL, The Sims, and Apex Legends.',
      he: 'היוצרת של משחקי EA Sports FC, הסימס ו-Apex Legends.',
    },
    howTheyMakeMoney: {
      en: 'Selling sports and action video games plus in-game digital packs and expansions.',
      he: 'מכירת משחקי ספורט ואקשן וחבילות תוכן דיגיטליות בתוך המשחקים.',
    },
  },

  // 2. TECH & PHONES
  {
    ticker: 'AAPL',
    name: 'Apple',
    category: 'tech',
    emoji: '📱',
    domain: 'apple.com',
    color: '#111827',
    volatility: 'turtle',
    fallbackPrice: 230,
    kidDescription: {
      en: 'Creators of iPhone, iPad, Mac, Apple Watch, AirPods, and the App Store.',
      he: 'היוצרת של אייפון, אייפד, מק, Apple Watch, איירפודס וחנות האפליקציות.',
    },
    howTheyMakeMoney: {
      en: 'Selling hardware devices and digital services like iCloud, Apple Music, and App Store fees.',
      he: 'מכירת מכשירים חכמים ושירותים דיגיטליים כמו iCloud, Apple Music ועמלות App Store.',
    },
  },
  {
    ticker: 'GOOGL',
    name: 'Google (Alphabet)',
    category: 'tech',
    emoji: '🔍',
    domain: 'google.com',
    color: '#4285F4',
    volatility: 'dolphin',
    fallbackPrice: 175,
    kidDescription: {
      en: 'Runs Google Search, YouTube, Android, Chrome, Google Maps, and Gemini AI.',
      he: 'מפעילה את חיפוש גוגל, יוטיוב, אנדרואיד, כרום, מפות גוגל ו-Gemini AI.',
    },
    howTheyMakeMoney: {
      en: 'Showing targeted ads on Search and YouTube, plus Google Cloud services.',
      he: 'הצגת פרסומות ממוקדות בחיפוש וביוטיוב, וכן שירותי ענן לעסקים.',
    },
  },
  {
    ticker: 'NVDA',
    name: 'Nvidia',
    category: 'tech',
    emoji: '🤖',
    domain: 'nvidia.com',
    color: '#76B900',
    volatility: 'cheetah',
    fallbackPrice: 140,
    kidDescription: {
      en: 'Designs the ultra-fast GPU chips powering AI data centers and gaming PCs.',
      he: 'מפתחת את שבבי ה-GPU המהירים שמפעילים מרכזי בינה מלאכותית ומחשבי גיימינג.',
    },
    howTheyMakeMoney: {
      en: 'Selling AI data-center processors and GeForce graphics cards worldwide.',
      he: 'מכירת מעבדי בינה מלאכותית למרכזי נתונים וכרטיסי מסך GeForce.',
    },
  },

  // 3. FOOD & DRINKS
  {
    ticker: 'MCD',
    name: "McDonald's",
    category: 'treats',
    emoji: '🍔',
    domain: 'mcdonalds.com',
    color: '#FFC72C',
    volatility: 'turtle',
    fallbackPrice: 295,
    kidDescription: {
      en: 'The world-famous burger, fries, and Happy Meal restaurant chain.',
      he: 'רשת המסעדות המפורסמת בעולם של המבורגרים, צ׳יפס וארוחות Happy Meal.',
    },
    howTheyMakeMoney: {
      en: 'Selling meals and collecting rent and franchise fees from restaurant owners.',
      he: 'מכירת ארוחות וגביית דמי זיכיון ושכירות מבעלי סניפים ברחבי העולם.',
    },
  },
  {
    ticker: 'KO',
    name: 'Coca-Cola',
    category: 'treats',
    emoji: '🥤',
    domain: 'coca-cola.com',
    color: '#F40009',
    volatility: 'turtle',
    fallbackPrice: 65,
    kidDescription: {
      en: 'Produces Coca-Cola, Sprite, Fanta, and bottled beverages in 200+ countries.',
      he: 'מייצרת קוקה-קולה, ספרייט, פאנטה ומשקאות נוספים ביותר מ-200 מדינות.',
    },
    howTheyMakeMoney: {
      en: 'Selling drink concentrates and bottled beverages to stores and restaurants.',
      he: 'מכירת תרכיזי משקה ובקבוקים לחנויות, סופרמרקטים ומסעדות.',
    },
  },
  {
    ticker: 'SBUX',
    name: 'Starbucks',
    category: 'treats',
    emoji: '☕',
    domain: 'starbucks.com',
    color: '#00704A',
    volatility: 'dolphin',
    fallbackPrice: 98,
    kidDescription: {
      en: 'Global coffeehouse chain known for Frappuccinos, hot chocolate, and pastries.',
      he: 'רשת בתי הקפה העולמית המוכרת בזכות משקאות פרפוצ׳ינו, שוקו חם ומאפים.',
    },
    howTheyMakeMoney: {
      en: 'Selling specialty drinks, snacks, and packaged coffee beans in thousands of stores.',
      he: 'מכירת משקאות, מאפים ופולי קפה באלפי סניפים ברחבי העולם.',
    },
  },

  // 4. SHOES & APPAREL
  {
    ticker: 'NKE',
    name: 'Nike',
    category: 'fashion',
    emoji: '👟',
    domain: 'nike.com',
    color: '#111111',
    volatility: 'dolphin',
    fallbackPrice: 78,
    kidDescription: {
      en: 'Global sportswear giant behind Air Jordan, Nike Air, and pro team jerseys.',
      he: 'ענקית הספורט שמייצרת נעלי Air Jordan, נייק אייר ומדי קבוצות מקצועיות.',
    },
    howTheyMakeMoney: {
      en: 'Designing and selling sneakers, athletic apparel, and sports gear globally.',
      he: 'עיצוב ומכירת נעלי ספורט, בגדי אימון וציוד אתלטי בכל העולם.',
    },
  },
  {
    ticker: 'CROX',
    name: 'Crocs',
    category: 'fashion',
    emoji: '🐊',
    domain: 'crocs.com',
    color: '#10B981',
    volatility: 'cheetah',
    fallbackPrice: 110,
    kidDescription: {
      en: 'Makes iconic lightweight foam clogs and customizable Jibbitz shoe charms.',
      he: 'מייצרת את כפכפי הקרוקס הקלים ואת קישוטי ה-Jibbitz הניתנים להחלפה.',
    },
    howTheyMakeMoney: {
      en: 'Selling Crocs footwear, HEYDUDE shoes, and collectible Jibbitz charms.',
      he: 'מכירת נעלי קרוקס, נעלי HEYDUDE וקישוטי Jibbitz.',
    },
  },
  {
    ticker: 'LULU',
    name: 'Lululemon',
    category: 'fashion',
    emoji: '🏃',
    domain: 'lululemon.com',
    color: '#D31334',
    volatility: 'dolphin',
    fallbackPrice: 320,
    kidDescription: {
      en: 'Athletic apparel brand famous for comfortable hoodies, leggings, and belt bags.',
      he: 'מותג אופנת ספורט המפורסם בקפוצ׳ונים, טייצים ותיקי צד נוחים במיוחד.',
    },
    howTheyMakeMoney: {
      en: 'Selling premium athletic wear and accessories online and in branded stores.',
      he: 'מכירת ביגוד ספורט ואביזרים בחנויות המותג ובאתר האונליין.',
    },
  },

  // 5. MEDIA & PARKS
  {
    ticker: 'DIS',
    name: 'Disney',
    category: 'movies',
    emoji: '🏰',
    domain: 'disney.com',
    color: '#113CCF',
    volatility: 'dolphin',
    fallbackPrice: 112,
    kidDescription: {
      en: 'Creates Pixar, Marvel, and Star Wars movies, Disney+ streaming, and theme parks.',
      he: 'יוצרת סרטי פיקסאר, מארוול ומלחמת הכוכבים, דיסני+ ופארקי שעשועים.',
    },
    howTheyMakeMoney: {
      en: 'Theme park tickets, Disney+ subscriptions, movie box office, and merchandise.',
      he: 'כרטיסים לפארקים, מנויי Disney+, סרטי קולנוע ומוצרי מרצ׳נדייז.',
    },
  },
  {
    ticker: 'NFLX',
    name: 'Netflix',
    category: 'movies',
    emoji: '🍿',
    domain: 'netflix.com',
    color: '#E50914',
    volatility: 'cheetah',
    fallbackPrice: 880,
    kidDescription: {
      en: 'The global streaming service for series, animated films, and original movies.',
      he: 'שירות הסטרימינג העולמי לסדרות, סרטי אנימציה והפקות מקור.',
    },
    howTheyMakeMoney: {
      en: 'Monthly streaming memberships paid by hundreds of millions of households.',
      he: 'דמי מנוי חודשיים ממאות מיליוני משקי בית ברחבי העולם.',
    },
  },
  {
    ticker: 'SPOT',
    name: 'Spotify',
    category: 'movies',
    emoji: '🎧',
    domain: 'spotify.com',
    color: '#1DB954',
    volatility: 'cheetah',
    fallbackPrice: 460,
    kidDescription: {
      en: 'The world’s largest music, playlist, and podcast streaming platform.',
      he: 'פלטפורמת המוזיקה, הפלייליסטים והפודקאסטים הגדולה בעולם.',
    },
    howTheyMakeMoney: {
      en: 'Premium ad-free subscriptions plus audio ads on the free tier.',
      he: 'מנויי Premium ללא פרסומות ופרסומות אודיו למשתמשים בגרסה החינמית.',
    },
  },

  // 6. AUTOS & MOBILITY
  {
    ticker: 'TSLA',
    name: 'Tesla',
    category: 'cars',
    emoji: '⚡',
    domain: 'tesla.com',
    color: '#CC0000',
    volatility: 'cheetah',
    fallbackPrice: 340,
    kidDescription: {
      en: 'Builds electric cars, Supercharger networks, home batteries, and self-driving tech.',
      he: 'בונה מכוניות חשמליות, רשתות טעינה מהירות, סוללות ביתיות וטכנולוגיית נהיגה אוטונומית.',
    },
    howTheyMakeMoney: {
      en: 'Selling electric vehicles, energy storage systems, and charging services.',
      he: 'מכירת רכבים חשמליים, מערכות אגירת אנרגיה ושירותי טעינה.',
    },
  },
  {
    ticker: 'F',
    name: 'Ford',
    category: 'cars',
    emoji: '🚙',
    domain: 'ford.com',
    color: '#003478',
    volatility: 'dolphin',
    fallbackPrice: 11,
    kidDescription: {
      en: 'Historic automaker behind the Mustang, F-150 trucks, and electric SUVs.',
      he: 'יצרנית הרכב הוותיקה מאחורי המוסטנג, טנדרי F-150 ורכבי פנאי חשמליים.',
    },
    howTheyMakeMoney: {
      en: 'Manufacturing and selling gas, hybrid, and electric vehicles plus auto financing.',
      he: 'ייצור ומכירת רכבי בנזין, היברידיים וחשמליים וכן שירותי מימון לרכב.',
    },
  },
  {
    ticker: 'UBER',
    name: 'Uber',
    category: 'cars',
    emoji: '🚕',
    domain: 'uber.com',
    color: '#000000',
    volatility: 'cheetah',
    fallbackPrice: 72,
    kidDescription: {
      en: 'Global app connecting riders with drivers and delivering food via Uber Eats.',
      he: 'אפליקציה עולמית להזמנת נסיעות ומשלוחי אוכל דרך Uber Eats.',
    },
    howTheyMakeMoney: {
      en: 'Taking a service fee from every ride and food delivery order on the app.',
      he: 'גביית עמלת שירות מכל נסיעה והזמנת משלוח באפליקציה.',
    },
  },

  // 7. RETAIL & TRAVEL
  {
    ticker: 'AMZN',
    name: 'Amazon',
    category: 'stores',
    emoji: '📦',
    domain: 'amazon.com',
    color: '#FF9900',
    volatility: 'dolphin',
    fallbackPrice: 210,
    kidDescription: {
      en: 'Online superstore delivering packages worldwide plus AWS cloud computing.',
      he: 'חנות הענק המקוונת למשלוחים לכל העולם יחד עם שירותי הענן AWS.',
    },
    howTheyMakeMoney: {
      en: 'Online shopping sales, Prime memberships, marketplace fees, and AWS cloud.',
      he: 'מכירות אונליין, מנויי Prime, עמלות מוכרים ושירותי הענן של AWS.',
    },
  },
  {
    ticker: 'WMT',
    name: 'Walmart',
    category: 'stores',
    emoji: '🛒',
    domain: 'walmart.com',
    color: '#0071CE',
    volatility: 'turtle',
    fallbackPrice: 90,
    kidDescription: {
      en: 'The world’s largest retail store chain for groceries, toys, and electronics.',
      he: 'רשת החנויות הקמעונאית הגדולה בעולם למזון, צעצועים ואלקטרוניקה.',
    },
    howTheyMakeMoney: {
      en: 'Selling everyday products at low prices across thousands of stores and online.',
      he: 'מכירת מוצרי צריכה יומיומיים במחירים נמוכים באלפי סניפים ובאונליין.',
    },
  },
  {
    ticker: 'ABNB',
    name: 'Airbnb',
    category: 'stores',
    emoji: '🏡',
    domain: 'airbnb.com',
    color: '#FF5A5F',
    volatility: 'cheetah',
    fallbackPrice: 135,
    kidDescription: {
      en: 'Travel platform where families rent unique homes, cabins, and apartments worldwide.',
      he: 'פלטפורמת תיירות להשכרת בתים מיוחדים, בקתות ודירות נופש ברחבי העולם.',
    },
    howTheyMakeMoney: {
      en: 'Charging a booking service fee whenever travelers reserve a stay.',
      he: 'גביית עמלת שירות בכל פעם שמטיילים מזמינים לינה באתר.',
    },
  },

  // 8. INDEX FUNDS (ETFs)
  {
    ticker: 'SPY',
    name: 'S&P 500 ETF',
    category: 'etfs',
    emoji: '🌍',
    domain: 'ssga.com',
    color: '#2563EB',
    volatility: 'turtle',
    fallbackPrice: 595,
    kidDescription: {
      en: 'Tracks the 500 largest U.S. companies in one single diversified share.',
      he: 'עוקבת אחרי 500 החברות הגדולות בארה״ב במניה אחת מפוזרת.',
    },
    howTheyMakeMoney: {
      en: 'Pools investor money into all 500 S&P companies for a tiny annual fee.',
      he: 'משקיעה את כספי המשקיעים בכל 500 החברות במדד תמורת דמי ניהול זעירים.',
    },
  },
  {
    ticker: 'QQQ',
    name: 'Nasdaq 100 ETF',
    category: 'etfs',
    emoji: '🚀',
    domain: 'invesco.com',
    color: '#7C3AED',
    volatility: 'dolphin',
    fallbackPrice: 505,
    kidDescription: {
      en: 'Owns the top 100 tech and innovation giants on Nasdaq like Apple, Nvidia, and Google.',
      he: 'מחזיקה את 100 חברות הטכנולוגיה והחדשנות המובילות בנאסד״ק.',
    },
    howTheyMakeMoney: {
      en: 'Gives instant ownership across 100 leading growth companies with one share.',
      he: 'מאפשרת השקעה מיידית ב-100 חברות צמיחה מובילות ברכישה אחת.',
    },
  },
  {
    ticker: 'VOO',
    name: 'Vanguard S&P 500',
    category: 'etfs',
    emoji: '🛡️',
    domain: 'vanguard.com',
    color: '#991B1B',
    volatility: 'turtle',
    fallbackPrice: 545,
    kidDescription: {
      en: 'Ultra-low-cost index fund tracking America’s 500 largest companies.',
      he: 'קרן סל בעלות נמוכה במיוחד העוקבת אחר 500 החברות הגדולות בארה״ב.',
    },
    howTheyMakeMoney: {
      en: 'Collects a tiny 0.03% fee per year to track the entire S&P 500 index.',
      he: 'גובה דמי ניהול זעירים של 0.03% בשנה כדי לעקוב אחרי מדד S&P 500.',
    },
  },
];
