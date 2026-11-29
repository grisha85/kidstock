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
  quoteTimestamp?: number;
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

/**
 * Returns true only if the regular US stock market session (NYSE/Nasdaq, 09:30 ET Mon-Fri)
 * has opened on today's New York calendar date AND (when quoteTimestampSec is provided)
 * the latest trade quote is from today's New York date (handling US market holidays).
 */
export function hasUsMarketOpenedToday(
  quoteTimestampSec?: number,
  now: Date = new Date()
): boolean {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
  if (parts.weekday === 'Sat' || parts.weekday === 'Sun') {
    return false;
  }

  const hour = Number(parts.hour) % 24;
  const minute = Number(parts.minute);
  if (hour * 60 + minute < 9 * 60 + 30) {
    return false;
  }

  if (typeof quoteTimestampSec === 'number' && quoteTimestampSec > 0) {
    const qParts = Object.fromEntries(
      fmt.formatToParts(new Date(quoteTimestampSec * 1000)).map((p) => [p.type, p.value])
    );
    const todayKey = `${parts.year}-${parts.month}-${parts.day}`;
    const quoteKey = `${qParts.year}-${qParts.month}-${qParts.day}`;
    if (todayKey !== quoteKey) {
      return false;
    }
  }

  return true;
}

class MarketService {
  private stocks: Map<string, StockInfo> = new Map();
  private subscribers: Array<(stocks: StockInfo[]) => void> = [];
  private inFlightCategories: Map<string, Promise<void>> = new Map();
  private inFlightTickers: Map<string, Promise<void>> = new Map();

  constructor() {
    STOCK_CATALOG.forEach((entry) => {
      this.stocks.set(entry.ticker, {
        ticker: entry.ticker,
        name: entry.name,
        category: entry.category,
        emoji: entry.emoji,
        domain: entry.domain,
        color: entry.color,
        currentPrice: 0,
        previousClose: 0,
        dailyChange: 0,
        dailyChangePercent: 0,
        marketCap: 0,
        marketCapCategory: 'giant',
        peRatio: 0,
        dividendYield: 0,
        volatility: entry.volatility,
        sparkline: [],
        kidDescription: entry.kidDescription,
        howTheyMakeMoney: entry.howTheyMakeMoney,
        fiftyTwoWeekHigh: 0,
        fiftyTwoWeekLow: 0,
        isLiveQuote: false,
      });
    });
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
    const marketActiveToday = hasUsMarketOpenedToday(data.quoteTimestamp);
    const previousClose = marketActiveToday
      ? Number((data.previousClose ?? currentPrice).toFixed(2))
      : currentPrice;
    const dailyChange = marketActiveToday
      ? Number((data.dailyChange ?? currentPrice - previousClose).toFixed(2))
      : 0;
    const dailyChangePercent = marketActiveToday
      ? Number(
          (
            data.dailyChangePercent ??
            (previousClose > 0 ? (dailyChange / previousClose) * 100 : 0)
          ).toFixed(2)
        )
      : 0;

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
   * Targeted Firestore query: loads only stocks in the active category (no cache).
   */
  public async refreshCategory(category: string): Promise<void> {
    if (!isFirebaseConfigured() || !db) return;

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
   * Targeted Firestore query: loads only the specific tickers requested (no cache).
   */
  public async refreshTickers(tickers: string[]): Promise<void> {
    if (!isFirebaseConfigured() || !db) return;

    const unique = Array.from(new Set(tickers.map((t) => t.toUpperCase())));
    if (unique.length === 0) return;

    for (let i = 0; i < unique.length; i += 30) {
      const chunk = unique.slice(i, i + 30);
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
          this.notify();
        }
      } catch (err) {
        console.warn('Failed to load Firestore tickers batch:', err);
      }
    }
  }

  /**
   * Targeted Firestore single-document read for the opened stock modal (no cache).
   */
  public async fetchStockDetails(ticker: string): Promise<void> {
    if (!isFirebaseConfigured() || !db) return;

    const sym = ticker.toUpperCase();
    const existing = this.inFlightTickers.get(sym);
    if (existing) return existing;

    const task = (async () => {
      try {
        const snap = await getDoc(doc(db, 'stocks', sym));
        if (snap.exists() && this.applyRemoteDoc(snap.id, snap.data() as FirestoreStockDoc)) {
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
    if (!stock || stock.currentPrice <= 0) return [];

    if (timeframe === '1M' && stock.history1M && stock.history1M.length >= 2) {
      return stock.history1M.map((pt) => ({ timeLabel: pt.d, price: pt.p }));
    }

    return [{ timeLabel: 'Today', price: stock.currentPrice }];
  }
}

export const marketService = new MarketService();
