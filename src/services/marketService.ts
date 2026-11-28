import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { StockInfo, VolatilityRating } from '../types';
import { STOCK_CATALOG } from '../data/stockCatalog';

export interface ChartPoint {
  timeLabel: string;
  price: number;
}

interface FirestoreStockDoc {
  ticker?: string;
  category?: string;
  currentPrice?: number;
  previousClose?: number;
  dailyChange?: number;
  dailyChangePercent?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  peRatio?: number;
  dividendYield?: number;
  weeklyGrowthPercent?: number;
  monthlyGrowthPercent?: number;
  threeMonthGrowthPercent?: number;
  sixMonthGrowthPercent?: number;
  yearlyGrowthPercent?: number;
  ytdGrowthPercent?: number;
  history1M?: Array<{ d: string; p: number }>;
  volatility?: VolatilityRating;
  updatedAt?: string;
}

interface CachedStockEntry extends FirestoreStockDoc {
  fetchedAt: number;
}

const STOCKS_CACHE_KEY = 'kidstock_stocks_firestore_cache_v2';
const CACHE_TTL_MS = 5 * 60 * 1000;

class MarketService {
  private stocks: Map<string, StockInfo> = new Map();
  private subscribers: Array<(stocks: StockInfo[]) => void> = [];
  private cache: Record<string, CachedStockEntry> = {};
  private inFlightCategories: Map<string, Promise<void>> = new Map();
  private inFlightTickers: Map<string, Promise<void>> = new Map();

  constructor() {
    this.loadCache();
    STOCK_CATALOG.forEach((entry) => {
      const cached = this.cache[entry.ticker];
      const price = cached?.currentPrice || 0;
      const prevClose = cached?.previousClose || 0;

      this.stocks.set(entry.ticker, {
        ticker: entry.ticker,
        name: entry.name,
        category: entry.category,
        emoji: entry.emoji,
        domain: entry.domain,
        color: entry.color,
        currentPrice: price,
        previousClose: prevClose,
        dailyChange: cached?.dailyChange ?? 0,
        dailyChangePercent: cached?.dailyChangePercent ?? 0,
        marketCap: 0,
        marketCapCategory: 'giant',
        peRatio: cached?.peRatio ?? 0,
        dividendYield: cached?.dividendYield ?? 0,
        volatility: cached?.volatility ?? entry.volatility,
        sparkline: price > 0 ? [prevClose || price, price] : [],
        kidDescription: entry.kidDescription,
        howTheyMakeMoney: entry.howTheyMakeMoney,
        fiftyTwoWeekHigh: cached?.fiftyTwoWeekHigh ?? 0,
        fiftyTwoWeekLow: cached?.fiftyTwoWeekLow ?? 0,
        weeklyGrowthPercent: cached?.weeklyGrowthPercent,
        monthlyGrowthPercent: cached?.monthlyGrowthPercent,
        threeMonthGrowthPercent: cached?.threeMonthGrowthPercent,
        sixMonthGrowthPercent: cached?.sixMonthGrowthPercent,
        yearlyGrowthPercent: cached?.yearlyGrowthPercent,
        ytdGrowthPercent: cached?.ytdGrowthPercent,
        history1M: cached?.history1M,
        isLiveQuote: Boolean(cached?.currentPrice && cached.currentPrice > 0),
      });
    });
  }

  private loadCache(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(STOCKS_CACHE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, CachedStockEntry>;
      if (parsed && typeof parsed === 'object') {
        this.cache = parsed;
      }
    } catch {
      // Ignore corrupt cache
    }
  }

  private saveCache(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STOCKS_CACHE_KEY, JSON.stringify(this.cache));
    } catch {
      // Ignore storage quota errors
    }
  }

  private notify(): void {
    const all = this.getAllStocks();
    this.subscribers.forEach((cb) => cb(all));
  }

  private applyRemoteDoc(ticker: string, data: FirestoreStockDoc): boolean {
    const sym = ticker.toUpperCase();
    const existing = this.stocks.get(sym);
    if (!existing || !data.currentPrice || data.currentPrice <= 0) return false;

    const currentPrice = Number(data.currentPrice.toFixed(2));
    const previousClose = Number((data.previousClose ?? currentPrice).toFixed(2));
    const dailyChange = Number((data.dailyChange ?? currentPrice - previousClose).toFixed(2));
    const dailyChangePercent = Number(
      (data.dailyChangePercent ?? (previousClose > 0 ? (dailyChange / previousClose) * 100 : 0)).toFixed(2)
    );

    this.cache[sym] = {
      ...data,
      ticker: sym,
      currentPrice,
      previousClose,
      dailyChange,
      dailyChangePercent,
      fetchedAt: Date.now(),
    };

    this.stocks.set(sym, {
      ...existing,
      currentPrice,
      previousClose,
      dailyChange,
      dailyChangePercent,
      fiftyTwoWeekHigh: data.fiftyTwoWeekHigh ?? existing.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: data.fiftyTwoWeekLow ?? existing.fiftyTwoWeekLow,
      peRatio: data.peRatio ?? existing.peRatio,
      dividendYield: data.dividendYield ?? existing.dividendYield,
      weeklyGrowthPercent: data.weeklyGrowthPercent ?? existing.weeklyGrowthPercent,
      monthlyGrowthPercent: data.monthlyGrowthPercent ?? existing.monthlyGrowthPercent,
      threeMonthGrowthPercent: data.threeMonthGrowthPercent ?? existing.threeMonthGrowthPercent,
      sixMonthGrowthPercent: data.sixMonthGrowthPercent ?? existing.sixMonthGrowthPercent,
      yearlyGrowthPercent: data.yearlyGrowthPercent ?? existing.yearlyGrowthPercent,
      ytdGrowthPercent: data.ytdGrowthPercent ?? existing.ytdGrowthPercent,
      history1M: data.history1M ?? existing.history1M,
      volatility: data.volatility ?? existing.volatility,
      sparkline: [previousClose, currentPrice],
      isLiveQuote: true,
    });
    return true;
  }

  public setTestQuote(ticker: string, price: number): void {
    const sym = ticker.toUpperCase();
    const existing = this.stocks.get(sym);
    if (!existing) return;
    this.stocks.set(sym, {
      ...existing,
      currentPrice: price,
      previousClose: price,
      dailyChange: 0,
      dailyChangePercent: 0,
      isLiveQuote: true,
    });
  }

  public getAllStocks(): StockInfo[] {
    return Array.from(this.stocks.values());
  }

  public getStock(ticker: string): StockInfo | undefined {
    return this.stocks.get(ticker.toUpperCase());
  }

  public searchStocks(queryStr: string, category?: string): StockInfo[] {
    const q = queryStr.trim().toLowerCase();
    return this.getAllStocks().filter((stock) => {
      const matchesCategory = !category || category === 'all' || stock.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        stock.ticker.toLowerCase().includes(q) ||
        stock.name.toLowerCase().includes(q) ||
        stock.kidDescription.en.toLowerCase().includes(q) ||
        stock.kidDescription.he.toLowerCase().includes(q)
      );
    });
  }

  public getStocksByCategory(category: string): StockInfo[] {
    return this.getAllStocks().filter((s) => s.category === category);
  }

  public subscribe(callback: (stocks: StockInfo[]) => void): () => void {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter((cb) => cb !== callback);
    };
  }

  /**
   * Targeted Firestore query: loads only stocks in the active category.
   */
  public async refreshCategory(category: string): Promise<void> {
    if (!isFirebaseConfigured() || !db) return;

    const categoryStocks = this.getStocksByCategory(category);
    const allFresh =
      categoryStocks.length > 0 &&
      categoryStocks.every((s) => {
        const c = this.cache[s.ticker];
        return c && Date.now() - c.fetchedAt < CACHE_TTL_MS;
      });
    if (allFresh) return;

    const existing = this.inFlightCategories.get(category);
    if (existing) return existing;

    const task = (async () => {
      try {
        const q = query(collection(db, 'stocks'), where('category', '==', category));
        const snap = await getDocs(q);
        let changed = false;
        snap.docs.forEach((d) => {
          if (this.applyRemoteDoc(d.id, d.data() as FirestoreStockDoc)) {
            changed = true;
          }
        });
        if (changed) {
          this.saveCache();
          this.notify();
        }
      } catch (err) {
        console.warn(`Failed to load Firestore stocks for category ${category}:`, err);
      } finally {
        this.inFlightCategories.delete(category);
      }
    })();

    this.inFlightCategories.set(category, task);
    return task;
  }

  /**
   * Targeted Firestore query: loads only the specific tickers requested (e.g. owned holdings).
   */
  public async refreshTickers(tickers: string[]): Promise<void> {
    if (!isFirebaseConfigured() || !db) return;

    const stale = Array.from(new Set(tickers.map((t) => t.toUpperCase()))).filter((sym) => {
      const c = this.cache[sym];
      return !c || !c.history1M || Date.now() - c.fetchedAt >= CACHE_TTL_MS;
    });
    if (stale.length === 0) return;

    // Firestore `in` query supports up to 30 document IDs per batch
    for (let i = 0; i < stale.length; i += 30) {
      const chunk = stale.slice(i, i + 30);
      try {
        const q = query(collection(db, 'stocks'), where(documentId(), 'in', chunk));
        const snap = await getDocs(q);
        let changed = false;
        snap.docs.forEach((d) => {
          if (this.applyRemoteDoc(d.id, d.data() as FirestoreStockDoc)) {
            changed = true;
          }
        });
        if (changed) {
          this.saveCache();
          this.notify();
        }
      } catch (err) {
        console.warn('Failed to load Firestore tickers batch:', err);
      }
    }
  }

  /**
   * Targeted Firestore single-document read for the opened stock modal.
   */
  public async fetchStockDetails(ticker: string): Promise<void> {
    if (!isFirebaseConfigured() || !db) return;

    const sym = ticker.toUpperCase();
    const c = this.cache[sym];
    if (c && c.history1M && Date.now() - c.fetchedAt < CACHE_TTL_MS) return;

    const existing = this.inFlightTickers.get(sym);
    if (existing) return existing;

    const task = (async () => {
      try {
        const snap = await getDoc(doc(db, 'stocks', sym));
        if (snap.exists() && this.applyRemoteDoc(snap.id, snap.data() as FirestoreStockDoc)) {
          this.saveCache();
          this.notify();
        }
      } catch (err) {
        console.warn(`Failed to load Firestore stock ${sym}:`, err);
      } finally {
        this.inFlightTickers.delete(sym);
      }
    })();

    this.inFlightTickers.set(sym, task);
    return task;
  }

  public getChartData(ticker: string, timeframe: '1D' | '1W' | '1M' | '1Y' | '5Y'): ChartPoint[] {
    const stock = this.getStock(ticker);
    if (!stock) return [];

    const basePrice = stock.currentPrice;
    const points: ChartPoint[] = [];

    switch (timeframe) {
      case '1D': {
        const times = [
          '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
          '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM',
          '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM',
        ];
        let curr = stock.previousClose;
        times.forEach((time, i) => {
          if (i === times.length - 1) {
            points.push({ timeLabel: time, price: basePrice });
          } else {
            const shift = Math.sin(i * 0.8) * curr * 0.004;
            curr = Math.max(0.5, curr + shift);
            points.push({ timeLabel: time, price: Number(curr.toFixed(2)) });
          }
        });
        return points;
      }

      case '1W': {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        const start = basePrice / (1 + (stock.weeklyGrowthPercent ?? stock.dailyChangePercent) / 100);
        days.forEach((day, i) => {
          const p = i === days.length - 1 ? basePrice : start + ((basePrice - start) * i) / (days.length - 1);
          points.push({ timeLabel: day, price: Number(p.toFixed(2)) });
        });
        return points;
      }

      case '1M': {
        const count = 12;
        const start = basePrice / (1 + (stock.monthlyGrowthPercent ?? 3) / 100);
        for (let i = 0; i < count; i++) {
          const p = i === count - 1 ? basePrice : start + ((basePrice - start) * i) / (count - 1);
          points.push({ timeLabel: `Day ${i * 2 + 1}`, price: Number(p.toFixed(2)) });
        }
        return points;
      }

      case '1Y': {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const start = stock.fiftyTwoWeekLow + (stock.fiftyTwoWeekHigh - stock.fiftyTwoWeekLow) * 0.3;
        months.forEach((m, i) => {
          const p = i === months.length - 1 ? basePrice : start + ((basePrice - start) * i) / (months.length - 1);
          points.push({ timeLabel: m, price: Number(p.toFixed(2)) });
        });
        return points;
      }

      case '5Y': {
        const years = ['2022', '2023', '2024', '2025', '2026'];
        let curr = basePrice * 0.55;
        years.forEach((yr, i) => {
          if (i === years.length - 1) {
            points.push({ timeLabel: yr, price: basePrice });
          } else {
            curr = curr * 1.15;
            points.push({ timeLabel: yr, price: Number(curr.toFixed(2)) });
          }
        });
        return points;
      }
    }
  }
}

export const marketService = new MarketService();
