import {
  FamilyData,
  ChildProfile,
  BuyLot,
  AggregatedHolding,
  TransactionRecord,
  AccountStatus,
  RecurringDepositConfig,
} from '../types';
import { marketService } from './marketService';
import { formatCurrency, setActiveCurrencySymbol } from '../utils/formatters';

export interface PortfolioChangeMeta {
  source?: 'local' | 'remote';
}

class PortfolioEngine {
  private data: FamilyData;
  private subscribers: Array<(data: FamilyData, meta?: PortfolioChangeMeta) => void> = [];
  private isParentAuthorized: boolean = false;

  constructor() {
    this.data = this.loadInitialData();
  }

  public setParentAuthorized(authorized: boolean) {
    this.isParentAuthorized = authorized;
  }

  public reset() {
    this.isParentAuthorized = false;
    this.saveData(this.loadInitialData(), { source: 'remote' });
  }

  private loadInitialData(): FamilyData {
    // Firestore is the source of truth; start with empty/default structure until onSnapshot hydrates
    return {
      profiles: [],
      buyLots: [],
      transactions: [],
      currencySymbol: '$',
      lastSync: new Date().toISOString(),
    };
  }


  private saveData(newData: FamilyData, meta: PortfolioChangeMeta = { source: 'local' }) {
    this.data = newData;
    setActiveCurrencySymbol(newData.currencySymbol || '$');
    this.notify(meta);
  }

  public getFamilyData(): FamilyData {
    return this.data;
  }

  public subscribe(callback: (data: FamilyData, meta?: PortfolioChangeMeta) => void): () => void {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter((cb) => cb !== callback);
    };
  }

  private notify(meta?: PortfolioChangeMeta) {
    this.subscribers.forEach((cb) => cb(this.data, meta));
  }

  // ================= PROFILE MANAGEMENT =================
  public getChild(childId: string): ChildProfile | undefined {
    return this.data.profiles.find((p) => p.id === childId);
  }

  public addChild(name: string, avatar: string, color: string, googleEmail?: string, startingCash: number = 0): ChildProfile {
    if (!this.isParentAuthorized) {
      throw new Error('Only parent broker can add child profiles');
    }
    const cleanName = name.trim();
    if (!cleanName) {
      throw new Error('Child name is required');
    }
    const cleanCash = Number.isFinite(startingCash) && startingCash >= 0 ? Number(startingCash.toFixed(2)) : 0;
    const newChild: ChildProfile = {
      id: `child_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: cleanName,
      avatar,
      color,
      googleEmail: googleEmail?.trim().toLowerCase(),
      cashBalance: cleanCash,
      totalDeposited: cleanCash,
      totalWithdrawn: 0,
      createdAt: new Date().toISOString(),
    };

    const updatedProfiles = [...this.data.profiles, newChild];
    const updatedTransactions = [...this.data.transactions];

    if (cleanCash > 0) {
      updatedTransactions.unshift({
        id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        timestamp: new Date().toISOString(),
        childId: newChild.id,
        type: 'DEPOSIT_CASH',
        totalAmount: cleanCash,
        postBalance: cleanCash,
        note: 'Starting cash deposit',
      });
    }

    this.saveData({
      ...this.data,
      profiles: updatedProfiles,
      transactions: updatedTransactions,
      lastSync: new Date().toISOString(),
    });

    return newChild;
  }

  public updateChild(childId: string, updates: Partial<ChildProfile>): boolean {
    if (!this.isParentAuthorized) return false;
    const updatedProfiles = this.data.profiles.map((p) =>
      p.id === childId ? { ...p, ...updates } : p
    );
    this.saveData({
      ...this.data,
      profiles: updatedProfiles,
      lastSync: new Date().toISOString(),
    });
    return true;
  }

  public deleteChild(childId: string): boolean {
    if (!this.isParentAuthorized) return false;
    if (!this.getChild(childId)) return false;
    this.saveData({
      ...this.data,
      profiles: this.data.profiles.filter((p) => p.id !== childId),
      buyLots: this.data.buyLots.filter((l) => l.childId !== childId),
      transactions: this.data.transactions.filter((tx) => tx.childId !== childId),
      lastSync: new Date().toISOString(),
    });
    return true;
  }

  // ================= CASH VAULT (DEPOSIT & WITHDRAW) =================
  public depositCash(childId: string, amount: number, note: string = 'Cash allowance deposit'): boolean {
    if (!this.isParentAuthorized) return false;
    if (!Number.isFinite(amount) || amount <= 0) return false;
    const child = this.getChild(childId);
    if (!child) return false;
    const cleanAmount = Number(amount.toFixed(2));
    if (cleanAmount <= 0) return false;

    const newCash = Number((child.cashBalance + cleanAmount).toFixed(2));
    const newTotalDeposited = Number((child.totalDeposited + cleanAmount).toFixed(2));

    const newTx: TransactionRecord = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      childId,
      type: 'DEPOSIT_CASH',
      totalAmount: cleanAmount,
      postBalance: newCash,
      note,
    };

    const updatedProfiles = this.data.profiles.map((p) =>
      p.id === childId ? { ...p, cashBalance: newCash, totalDeposited: newTotalDeposited } : p
    );

    this.saveData({
      ...this.data,
      profiles: updatedProfiles,
      transactions: [newTx, ...this.data.transactions],
      lastSync: new Date().toISOString(),
    });

    return true;
  }

  public withdrawCash(childId: string, amount: number, note: string = 'Cash withdrawal'): boolean {
    if (!this.isParentAuthorized) return false;
    if (!Number.isFinite(amount) || amount <= 0) return false;
    const child = this.getChild(childId);
    const cleanAmount = Number(amount.toFixed(2));
    if (!child || cleanAmount <= 0 || child.cashBalance < cleanAmount) return false;

    const newCash = Number((child.cashBalance - cleanAmount).toFixed(2));
    const newTotalWithdrawn = Number((child.totalWithdrawn + cleanAmount).toFixed(2));

    const newTx: TransactionRecord = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      childId,
      type: 'WITHDRAW_CASH',
      totalAmount: -cleanAmount,
      postBalance: newCash,
      note,
    };

    const updatedProfiles = this.data.profiles.map((p) =>
      p.id === childId ? { ...p, cashBalance: newCash, totalWithdrawn: newTotalWithdrawn } : p
    );

    this.saveData({
      ...this.data,
      profiles: updatedProfiles,
      transactions: [newTx, ...this.data.transactions],
      lastSync: new Date().toISOString(),
    });

    return true;
  }

  public markChildTourCompleted(childId: string): void {
    const child = this.data.profiles.find((p) => p.id === childId);
    if (!child || child.hasCompletedTour) return;
    const updatedProfiles = this.data.profiles.map((p) =>
      p.id === childId ? { ...p, hasCompletedTour: true } : p
    );
    this.saveData({
      ...this.data,
      profiles: updatedProfiles,
      lastSync: new Date().toISOString(),
    });
  }

  public setChildRecurringDeposit(childId: string, config: RecurringDepositConfig): boolean {
    if (!this.isParentAuthorized) return false;
    const child = this.getChild(childId);
    if (!child) return false;

    const cleanDay = Math.min(28, Math.max(1, Math.floor(config.dayOfMonth || 1)));
    const cleanAmount = Number((config.amount || 0).toFixed(2));
    if (config.enabled && cleanAmount <= 0) return false;

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const existing = this.data.recurringDeposits?.[childId];
    // If enabling for a day already passed this month, mark current month as processed so it starts next month
    let lastProcessedMonth = config.lastProcessedMonth ?? existing?.lastProcessedMonth;
    if (config.enabled && !lastProcessedMonth && cleanDay < now.getDate()) {
      lastProcessedMonth = currentMonth;
    }

    const updatedMap: Record<string, RecurringDepositConfig> = {
      ...(this.data.recurringDeposits || {}),
      [childId]: {
        enabled: config.enabled,
        amount: cleanAmount,
        dayOfMonth: cleanDay,
        ...(lastProcessedMonth ? { lastProcessedMonth } : {}),
      },
    };

    this.saveData({
      ...this.data,
      recurringDeposits: updatedMap,
      lastSync: new Date().toISOString(),
    });
    return true;
  }

  public processRecurringDeposits(): number {
    if (!this.isParentAuthorized) return 0;
    const configs = this.data.recurringDeposits;
    if (!configs) return 0;

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const todayDay = now.getDate();

    let count = 0;
    let updatedProfiles = [...this.data.profiles];
    let updatedTxs = [...this.data.transactions];
    const updatedConfigs: Record<string, RecurringDepositConfig> = { ...configs };

    for (const [childId, cfg] of Object.entries(configs)) {
      if (!cfg?.enabled || cfg.amount <= 0) continue;
      if (todayDay < cfg.dayOfMonth) continue;
      if (cfg.lastProcessedMonth === currentMonth) continue;

      const childIdx = updatedProfiles.findIndex((p) => p.id === childId);
      if (childIdx === -1) continue;

      const child = updatedProfiles[childIdx];
      const newCash = Number((child.cashBalance + cfg.amount).toFixed(2));
      const newTotalDeposited = Number((child.totalDeposited + cfg.amount).toFixed(2));

      updatedProfiles[childIdx] = {
        ...child,
        cashBalance: newCash,
        totalDeposited: newTotalDeposited,
      };

      updatedTxs = [
        {
          id: `tx_auto_${currentMonth}_${childId}`,
          timestamp: now.toISOString(),
          childId,
          type: 'DEPOSIT_CASH',
          totalAmount: cfg.amount,
          postBalance: newCash,
          note: `Monthly Auto-Allowance (${currentMonth})`,
        },
        ...updatedTxs,
      ];

      updatedConfigs[childId] = {
        ...cfg,
        lastProcessedMonth: currentMonth,
      };
      count++;
    }

    if (count > 0) {
      this.saveData({
        ...this.data,
        profiles: updatedProfiles,
        transactions: updatedTxs,
        recurringDeposits: updatedConfigs,
        lastSync: now.toISOString(),
      });
    }
    return count;
  }

  // ================= STOCK TRADING (BATCH BUYS & SALES) =================
  /**
   * Executes a stock purchase for a child.
   * Can specify dollar amount (fractional share calculation) or share count.
   */
  public buyStock(
    childId: string,
    ticker: string,
    options: { dollarAmount?: number; shares?: number; note?: string }
  ): { success: boolean; lot?: BuyLot; error?: string } {
    const child = this.getChild(childId);
    if (!child) return { success: false, error: 'Child account not found' };

    const stock = marketService.getStock(ticker);
    if (!stock) return { success: false, error: 'Stock not found' };

    const price = stock.currentPrice;
    let shares = 0;
    let totalCost = 0;

    if (options.dollarAmount !== undefined) {
      if (!Number.isFinite(options.dollarAmount) || options.dollarAmount <= 0) {
        return { success: false, error: 'Invalid order amount' };
      }
      totalCost = Number(options.dollarAmount.toFixed(2));
      shares = Number((totalCost / price).toFixed(6));
    } else if (options.shares !== undefined) {
      if (!Number.isFinite(options.shares) || options.shares <= 0) {
        return { success: false, error: 'Invalid order amount' };
      }
      shares = Number(options.shares.toFixed(6));
      totalCost = Number((shares * price).toFixed(2));
    }

    if (totalCost <= 0 || shares <= 0) {
      return { success: false, error: 'Invalid order amount' };
    }

    if (child.cashBalance < totalCost) {
      return { success: false, error: 'Insufficient cash balance in piggy bank' };
    }

    const newCash = Number((child.cashBalance - totalCost).toFixed(2));

    // Create an immutable Buy Lot (tax lot)
    const newLot: BuyLot = {
      id: `lot_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      childId,
      ticker: stock.ticker,
      buyDate: new Date().toISOString(),
      originalShares: shares,
      remainingShares: shares,
      buyPrice: price,
      totalCost,
      note: options.note || `Bought ${shares} shares of ${stock.name}`,
    };

    // Create Transaction Record
    const newTx: TransactionRecord = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      childId,
      type: 'BUY_STOCK',
      ticker: stock.ticker,
      shares,
      pricePerShare: price,
      totalAmount: -totalCost,
      postBalance: newCash,
      note: `Bought ${shares} sh @ ${formatCurrency(price)}`,
    };

    const updatedProfiles = this.data.profiles.map((p) =>
      p.id === childId ? { ...p, cashBalance: newCash } : p
    );

    this.saveData({
      ...this.data,
      profiles: updatedProfiles,
      buyLots: [newLot, ...this.data.buyLots],
      transactions: [newTx, ...this.data.transactions],
      lastSync: new Date().toISOString(),
    });

    return { success: true, lot: newLot };
  }

  /**
   * Sells a specific number of shares of a stock.
   * Uses FIFO (First-In, First-Out) across the child's buy lots.
   * Calculates realized profit or loss and credits proceeds to cash.
   */
  public sellStock(
    childId: string,
    ticker: string,
    sharesToSell: number,
    note?: string,
    options?: { sellAll?: boolean }
  ): { success: boolean; proceeds?: number; realizedProfit?: number; error?: string } {
    const child = this.getChild(childId);
    if (!child) return { success: false, error: 'Child account not found' };

    const stock = marketService.getStock(ticker);
    if (!stock) return { success: false, error: 'Stock not found' };

    // Find all active lots for this child & ticker sorted oldest first (FIFO)
    const activeLots = this.data.buyLots
      .filter((l) => l.childId === childId && l.ticker === stock.ticker && l.remainingShares > 0)
      .sort((a, b) => new Date(a.buyDate).getTime() - new Date(b.buyDate).getTime());

    const totalOwnedShares = Number(
      activeLots.reduce((sum, l) => sum + l.remainingShares, 0).toFixed(6)
    );

    if (totalOwnedShares <= 0) {
      return { success: false, error: 'You do not own any shares of this stock.' };
    }

    let effectiveSharesToSell: number;
    if (options?.sellAll) {
      effectiveSharesToSell = totalOwnedShares;
    } else {
      if (!Number.isFinite(sharesToSell) || sharesToSell <= 0 || sharesToSell > totalOwnedShares + 0.0001) {
        return { success: false, error: `You only own ${totalOwnedShares.toFixed(4)} shares.` };
      }
      effectiveSharesToSell = Math.min(Number(sharesToSell.toFixed(6)), totalOwnedShares);
    }

    const currentPrice = stock.currentPrice;
    let remainingToSell = effectiveSharesToSell;
    let totalCostBasisOfSold = 0;

    // Deplete strictly in FIFO order (oldest lots first)
    const updatedLotById = new Map<string, BuyLot>();

    for (const lot of activeLots) {
      if (remainingToSell <= 0.000001) break;

      if (lot.remainingShares <= remainingToSell + 0.000001) {
        const soldFromLot = lot.remainingShares;
        totalCostBasisOfSold += soldFromLot * lot.buyPrice;
        remainingToSell = Number(Math.max(0, remainingToSell - soldFromLot).toFixed(6));

        updatedLotById.set(lot.id, {
          ...lot,
          remainingShares: 0,
          totalCost: 0,
        });
      } else {
        const soldFromLot = remainingToSell;
        totalCostBasisOfSold += soldFromLot * lot.buyPrice;
        const newRemaining = Number((lot.remainingShares - soldFromLot).toFixed(6));

        updatedLotById.set(lot.id, {
          ...lot,
          remainingShares: newRemaining,
          totalCost: Number((newRemaining * lot.buyPrice).toFixed(2)),
        });
        remainingToSell = 0;
      }
    }

    const updatedLots = this.data.buyLots.map((lot) => updatedLotById.get(lot.id) ?? lot);

    const proceeds = Number((effectiveSharesToSell * currentPrice).toFixed(2));
    const realizedGainLoss = Number((proceeds - totalCostBasisOfSold).toFixed(2));
    const newCash = Number((child.cashBalance + proceeds).toFixed(2));

    const newTx: TransactionRecord = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      childId,
      type: 'SELL_STOCK',
      ticker: stock.ticker,
      shares: effectiveSharesToSell,
      pricePerShare: currentPrice,
      totalAmount: proceeds,
      realizedGainLoss,
      postBalance: newCash,
      note:
        note ||
        `Sold ${effectiveSharesToSell.toFixed(4)} sh @ ${formatCurrency(currentPrice)} (${
          realizedGainLoss >= 0 ? '+' : '-'
        }${formatCurrency(Math.abs(realizedGainLoss)).replace(/^\u200E-/, '')} profit)`,
    };

    const updatedProfiles = this.data.profiles.map((p) =>
      p.id === childId ? { ...p, cashBalance: newCash } : p
    );

    this.saveData({
      ...this.data,
      profiles: updatedProfiles,
      buyLots: updatedLots,
      transactions: [newTx, ...this.data.transactions],
      lastSync: new Date().toISOString(),
    });

    return { success: true, proceeds, realizedProfit: realizedGainLoss };
  }

  /**
   * Parent-only repair: updates an active buy lot's buyPrice to the current live market price
   * while preserving totalCost, eliminating phantom P&L caused by stale/cached prices.
   */
  public repriceBuyLotToLive(lotId: string): {
    success: boolean;
    updatedLot?: BuyLot;
    updatedTx?: TransactionRecord;
    error?: string;
  } {
    if (!this.isParentAuthorized) {
      return { success: false, error: 'Parent authorization required.' };
    }

    const lot = this.data.buyLots.find((l) => l.id === lotId && l.remainingShares > 0);
    if (!lot) {
      return { success: false, error: 'Active buy lot not found.' };
    }

    const stock = marketService.getStock(lot.ticker);
    if (!stock || stock.currentPrice <= 0) {
      return { success: false, error: 'Live market price not loaded yet.' };
    }

    const livePrice = stock.currentPrice;
    const newShares = Number((lot.totalCost / livePrice).toFixed(6));
    if (newShares <= 0) {
      return { success: false, error: 'Invalid share calculation.' };
    }

    const wasUntouched = Math.abs(lot.originalShares - lot.remainingShares) < 0.000001;
    const updatedLot: BuyLot = {
      ...lot,
      buyPrice: livePrice,
      originalShares: wasUntouched ? newShares : Number((lot.originalShares - lot.remainingShares + newShares).toFixed(6)),
      remainingShares: newShares,
      note: `Bought ${newShares} shares of ${stock.name}`,
    };

    const lotTime = new Date(lot.buyDate).getTime();
    let updatedTx: TransactionRecord | undefined;
    const updatedTransactions = this.data.transactions.map((tx) => {
      if (
        !updatedTx &&
        tx.type === 'BUY_STOCK' &&
        tx.childId === lot.childId &&
        tx.ticker === lot.ticker &&
        Math.abs(new Date(tx.timestamp).getTime() - lotTime) < 5000
      ) {
        updatedTx = {
          ...tx,
          shares: newShares,
          pricePerShare: livePrice,
          note: `Bought ${newShares} sh @ ${formatCurrency(livePrice)}`,
        };
        return updatedTx;
      }
      return tx;
    });

    this.saveData({
      ...this.data,
      buyLots: this.data.buyLots.map((l) => (l.id === lot.id ? updatedLot : l)),
      transactions: updatedTransactions,
      lastSync: new Date().toISOString(),
    });

    return { success: true, updatedLot, updatedTx };
  }

  /**
   * Parent-only void: cancels an active buy lot and refunds its remaining cost basis back to the child's cash balance.
   */
  public cancelBuyLotAndRefund(lotId: string): {
    success: boolean;
    deletedLotId?: string;
    deletedTxId?: string;
    updatedChild?: ChildProfile;
    error?: string;
  } {
    if (!this.isParentAuthorized) {
      return { success: false, error: 'Parent authorization required.' };
    }

    const lot = this.data.buyLots.find((l) => l.id === lotId && l.remainingShares > 0);
    if (!lot) {
      return { success: false, error: 'Active buy lot not found.' };
    }

    const child = this.getChild(lot.childId);
    if (!child) {
      return { success: false, error: 'Child account not found.' };
    }

    const refundedCash = Number((child.cashBalance + lot.totalCost).toFixed(2));
    const updatedChild: ChildProfile = { ...child, cashBalance: refundedCash };

    const lotTime = new Date(lot.buyDate).getTime();
    const wasUntouched = Math.abs(lot.originalShares - lot.remainingShares) < 0.000001;
    let deletedTxId: string | undefined;

    const updatedTransactions = this.data.transactions.filter((tx) => {
      if (
        wasUntouched &&
        !deletedTxId &&
        tx.type === 'BUY_STOCK' &&
        tx.childId === lot.childId &&
        tx.ticker === lot.ticker &&
        Math.abs(new Date(tx.timestamp).getTime() - lotTime) < 5000
      ) {
        deletedTxId = tx.id;
        return false;
      }
      return true;
    });

    this.saveData({
      ...this.data,
      profiles: this.data.profiles.map((p) => (p.id === child.id ? updatedChild : p)),
      buyLots: this.data.buyLots.filter((l) => l.id !== lot.id),
      transactions: updatedTransactions,
      lastSync: new Date().toISOString(),
    });

    return { success: true, deletedLotId: lot.id, deletedTxId, updatedChild };
  }

  // ================= AGGREGATED HOLDINGS & LOT INSPECTION =================
  /**
   * Returns aggregated holdings for a child, complete with nested buy batches (lots)
   */
  public getAggregatedHoldings(childId: string): AggregatedHolding[] {
    const childLots = this.data.buyLots.filter(
      (l) => l.childId === childId && l.remainingShares > 0
    );

    const holdingsMap: Map<string, BuyLot[]> = new Map();
    childLots.forEach((lot) => {
      const list = holdingsMap.get(lot.ticker) || [];
      list.push(lot);
      holdingsMap.set(lot.ticker, list);
    });

    const result: AggregatedHolding[] = [];

    holdingsMap.forEach((lots, ticker) => {
      const stock = marketService.getStock(ticker);
      const companyName = stock?.name || ticker;
      const category = stock?.category || 'tech';
      const emoji = stock?.emoji || '📈';
      const domain = stock?.domain;
      const currentPrice = stock?.currentPrice || 0;

      const totalShares = Number(lots.reduce((sum, l) => sum + l.remainingShares, 0).toFixed(6));
      const rawTotalCost = lots.reduce((sum, l) => sum + l.remainingShares * l.buyPrice, 0);
      const totalCost = Number(rawTotalCost.toFixed(2));
      const avgBuyPrice = totalShares > 0 ? Number((rawTotalCost / totalShares).toFixed(2)) : 0;
      const currentValue = Number((totalShares * currentPrice).toFixed(2));
      const unrealizedGainLoss = Number((currentValue - totalCost).toFixed(2));
      const gainLossPercent = totalCost > 0 ? Number(((unrealizedGainLoss / totalCost) * 100).toFixed(2)) : 0;

      result.push({
        ticker,
        companyName,
        category,
        emoji,
        domain,
        totalShares,
        avgBuyPrice,
        totalCost,
        currentPrice,
        currentValue,
        unrealizedGainLoss,
        gainLossPercent,
        lots: lots.sort((a, b) => new Date(b.buyDate).getTime() - new Date(a.buyDate).getTime()),
      });
    });

    return result.sort((a, b) => b.currentValue - a.currentValue);
  }

  // ================= ACCOUNT STATUS CALCULATOR =================
  public getAccountStatus(childId: string): AccountStatus {
    const child = this.getChild(childId);
    if (!child) {
      return {
        cashBalance: 0,
        investedValue: 0,
        totalNetWorth: 0,
        todayGainLoss: 0,
        todayReturnPercent: 0,
        lifetimeNetGainLoss: 0,
        lifetimeReturnPercent: 0,
        totalDeposited: 0,
        totalWithdrawn: 0,
      };
    }

    const holdings = this.getAggregatedHoldings(childId);
    const investedValue = Number(holdings.reduce((sum, h) => sum + h.currentValue, 0).toFixed(2));
    const totalNetWorth = Number((child.cashBalance + investedValue).toFixed(2));

    // Calculate today's gain/loss across all holdings
    let todayGain = 0;
    holdings.forEach((h) => {
      const stock = marketService.getStock(h.ticker);
      if (stock) {
        todayGain += h.totalShares * stock.dailyChange;
      }
    });
    const todayGainLoss = Number(todayGain.toFixed(2));
    const previousNetWorth = totalNetWorth - todayGainLoss;
    const todayReturnPercent = previousNetWorth > 0 ? Number(((todayGainLoss / previousNetWorth) * 100).toFixed(2)) : 0;

    // Lifetime profit = Total net worth - Net cash deposited by parent
    const netDeposited = Math.max(0, child.totalDeposited - child.totalWithdrawn);
    const lifetimeNetGainLoss = Number((totalNetWorth - netDeposited).toFixed(2));
    const lifetimeReturnPercent = netDeposited > 0 ? Number(((lifetimeNetGainLoss / netDeposited) * 100).toFixed(2)) : 0;

    return {
      cashBalance: child.cashBalance,
      investedValue,
      totalNetWorth,
      todayGainLoss,
      todayReturnPercent,
      lifetimeNetGainLoss,
      lifetimeReturnPercent,
      totalDeposited: child.totalDeposited,
      totalWithdrawn: child.totalWithdrawn,
    };
  }

  // ================= TRANSACTION HISTORY =================
  public getTransactions(childId?: string, filter?: string): TransactionRecord[] {
    let list = this.data.transactions;
    if (childId) {
      list = list.filter((tx) => tx.childId === childId);
    }
    if (filter === 'cash') {
      list = list.filter((tx) => tx.type === 'DEPOSIT_CASH' || tx.type === 'WITHDRAW_CASH');
    } else if (filter === 'buys') {
      list = list.filter((tx) => tx.type === 'BUY_STOCK');
    } else if (filter === 'sells') {
      list = list.filter((tx) => tx.type === 'SELL_STOCK');
    }
    return [...list].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  private escapeCsvCell(value: string): string {
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  public exportTransactionsCsv(childId?: string): string {
    const txs = this.getTransactions(childId);
    const headers = ['ID', 'Date', 'Child ID', 'Type', 'Ticker', 'Shares', 'Price', 'Total Amount', 'Realized Gain/Loss', 'Post Balance', 'Note'];
    const rows = txs.map((tx) => [
      this.escapeCsvCell(tx.id),
      this.escapeCsvCell(new Date(tx.timestamp).toLocaleString()),
      this.escapeCsvCell(tx.childId),
      this.escapeCsvCell(tx.type),
      this.escapeCsvCell(tx.ticker || ''),
      tx.shares?.toString() || '',
      tx.pricePerShare !== undefined ? this.escapeCsvCell(formatCurrency(tx.pricePerShare)) : '',
      this.escapeCsvCell(formatCurrency(tx.totalAmount)),
      tx.realizedGainLoss !== undefined ? this.escapeCsvCell(formatCurrency(tx.realizedGainLoss)) : '',
      this.escapeCsvCell(formatCurrency(tx.postBalance)),
      this.escapeCsvCell(tx.note || ''),
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  public exportFamilyJson(): string {
    return JSON.stringify(this.data, null, 2);
  }

  public loadFamilyData(newData: FamilyData) {
    this.saveData(newData, { source: 'remote' });
  }

  public importFamilyJson(jsonString: string): boolean {
    if (!this.isParentAuthorized) return false;
    try {
      const parsed = JSON.parse(jsonString) as FamilyData;
      if (
        !parsed ||
        !Array.isArray(parsed.profiles) ||
        !Array.isArray(parsed.buyLots) ||
        !Array.isArray(parsed.transactions)
      ) {
        return false;
      }

      const validProfiles = parsed.profiles.every(
        (p) =>
          p &&
          typeof p.id === 'string' &&
          typeof p.name === 'string' &&
          Number.isFinite(p.cashBalance) &&
          p.cashBalance >= 0 &&
          Number.isFinite(p.totalDeposited) &&
          p.totalDeposited >= 0 &&
          Number.isFinite(p.totalWithdrawn) &&
          p.totalWithdrawn >= 0
      );
      const validLots = parsed.buyLots.every(
        (l) =>
          l &&
          typeof l.id === 'string' &&
          typeof l.childId === 'string' &&
          typeof l.ticker === 'string' &&
          Number.isFinite(l.remainingShares) &&
          l.remainingShares >= 0 &&
          Number.isFinite(l.buyPrice) &&
          l.buyPrice > 0
      );
      const validTxs = parsed.transactions.every(
        (tx) =>
          tx &&
          typeof tx.id === 'string' &&
          typeof tx.childId === 'string' &&
          typeof tx.type === 'string' &&
          Number.isFinite(tx.totalAmount) &&
          Number.isFinite(tx.postBalance)
      );

      if (!validProfiles || !validLots || !validTxs) {
        return false;
      }

      this.saveData({
        ...parsed,
        currencySymbol: typeof parsed.currencySymbol === 'string' ? parsed.currencySymbol : '$',
        lastSync: new Date().toISOString(),
      });
      return true;
    } catch {
      return false;
    }
  }

  public updateFamilySettings(updates: Partial<FamilyData>) {
    if (!this.isParentAuthorized) return;
    this.saveData({
      ...this.data,
      ...updates,
      lastSync: new Date().toISOString(),
    });
  }
}

export const portfolioEngine = new PortfolioEngine();
