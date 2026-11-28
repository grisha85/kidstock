import { StockCategory, LocalizedText, VolatilityRating } from '../types';

export interface StockCatalogEntry {
  ticker: string;
  name: string;
  category: StockCategory;
  emoji: string;
  domain: string;
  color: string;
  volatility: VolatilityRating;
  kidDescription: LocalizedText;
  howTheyMakeMoney: LocalizedText;
}

export const STOCK_CATALOG: StockCatalogEntry[] = [
  {
    "ticker": "RBLX",
    "name": "Roblox",
    "category": "gaming",
    "emoji": "🎮",
    "domain": "",
    "color": "#E02424",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Play fun 3D games with friends and dress up your avatar with Robux coins!",
      "he": "משחקים בתלת-ממד עם חברים, בונים עולמות ומקשטים אווטאר עם מטבעות Robux!"
    },
    "howTheyMakeMoney": {
      "en": "They sell virtual Robux coins for avatar clothes, pets, and game passes.",
      "he": "הם מוכרים מטבעות Robux לקניית בגדים לאוואטר, חיות מחמד ושדרוגים במשחקים."
    }
  },
  {
    "ticker": "NTDOY",
    "name": "Nintendo",
    "category": "gaming",
    "emoji": "🍄",
    "domain": "",
    "color": "#E60012",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Super Mario, Pokémon, Zelda, and the Nintendo Switch game console!",
      "he": "סופר מריו, פוקימון, זלדה וקונסולת המשחקים Nintendo Switch!"
    },
    "howTheyMakeMoney": {
      "en": "Selling Switch consoles, Mario games, and plushies.",
      "he": "מכירת קונסולות סוויץ׳, משחקי מריו ובובות פרווה."
    }
  },
  {
    "ticker": "SONY",
    "name": "Sony PlayStation",
    "category": "gaming",
    "emoji": "🕹️",
    "domain": "",
    "color": "#003791",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "PlayStation 5 consoles, Spider-Man games, and cool headphones.",
      "he": "קונסולות פלייסטיישן 5, משחקי ספיידרמן ואוזניות גיימינג."
    },
    "howTheyMakeMoney": {
      "en": "Selling PS5 consoles, PlayStation games, and movie tickets.",
      "he": "מכירת קונסולות PS5, משחקי פלייסטיישן וסרטי קולנוע."
    }
  },
  {
    "ticker": "MSFT",
    "name": "Microsoft (Xbox & Minecraft)",
    "category": "gaming",
    "emoji": "🟩",
    "domain": "",
    "color": "#00A4EF",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Xbox consoles, Minecraft blocks, and Windows computers.",
      "he": "קונסולות Xbox, בלוקים של מיינקראפט ומחשבי Windows."
    },
    "howTheyMakeMoney": {
      "en": "Selling Minecraft, Xbox Game Pass subscriptions, and computer software.",
      "he": "מכירת מיינקראפט, מנויי משחקים ב-Xbox ותוכנות מחשב."
    }
  },
  {
    "ticker": "LOGI",
    "name": "Logitech",
    "category": "gaming",
    "emoji": "🎧",
    "domain": "logitech.com",
    "color": "#00B8FC",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Makes gaming mice, mechanical keyboards, webcams, and Pro headsets!",
      "he": "מייצרת עכברי גיימינג, מקלדות מכניות, מצלמות רשת ואוזניות לגיימרים!"
    },
    "howTheyMakeMoney": {
      "en": "Selling gaming gear, mice, keyboards, and streaming accessories worldwide.",
      "he": "מכירת ציוד גיימינג, עכברים, מקלדות ואביזרי סטרימינג בכל העולם."
    }
  },
  {
    "ticker": "TTWO",
    "name": "Take-Two (NBA 2K & GTA)",
    "category": "gaming",
    "emoji": "🏎️",
    "domain": "",
    "color": "#FF6B00",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "NBA 2K basketball, racing, and huge blockbuster video games.",
      "he": "כדורסל NBA 2K, מרוצי מכוניות ומשחקי מחשב ענקיים."
    },
    "howTheyMakeMoney": {
      "en": "Selling game downloads and in-game basketball team upgrades.",
      "he": "מכירת משחקים ושדרוגים לשחקני כדורסל בתוך המשחק."
    }
  },
  {
    "ticker": "HAS",
    "name": "Hasbro (Nerf & Monopoly)",
    "category": "gaming",
    "emoji": "🎯",
    "domain": "",
    "color": "#0054A6",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Nerf foam blasters, Transformers robots, Monopoly, and Play-Doh.",
      "he": "רובי חצים Nerf, רובוטריקים, משחק מונופול ובצק פליידו."
    },
    "howTheyMakeMoney": {
      "en": "Selling toys, foam dart blasters, and family board games.",
      "he": "מכירת צעצועים, רובי נרף ומשחקי קופסה משפחתיים."
    }
  },
  {
    "ticker": "MAT",
    "name": "Mattel (Barbie & Hot Wheels)",
    "category": "gaming",
    "emoji": "🚗",
    "domain": "",
    "color": "#E4002B",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Barbie dolls, Hot Wheels mini race cars, and UNO card games.",
      "he": "בובות ברבי, מכוניות מרוץ קטנות Hot Wheels וקלפי UNO."
    },
    "howTheyMakeMoney": {
      "en": "Selling toy cars, dolls, card games, and movie tickets.",
      "he": "מכירת צעצועים, בובות, קלפים וסרטים."
    }
  },
  {
    "ticker": "U",
    "name": "Unity (Game Engine)",
    "category": "gaming",
    "emoji": "🎲",
    "domain": "",
    "color": "#222C37",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "The software engine used to make half of all phone and tablet games.",
      "he": "התוכנה שבאמצעותה מפתחים חצי ממשחקי הטלפון והטאבלט."
    },
    "howTheyMakeMoney": {
      "en": "Charging game creators to use their 3D game making tools.",
      "he": "גביית תשלום מיוצרי משחקים עבור כלי הפיתוח שלהם."
    }
  },
  {
    "ticker": "AAPL",
    "name": "Apple",
    "category": "tech",
    "emoji": "🍎",
    "domain": "",
    "color": "#A2AAAD",
    "volatility": "turtle",
    "kidDescription": {
      "en": "iPhones, iPads, AirPods headphones, and Apple Watches.",
      "he": "טלפוני iPhone, טאבלטים iPad, אוזניות AirPods ושעוני Apple Watch."
    },
    "howTheyMakeMoney": {
      "en": "Selling millions of sleek phones and App Store games.",
      "he": "מכירת טלפונים, מחשבים, אוזניות ומשחקים בחנות האפליקציות."
    }
  },
  {
    "ticker": "GOOGL",
    "name": "Google & YouTube",
    "category": "tech",
    "emoji": "🔍",
    "domain": "",
    "color": "#4285F4",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "YouTube videos, Google Search, Android phones, and Google Maps.",
      "he": "סרטוני יוטיוב (YouTube), חיפוש בגוגל, מפות וטלפוני אנדרואיד."
    },
    "howTheyMakeMoney": {
      "en": "Companies pay Google to show short ads before YouTube videos.",
      "he": "חברות משלמות לגוגל כדי להציג פרסומות לפני סרטונים ביוטיוב."
    }
  },
  {
    "ticker": "AMZN",
    "name": "Amazon",
    "category": "tech",
    "emoji": "📦",
    "domain": "",
    "color": "#FF9900",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "The giant online store that delivers smiley boxes right to your doorstep.",
      "he": "חנות האינטרנט הענקית שמשלחת חבילות עם ציור חיוך עד לפתח הבית."
    },
    "howTheyMakeMoney": {
      "en": "Taking a fee on every toy, game, and book sold on their website.",
      "he": "גביית עמלה מכל צעצוע, ספר ומוצר שנמכר באתר שלהם."
    }
  },
  {
    "ticker": "NVDA",
    "name": "NVIDIA (Graphics Chips)",
    "category": "tech",
    "emoji": "⚡",
    "domain": "",
    "color": "#76B900",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Super-powerful computer chips that make video games look hyper-realistic and power AI robots.",
      "he": "שבבי מחשב חזקים שגורמים למשחקים להיראות אמיתיים ומפעילים רובוטי AI."
    },
    "howTheyMakeMoney": {
      "en": "Selling expensive graphics cards to gamers and tech companies.",
      "he": "מכירת כרטיסי מסך מתקדמים לגיימרים ולחברות טכנולוגיה."
    }
  },
  {
    "ticker": "AMD",
    "name": "AMD (Console Chips)",
    "category": "tech",
    "emoji": "💻",
    "domain": "",
    "color": "#ED1C24",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "The brains inside PlayStation 5 and Xbox consoles that make them fast.",
      "he": "השבבים המהירים שנמצאים בתוך קונסולות פלייסטיישן 5 ו-Xbox."
    },
    "howTheyMakeMoney": {
      "en": "Selling processors for game consoles, laptops, and PCs.",
      "he": "מכירת מעבדים לקונסולות משחקים, מחשבים ניידים ושרתים."
    }
  },
  {
    "ticker": "META",
    "name": "Meta (Instagram & VR)",
    "category": "tech",
    "emoji": "👓",
    "domain": "",
    "color": "#0668E1",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Instagram photo stories, WhatsApp messaging, and Meta Quest VR headsets.",
      "he": "אינסטגרם, הודעות וואטסאפ ומשקפי מציאות מדומה Meta Quest."
    },
    "howTheyMakeMoney": {
      "en": "Showing short ads while people browse Instagram stories.",
      "he": "הצגת מודעות בזמן שאנשים צופים בסטוריז וברילס."
    }
  },
  {
    "ticker": "NFLX",
    "name": "Netflix",
    "category": "tech",
    "emoji": "🍿",
    "domain": "",
    "color": "#E50914",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Where you watch cartoons, anime, Stranger Things, and family movies.",
      "he": "איפה שצופים בסרטים מצוירים, אנימה וסרטי משפחה בטלוויזיה."
    },
    "howTheyMakeMoney": {
      "en": "Families pay a monthly subscription fee to watch unlimited shows.",
      "he": "משפחות משלמות מנוי חודשי כדי לצפות בכל סרט וסדרה שרוצים."
    }
  },
  {
    "ticker": "SPOT",
    "name": "Spotify",
    "category": "tech",
    "emoji": "🎧",
    "domain": "",
    "color": "#1ED760",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "The green app with every song and playlist in the world ready to play.",
      "he": "האפליקציה הירוקה שמשמיעה כל שיר ופלייליסט שרוצים באופן מיידי."
    },
    "howTheyMakeMoney": {
      "en": "Monthly subscriptions for music without ads, plus podcast ads.",
      "he": "מנויים חודשיים להאזנה למוזיקה בלי פרסומות."
    }
  },
  {
    "ticker": "DUOL",
    "name": "Duolingo",
    "category": "tech",
    "emoji": "🦉",
    "domain": "",
    "color": "#58CC02",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "The green owl app that makes learning Spanish, French, or English like a game!",
      "he": "הינשוף הירוק שמלמד אנגלית ושפות אחרות בצורה של משחק עם שלבים וניקוד!"
    },
    "howTheyMakeMoney": {
      "en": "Selling Super Duolingo subscriptions for unlimited hearts.",
      "he": "מכירת מנויי Super Duolingo לתרגול בלי לאבד לבבות."
    }
  },
  {
    "ticker": "MCD",
    "name": "McDonald's",
    "category": "treats",
    "emoji": "🍟",
    "domain": "",
    "color": "#FFBC0D",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Happy Meals with surprise toys, crispy French fries, and McFlurry ice cream.",
      "he": "ארוחות ילדים עם צעצוע הפתעה, צ׳יפס פריך וגלידת מקפלורי."
    },
    "howTheyMakeMoney": {
      "en": "Selling millions of burgers and fries every day around the world.",
      "he": "מכירת מיליוני המבורגרים וצ׳יפס בכל יום בעולם."
    }
  },
  {
    "ticker": "KO",
    "name": "Coca-Cola",
    "category": "treats",
    "emoji": "🥤",
    "domain": "",
    "color": "#F40009",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Bottles of cold Coke, Sprite, and fruity Fanta sodas in 200 countries.",
      "he": "בקבוקי קוקה-קולה, ספרייט ופאנטה צוננים בכ-200 מדינות."
    },
    "howTheyMakeMoney": {
      "en": "Selling soda bottles and cans to restaurants, cinemas, and stores.",
      "he": "מכירת פחיות ובקבוקי שתייה למסעדות, קולנוע וסופרמרקטים."
    }
  },
  {
    "ticker": "PEP",
    "name": "Pepsi & Doritos",
    "category": "treats",
    "emoji": "🥨",
    "domain": "",
    "color": "#004B93",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Crunchy Doritos nacho chips, Cheetos puffs, Lay’s chips, and Pepsi drinks.",
      "he": "חטיפי דוריטוס פריכים, צ׳יטוס גבינה, צ׳יפס תפוחי אדמה ופפסי."
    },
    "howTheyMakeMoney": {
      "en": "Selling millions of snack bags in school cafeterias and grocery stores.",
      "he": "מכירת שקיות חטיפים ושתייה בקיוסקים ובסופרים."
    }
  },
  {
    "ticker": "SBUX",
    "name": "Starbucks",
    "category": "treats",
    "emoji": "☕",
    "domain": "",
    "color": "#00704A",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Sweet Frappuccinos, pink strawberry drinks, cake pops, and hot chocolate.",
      "he": "משקאות פרפוצ׳ינו מתוקים, עוגות קייק-פופ על מקל ושוקו חם."
    },
    "howTheyMakeMoney": {
      "en": "Serving coffees, cold sweet drinks, and baked treats every morning.",
      "he": "מכירת כוסות קפה, משקאות קרים ומאפים טעימים."
    }
  },
  {
    "ticker": "HSY",
    "name": "Hershey's Chocolate",
    "category": "treats",
    "emoji": "🍫",
    "domain": "",
    "color": "#652D13",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Chocolate bars, Reese’s peanut butter cups, and chocolate Kisses.",
      "he": "חטיפי שוקולד הרשי, ריזס (חמאת בוטנים ושוקולד) וסוכריות קיסס."
    },
    "howTheyMakeMoney": {
      "en": "Giant candy sales during Halloween trick-or-treating and movie nights.",
      "he": "מכירות ענק של ממתקים בחגים, ימי הולדת ובקולנוע."
    }
  },
  {
    "ticker": "DPZ",
    "name": "Domino's Pizza",
    "category": "treats",
    "emoji": "🍕",
    "domain": "",
    "color": "#006491",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Hot cheesy pizza boxes delivered fast with garlic bread and lava cakes.",
      "he": "מגשי פיצה חמים עם גבינה נמתחת שמגיעים מהר עם לחם שום ועוגת שוקולד."
    },
    "howTheyMakeMoney": {
      "en": "Delivering millions of hot pizzas right to families for dinner.",
      "he": "משלוחים של מיליוני מגשי פיצה חמים לארוחות ערב משפחתיות."
    }
  },
  {
    "ticker": "YUM",
    "name": "Taco Bell & KFC",
    "category": "treats",
    "emoji": "🌮",
    "domain": "",
    "color": "#D41221",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Crunchy tacos from Taco Bell and crispy fried chicken from KFC.",
      "he": "טאקו פריך מטאקו בל ועוף מטוגן וקריספי מרשת KFC."
    },
    "howTheyMakeMoney": {
      "en": "Serving fast food in 55,000 restaurants all over the planet.",
      "he": "מכירת ארוחות מהירות בעשרות אלפי סניפים בעולם."
    }
  },
  {
    "ticker": "MDLZ",
    "name": "Oreo & Sour Patch",
    "category": "treats",
    "emoji": "🍪",
    "domain": "",
    "color": "#4B286D",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Oreo cookies (twist, lick, dunk!) and Sour Patch Kids gummy candy.",
      "he": "עוגיות אוראו (לסובב, ללקק, לטבול בחלב!) וסוכריות גומי Sour Patch."
    },
    "howTheyMakeMoney": {
      "en": "Selling cookie packs and candy bags in every supermarket.",
      "he": "מכירת חבילות עוגיות וממתקים בכל סופרמרקט."
    }
  },
  {
    "ticker": "CMG",
    "name": "Chipotle",
    "category": "treats",
    "emoji": "🌯",
    "domain": "",
    "color": "#451400",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Giant burritos, rice bowls, and crunchy chips with fresh guacamole.",
      "he": "בוריטו ענק, קערות אורז עם בשר וצ׳יפס פריך עם גוואקמולי."
    },
    "howTheyMakeMoney": {
      "en": "Making fresh Mexican burritos and tacos for hungry lunch crowds.",
      "he": "הגשת ארוחות בוריטו וטאקו טריות וטעימות."
    }
  },
  {
    "ticker": "NKE",
    "name": "Nike",
    "category": "fashion",
    "emoji": "👟",
    "domain": "",
    "color": "#111111",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Air Jordan basketball sneakers, soccer cleats, and sports hoodies with the swoosh.",
      "he": "נעלי כדורסל אייר ג׳ורדן, נעלי פקקים לכדורגל וחולצות עם סמל ה-V."
    },
    "howTheyMakeMoney": {
      "en": "Selling millions of cool sneakers and sports clothes.",
      "he": "מכירת מיליוני נעלי ספורט ובגדים אופנתיים."
    }
  },
  {
    "ticker": "CROX",
    "name": "Crocs",
    "category": "fashion",
    "emoji": "🩴",
    "domain": "",
    "color": "#159B37",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Squishy foam clogs that you decorate with snap-in Jibbitz charms!",
      "he": "נעלי קבקבים נוחות וצבעוניות שמקשטים עם קישוטי ג׳יביטס קטנים!"
    },
    "howTheyMakeMoney": {
      "en": "Selling colorful foam shoes and collectible charm pins.",
      "he": "מכירת נעלי קרוקס וסיכות קישוט מדליקות."
    }
  },
  {
    "ticker": "ADDYY",
    "name": "Adidas",
    "category": "fashion",
    "emoji": "⚽",
    "domain": "",
    "color": "#000000",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Three-stripe sneakers, World Cup soccer balls, and tracksuits.",
      "he": "נעלי שלושת הפסים, כדורי רגל רשמיים וחליפות ספורט."
    },
    "howTheyMakeMoney": {
      "en": "Selling soccer shoes, sneakers, and sports jerseys.",
      "he": "מכירת נעלי כדורגל, נעלי ספורט וחולצות של קבוצות."
    }
  },
  {
    "ticker": "LULU",
    "name": "Lululemon",
    "category": "fashion",
    "emoji": "🧘",
    "domain": "",
    "color": "#D31334",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Everywhere belt bags, soft sports leggings, and comfy hoodies.",
      "he": "תיקי פאוץ׳ פופולריים, טייצים רכים ובגדי ספורט נעימים."
    },
    "howTheyMakeMoney": {
      "en": "Selling premium athletic workout clothes and bags.",
      "he": "מכירת בגדי אימון ותיקים אופנתיים באיכות גבוהה."
    }
  },
  {
    "ticker": "BIRK",
    "name": "Birkenstock",
    "category": "fashion",
    "emoji": "🩴",
    "domain": "birkenstock.com",
    "color": "#002B49",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Iconic cork-sole sandals and clogs worn worldwide.",
      "he": "סנדלי השעם וכפכפי הבוסטון המפורסמים שננעלים בכל העולם."
    },
    "howTheyMakeMoney": {
      "en": "Designing and selling durable footwear and sandals globally.",
      "he": "עיצוב ומכירת נעליים וסנדלים איכותיים ברחבי העולם."
    }
  },
  {
    "ticker": "ONON",
    "name": "On Running",
    "category": "fashion",
    "emoji": "☁️",
    "domain": "",
    "color": "#000000",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Running shoes with hollow cloud soles that bounce like trampolines.",
      "he": "נעלי ריצה עם סוליית עננים מיוחדת שמרגישה כמו קפיצה על טרמפולינה."
    },
    "howTheyMakeMoney": {
      "en": "Selling super-popular lightweight running shoes.",
      "he": "מכירת נעלי ריצה קלות וסופר-מבוקשות."
    }
  },
  {
    "ticker": "DECK",
    "name": "Ugg Boots & Hoka",
    "category": "fashion",
    "emoji": "🥾",
    "domain": "",
    "color": "#8A6849",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Fluffy warm winter Ugg boots and colorful thick-soled Hoka running shoes.",
      "he": "מגפי חורף פרוותיים של Ugg ונעלי ספורט עבות וצבעוניות של Hoka."
    },
    "howTheyMakeMoney": {
      "en": "Selling warm winter boots and famous cushion running sneakers.",
      "he": "מכירת מגפי חורף חמימים ונעלי ריצה עם כריות נוחות."
    }
  },
  {
    "ticker": "UAA",
    "name": "Under Armour",
    "category": "fashion",
    "emoji": "🎽",
    "domain": "",
    "color": "#1D1D1D",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Cool sports shirts that keep you dry during basketball and soccer games.",
      "he": "חולצות ספורט מנדפות זיעה ונעלי כדורסל של סטף קרי."
    },
    "howTheyMakeMoney": {
      "en": "Selling basketball shoes and sweat-wicking shirts.",
      "he": "מכירת ביגוד ספורט לאימונים ונעלי כדורסל."
    }
  },
  {
    "ticker": "DKS",
    "name": "Dick's Sporting Goods",
    "category": "fashion",
    "emoji": "⚾",
    "domain": "",
    "color": "#00543D",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "The huge sports store for baseball bats, soccer balls, and camping tents.",
      "he": "חנות ענקית לציוד ספורט: כדורי רגל, כפפות בייסבול ואוהלים."
    },
    "howTheyMakeMoney": {
      "en": "Selling all kinds of sports gear and balls in giant stores.",
      "he": "מכירת ציוד ספורט וכדורים בחנויות ענק."
    }
  },
  {
    "ticker": "DIS",
    "name": "Disney",
    "category": "movies",
    "emoji": "🏰",
    "domain": "",
    "color": "#113CCF",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Disneyland theme parks, Elsa from Frozen, Marvel Avengers, and Star Wars.",
      "he": "פארקי דיסנילנד, אלזה מפרוזן, גיבורי מארוול (ספיידרמן והנוקמים) ומלחמת הכוכבים."
    },
    "howTheyMakeMoney": {
      "en": "Theme park tickets, Disney+ movies, and Disney princess toys.",
      "he": "כרטיסים לרכבות הרים בפארק, סרטים ב-Disney+ ובובות של דמויות."
    }
  },
  {
    "ticker": "CMCSA",
    "name": "Universal Studios",
    "category": "movies",
    "emoji": "🎢",
    "domain": "",
    "color": "#F58220",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Universal Studios theme parks (Super Nintendo World & Minions movies).",
      "he": "פארקי יוניברסל סטודיוס (עולם סופר נינטנדו וסרטי המיניונים)."
    },
    "howTheyMakeMoney": {
      "en": "Rollercoaster theme park passes and Minions movie tickets.",
      "he": "כרטיסים לפארקי שעשועים וסרטי קולנוע מצוירים."
    }
  },
  {
    "ticker": "ROKU",
    "name": "Roku",
    "category": "movies",
    "emoji": "📺",
    "domain": "roku.com",
    "color": "#6C3C97",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Smart TV streaming sticks and operating system for watching apps on TV.",
      "he": "מערכת הסטרימינג והממירים החכמים לצפייה באפליקציות בטלוויזיה."
    },
    "howTheyMakeMoney": {
      "en": "Selling streaming TV players and showing ads on The Roku Channel.",
      "he": "מכירת מכשירי סטרימינג והצגת פרסומות בערוצי הצפייה החינמיים."
    }
  },
  {
    "ticker": "PARA",
    "name": "Paramount (Nickelodeon)",
    "category": "movies",
    "emoji": "🧽",
    "domain": "",
    "color": "#006699",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "SpongeBob SquarePants, PAW Patrol pups, Ninja Turtles, and Sonic movies.",
      "he": "בובספוג מכנסמרובע, מפרץ ההרפתקאות, צבי הנינג׳ה וסרטי סוניק."
    },
    "howTheyMakeMoney": {
      "en": "TV channels, movie tickets, and cartoon character toys.",
      "he": "ערוצי טלוויזיה לילדים, סרטים וצעצועים של דמויות אהובות."
    }
  },
  {
    "ticker": "AMC",
    "name": "AMC Movie Theatres",
    "category": "movies",
    "emoji": "🍿",
    "domain": "",
    "color": "#C61017",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Giant movie cinema screens, comfy recliner chairs, and warm buttery popcorn.",
      "he": "מסכי קולנוע ענקיים, כורסאות מתכווננות ודליי פופקורן חם."
    },
    "howTheyMakeMoney": {
      "en": "Selling tickets for weekend movies, big popcorn buckets, and candy.",
      "he": "מכירת כרטיסים לסרטים בקולנוע, פופקורן וסוכריות."
    }
  },
  {
    "ticker": "BBW",
    "name": "Build-A-Bear",
    "category": "movies",
    "emoji": "🧸",
    "domain": "",
    "color": "#005596",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "The mall store where you stuff your own teddy bear and dress it in outfits!",
      "he": "החנות שבה ממלאים בובת דובי בעצמכם, שמים לה לב ומלבישים אותה!"
    },
    "howTheyMakeMoney": {
      "en": "Selling custom stuffed animals, tiny shoes, and birthday parties.",
      "he": "מכירת בובות פרווה בהתאמה אישית ובגדים קטנים."
    }
  },
  {
    "ticker": "SCHL",
    "name": "Scholastic Books",
    "category": "movies",
    "emoji": "📚",
    "domain": "",
    "color": "#E31B23",
    "volatility": "turtle",
    "kidDescription": {
      "en": "School book fairs, Dog Man comic books, and Captain Underpants.",
      "he": "ירידי ספרים בבתי ספר, ספרי איש הכלב (Dog Man) וקפטן תחתונים."
    },
    "howTheyMakeMoney": {
      "en": "Selling fun books and graphic novels at school fairs.",
      "he": "מכירת ספרי קריאה וקומיקסים אהובים לילדים."
    }
  },
  {
    "ticker": "FUN",
    "name": "Six Flags Rollercoasters",
    "category": "movies",
    "emoji": "🎢",
    "domain": "",
    "color": "#00843D",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Giant theme parks with loop-de-loop rollercoasters and tall water slides.",
      "he": "פארקי שעשועים ענקיים עם רכבות הרים שעושות לולאות באוויר ומגלשות מים."
    },
    "howTheyMakeMoney": {
      "en": "Summer theme park tickets, fast-passes, and cotton candy.",
      "he": "כרטיסים לפארק שעשועים, תור מהיר וצמר גפן מתוק."
    }
  },
  {
    "ticker": "LYV",
    "name": "Live Nation Concerts",
    "category": "movies",
    "emoji": "🎤",
    "domain": "",
    "color": "#E01932",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Huge stadium music tours, pop star concerts, and festivals.",
      "he": "הופעות ענק באצטדיונים של זמרי פופ וכוכבי מוזיקה."
    },
    "howTheyMakeMoney": {
      "en": "Selling concert tickets and artist t-shirts.",
      "he": "מכירת כרטיסים להופעות וחולצות מרצ׳נדייז."
    }
  },
  {
    "ticker": "TSLA",
    "name": "Tesla",
    "category": "cars",
    "emoji": "⚡",
    "domain": "",
    "color": "#CC0000",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Electric cars with tablet screens, the Cybertruck, and self-driving tech.",
      "he": "מכוניות חשמליות מהירות, הסייברטראק העתידני ומסכי ענק ברכב."
    },
    "howTheyMakeMoney": {
      "en": "Selling electric cars and fast battery superchargers.",
      "he": "מכירת מכוניות חשמליות ועמדות טעינה מהירות."
    }
  },
  {
    "ticker": "UBER",
    "name": "Uber",
    "category": "cars",
    "emoji": "🚗",
    "domain": "",
    "color": "#000000",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Tap your phone and a car arrives to take you anywhere or brings you dinner!",
      "he": "לוחצים בטלפון ורכב מגיע לקחת אותך או להביא לך ארוחת ערב!"
    },
    "howTheyMakeMoney": {
      "en": "Taking a fee on every taxi ride and food delivery.",
      "he": "גביית עמלה מכל נסיעה ומכל משלוח אוכל שמגיע הביתה."
    }
  },
  {
    "ticker": "F",
    "name": "Ford Trucks",
    "category": "cars",
    "emoji": "🛻",
    "domain": "",
    "color": "#003478",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Giant pickup trucks (F-150) and fast Mustang sports cars.",
      "he": "טנדרים חזקים של פורד ומכוניות ספורט מוסטנג מהירות."
    },
    "howTheyMakeMoney": {
      "en": "Selling pickup trucks and family SUVs.",
      "he": "מכירת רכבי שטח, טנדרים ומכוניות משפחתיות."
    }
  },
  {
    "ticker": "ABNB",
    "name": "Airbnb Vacations",
    "category": "stores",
    "emoji": "🏡",
    "domain": "",
    "color": "#FF5A5F",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Where families book treehouses, beach cabins, and villas with pools for vacation.",
      "he": "איפה שמשפחות מזמינות וילות עם בריכה, בתי עץ ודירות נופש לחופשה."
    },
    "howTheyMakeMoney": {
      "en": "Taking a fee every time a family books a holiday home.",
      "he": "גביית עמלה בכל פעם שמשפחה מזמינה דירת נופש."
    }
  },
  {
    "ticker": "WMT",
    "name": "Walmart",
    "category": "stores",
    "emoji": "🛒",
    "domain": "",
    "color": "#0071CE",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Huge superstores filled with toys, bikes, video games, and snacks.",
      "he": "חנויות ענק עם מעברי צעצועים, אופניים, משחקים וחטיפים."
    },
    "howTheyMakeMoney": {
      "en": "Selling millions of items every day to families at low prices.",
      "he": "מכירת אינספור מוצרים בכל יום במחירים משתלמים."
    }
  },
  {
    "ticker": "TGT",
    "name": "Target",
    "category": "stores",
    "emoji": "🎯",
    "domain": "",
    "color": "#CC0000",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "The red bullseye store with fun toy aisles and the friendly bullseye dog mascot.",
      "he": "חנות המטרה האדומה עם צעצועים מדליקים, בגדים ודמות הכלב החמוד."
    },
    "howTheyMakeMoney": {
      "en": "Selling games, clothes, and snacks in bright, fun stores.",
      "he": "מכירת משחקים, אופנה וממתקים בחנויות מעוצבות."
    }
  },
  {
    "ticker": "COST",
    "name": "Costco",
    "category": "stores",
    "emoji": "🏷️",
    "domain": "",
    "color": "#005DAA",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Giant warehouse store with gigantic boxes of snacks, 8-foot teddy bears, and hotdogs!",
      "he": "מחסן ענק עם חבילות חטיפים ענקיות, דובי ענק בגובה 2 מטרים ונקניקייה בלחמנייה!"
    },
    "howTheyMakeMoney": {
      "en": "Families pay a yearly membership card fee to shop there.",
      "he": "משפחות משלמות דמי מנוי שנתיים לכרטיס חבר כדי לקנות שם."
    }
  },
  {
    "ticker": "SPY",
    "name": "S&P 500 (Top 500 Basket)",
    "category": "etfs",
    "emoji": "🇺🇸",
    "domain": "",
    "color": "#002868",
    "volatility": "turtle",
    "kidDescription": {
      "en": "A big magic basket! 1 slice gives you a tiny piece of the 500 biggest companies in America.",
      "he": "סל קסם ענק! חלק אחד נותן לך בעלות זעירה ב-500 החברות הגדולות ביותר באמריקה יחד."
    },
    "howTheyMakeMoney": {
      "en": "As the 500 biggest companies grow and make profit, the whole basket goes up!",
      "he": "ככל שכל 500 החברות הגדולות צומחות ומרוויחות, כל הסל הזה עולה ביחד!"
    }
  },
  {
    "ticker": "QQQ",
    "name": "Tech 100 Basket",
    "category": "etfs",
    "emoji": "🤖",
    "domain": "",
    "color": "#003366",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "The top 100 technology companies bundled into 1 share: Apple, Google, Nvidia, Tesla, and Microsoft.",
      "he": "100 חברות הטכנולוגיה המובילות בארה״ב ארוזות בחלק אחד: אפל, גוגל, אנבידיה וטסלה."
    },
    "howTheyMakeMoney": {
      "en": "Grows as computers, artificial intelligence, and video games boom.",
      "he": "עולה ככל שמחשבים, בינה מלאכותית וגאדג׳טים מתפתחים."
    }
  },
  {
    "ticker": "VT",
    "name": "Total Planet Earth Basket",
    "category": "etfs",
    "emoji": "🌍",
    "domain": "",
    "color": "#8A1538",
    "volatility": "turtle",
    "kidDescription": {
      "en": "Own a slice of 9,000 companies across the entire world!",
      "he": "סל כדור הארץ! מעניק לך בעלות זעירה ב-9,000 חברות מכל היבשות."
    },
    "howTheyMakeMoney": {
      "en": "Grows as the whole planet’s economy expands over the years.",
      "he": "צומח ככל שכלכלת העולם והמסחר מתפתחים לאורך השנים."
    }
  },
  {
    "ticker": "HERO",
    "name": "Video Games Basket",
    "category": "etfs",
    "emoji": "👾",
    "domain": "",
    "color": "#6C5CE7",
    "volatility": "dolphin",
    "kidDescription": {
      "en": "Nintendo, EA, Roblox, and PlayStation bundled into 1 gamer share.",
      "he": "סל הגיימינג! מאגד את נינטנדו, EA, רובלוקס וסוני תחת חלק אחד."
    },
    "howTheyMakeMoney": {
      "en": "Grows as millions of gamers buy new games and skins.",
      "he": "עולה ככל שמיליוני גיימרים בעולם קונים משחקים, סקינים וקונסולות."
    }
  },
  {
    "ticker": "BOTZ",
    "name": "Robots & AI Basket",
    "category": "etfs",
    "emoji": "🤖",
    "domain": "",
    "color": "#0984E3",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Companies building robot arms for factories and artificial intelligence brains.",
      "he": "חברות שמייצרות זרועות רובוטיות למפעלים ורובוטים חכמים עם AI."
    },
    "howTheyMakeMoney": {
      "en": "Selling advanced robots to hospitals and self-driving car makers.",
      "he": "מכירת רובוטים לבתי חולים, מפעלים ומערכות תחבורה."
    }
  },
  {
    "ticker": "VIG",
    "name": "Pocket Money Bonus Basket",
    "category": "etfs",
    "emoji": "🎁",
    "domain": "",
    "color": "#8A1538",
    "volatility": "turtle",
    "kidDescription": {
      "en": "A basket of reliable companies that pay you cash bonuses every few months.",
      "he": "סל של חברות סופר-יציבות שמחלקות לך בונוס כספי במזומן כל כמה חודשים."
    },
    "howTheyMakeMoney": {
      "en": "Returning steady cash directly to shareholders.",
      "he": "חלוקת רווחי מזומן קבועים למשקיעים."
    }
  },
  {
    "ticker": "ICLN",
    "name": "Clean Green Energy Basket",
    "category": "etfs",
    "emoji": "🌱",
    "domain": "",
    "color": "#00A859",
    "volatility": "cheetah",
    "kidDescription": {
      "en": "Giant wind turbines, rooftop solar panels, and clean green electricity.",
      "he": "טורבינות רוח ענקיות, לוחות סולאריים וחשמל ירוק ונקי שלא מזהם."
    },
    "howTheyMakeMoney": {
      "en": "Selling clean solar and wind electricity to power cities.",
      "he": "אספקת חשמל נקי מאנרגיית השמש והרוח."
    }
  },
  {
    "ticker": "DIA",
    "name": "Historic 30 Titans Basket",
    "category": "etfs",
    "emoji": "🏛️",
    "domain": "",
    "color": "#1E3A8A",
    "volatility": "turtle",
    "kidDescription": {
      "en": "30 of the most famous, iconic companies that have been around for over 100 years.",
      "he": "30 מהחברות הוותיקות והמוכרות בעולם שפועלות בהצלחה כבר מעל 100 שנה."
    },
    "howTheyMakeMoney": {
      "en": "Producing steady everyday profits year after year.",
      "he": "רווחים יציבים וקבועים בכל שנה ושנה."
    }
  }
];
