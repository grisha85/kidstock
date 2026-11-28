import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  Unsubscribe,
} from 'firebase/firestore';
import { db, auth, isFirebaseConfigured } from '../config/firebase';
import { FamilyData, ChildProfile, BuyLot, TransactionRecord } from '../types';
import { portfolioEngine } from './portfolioEngine';

class FirestoreSyncService {
  private activeUnsubscribers: Unsubscribe[] = [];
  private currentFamilyId: string | null = null;
  private isCurrentUserParent = false;
  private currentChildId: string | null = null;
  private knownTxIds: Set<string> = new Set();

  public isConnected(): boolean {
    return isFirebaseConfigured() && Boolean(db);
  }

  /**
   * Initializes real-time listener for the user's family
   */
  public async initForUser(userEmail: string): Promise<{ isParent: boolean; childProfile?: ChildProfile }> {
    const cleanEmail = userEmail.toLowerCase().trim();

    if (!this.isConnected() || !db) {
      const localData = portfolioEngine.getFamilyData();
      const matchedChild = localData.profiles.find(
        (p) => p.googleEmail?.toLowerCase() === cleanEmail
      );
      const isParent = !matchedChild;
      this.isCurrentUserParent = isParent;
      this.currentChildId = matchedChild?.id || null;
      return { isParent, childProfile: matchedChild };
    }

    this.stopListening();

    try {
      const familiesRef = collection(db, 'families');
      const allFamiliesSnap = await getDocs(familiesRef);

      // 1. FIRST check if user is a registered Child in another parent's family
      //    (Checking child membership first prevents any accidental orphan fam_<childEmail> doc from hijacking login as Parent!)
      for (const famDoc of allFamiliesSnap.docs) {
        const famData = famDoc.data() as Partial<FamilyData>;
        if (!famData.parentEmail) continue;
        if (famData.parentEmail.toLowerCase() === cleanEmail) continue;

        try {
          const childrenRef = collection(db, 'families', famDoc.id, 'children');
          const childQ = query(childrenRef, where('googleEmail', '==', cleanEmail));
          const childSnap = await getDocs(childQ);

          if (!childSnap.empty) {
            const childData = childSnap.docs[0].data() as ChildProfile;
            this.currentFamilyId = famDoc.id;
            this.isCurrentUserParent = false;
            this.currentChildId = childData.id;

            const famCurrency = famData.currencySymbol || '$';
            localStorage.setItem('kidstock_currency_symbol', famCurrency);
            portfolioEngine.loadFamilyData({
              ...portfolioEngine.getFamilyData(),
              parentEmail: famData.parentEmail,
              currencySymbol: famCurrency,
              profiles: [childData],
            });

            this.startListening(this.currentFamilyId, cleanEmail, childData.id);
            return { isParent: false, childProfile: childData };
          }
        } catch (innerErr) {
          console.warn(`Skipped family ${famDoc.id} during child lookup:`, innerErr);
        }
      }

      // 2. SECOND check if user is a Parent of an existing family
      const matchedParentDoc = allFamiliesSnap.docs.find((d) => {
        const famData = d.data() as Partial<FamilyData>;
        return famData.parentEmail?.toLowerCase() === cleanEmail;
      });

      if (matchedParentDoc) {
        const famData = matchedParentDoc.data() as Partial<FamilyData>;
        this.currentFamilyId = matchedParentDoc.id;
        this.isCurrentUserParent = true;
        this.currentChildId = null;

        const famCurrency = famData.currencySymbol || '$';
        localStorage.setItem('kidstock_currency_symbol', famCurrency);
        portfolioEngine.loadFamilyData({
          ...portfolioEngine.getFamilyData(),
          parentEmail: cleanEmail,
          currencySymbol: famCurrency,
          ...(famData.recurringDeposits ? { recurringDeposits: famData.recurringDeposits } : {}),
        });

        this.startListening(this.currentFamilyId);
        return { isParent: true };
      }

      // 3. New User -> initialize as Parent
      const newFamilyId = `fam_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
      this.currentFamilyId = newFamilyId;
      this.isCurrentUserParent = true;
      this.currentChildId = null;
      await this.createInitialFamily(newFamilyId, cleanEmail);
      this.startListening(newFamilyId);
      return { isParent: true };
    } catch (err) {
      console.error('Firestore initForUser error:', err);
      return { isParent: false };
    }
  }

  private async createInitialFamily(familyId: string, parentEmail: string) {
    if (!db) return;
    const initialLocal = portfolioEngine.getFamilyData();
    const familyDocRef = doc(db, 'families', familyId);

    await setDoc(familyDocRef, {
      familyId,
      parentEmail,
      parentName: parentEmail.split('@')[0],
      currencySymbol: '$',
      createdAt: new Date().toISOString(),
      lastSync: new Date().toISOString(),
    });

    for (const p of initialLocal.profiles) {
      const childDocRef = doc(db, 'families', familyId, 'children', p.id);
      await setDoc(childDocRef, p);
    }
  }

  private startListening(familyId: string, childEmail?: string, childId?: string) {
    if (!db) return;

    // Listen to Family Settings (e.g. currencySymbol, recurringDeposits)
    const familyDocRef = doc(db, 'families', familyId);
    const unsubFamily = onSnapshot(
      familyDocRef,
      (snapshot) => {
        const famData = snapshot.data() as Partial<FamilyData> | undefined;
        if (famData) {
          if (famData.currencySymbol) {
            localStorage.setItem('kidstock_currency_symbol', famData.currencySymbol);
          }
          const current = portfolioEngine.getFamilyData();
          const currencyChanged =
            famData.currencySymbol && current.currencySymbol !== famData.currencySymbol;
          const recurringChanged =
            famData.recurringDeposits !== undefined &&
            JSON.stringify(current.recurringDeposits || {}) !==
              JSON.stringify(famData.recurringDeposits || {});

          if (currencyChanged || recurringChanged) {
            portfolioEngine.loadFamilyData({
              ...current,
              ...(famData.currencySymbol ? { currencySymbol: famData.currencySymbol } : {}),
              ...(famData.recurringDeposits !== undefined
                ? { recurringDeposits: famData.recurringDeposits }
                : {}),
            });
          }
        }
      },
      (err) => console.error('Family doc listener error:', err)
    );

    // Listen to Children (filtered by childEmail when logged in as a child)
    const childrenRef = collection(db, 'families', familyId, 'children');
    const childrenQuery = childEmail
      ? query(childrenRef, where('googleEmail', '==', childEmail))
      : childrenRef;
    const unsubChildren = onSnapshot(
      childrenQuery,
      (snapshot) => {
        const profiles: ChildProfile[] = snapshot.docs.map((d) => d.data() as ChildProfile);
        const current = portfolioEngine.getFamilyData();
        portfolioEngine.loadFamilyData({ ...current, profiles });
      },
      (err) => console.error('Children listener error:', err)
    );

    // Listen to Buy Lots (filtered by childId for child sessions)
    const lotsRef = collection(db, 'families', familyId, 'buyLots');
    const lotsQuery = childId ? query(lotsRef, where('childId', '==', childId)) : lotsRef;
    const unsubLots = onSnapshot(
      lotsQuery,
      (snapshot) => {
        const buyLots: BuyLot[] = snapshot.docs.map((d) => d.data() as BuyLot);
        const current = portfolioEngine.getFamilyData();
        portfolioEngine.loadFamilyData({ ...current, buyLots });
      },
      (err) => console.error('BuyLots listener error:', err)
    );

    // Listen to Transactions (filtered by childId for child sessions)
    const txRef = collection(db, 'families', familyId, 'transactions');
    const txQuery = childId ? query(txRef, where('childId', '==', childId)) : txRef;
    const unsubTx = onSnapshot(
      txQuery,
      (snapshot) => {
        const transactions: TransactionRecord[] = snapshot.docs.map((d) => {
          const tx = d.data() as TransactionRecord;
          this.knownTxIds.add(tx.id);
          return tx;
        });
        const current = portfolioEngine.getFamilyData();
        portfolioEngine.loadFamilyData({ ...current, transactions });
      },
      (err) => console.error('Transactions listener error:', err)
    );

    this.activeUnsubscribers.push(unsubFamily, unsubChildren, unsubLots, unsubTx);
  }

  public stopListening() {
    this.activeUnsubscribers.forEach((u) => u());
    this.activeUnsubscribers = [];
    this.knownTxIds.clear();
  }

  public async syncChildUpdate(child: ChildProfile): Promise<void> {
    if (!db || !this.currentFamilyId) return;
    try {
      const childDocRef = doc(db, 'families', this.currentFamilyId, 'children', child.id);
      await setDoc(childDocRef, child, { merge: true });
    } catch (e) {
      console.warn('Failed to sync child update to Firestore:', e);
    }
  }

  public async deleteChild(childId: string): Promise<void> {
    if (!db || !this.currentFamilyId || !this.isCurrentUserParent) return;
    try {
      const childDocRef = doc(db, 'families', this.currentFamilyId, 'children', childId);
      await deleteDoc(childDocRef);
    } catch (e) {
      console.warn('Failed to delete child from Firestore:', e);
    }
  }

  public async syncBuyLot(lot: BuyLot): Promise<void> {
    if (!db || !this.currentFamilyId) return;
    try {
      const lotDocRef = doc(db, 'families', this.currentFamilyId, 'buyLots', lot.id);
      await setDoc(lotDocRef, lot);
    } catch (e) {
      console.warn('Failed to sync buy lot to Firestore:', e);
    }
  }

  public async syncTransaction(tx: TransactionRecord): Promise<void> {
    if (!db || !this.currentFamilyId) return;
    try {
      const txDocRef = doc(db, 'families', this.currentFamilyId, 'transactions', tx.id);
      await setDoc(txDocRef, tx);
      this.knownTxIds.add(tx.id);
    } catch (e) {
      console.warn('Failed to sync transaction to Firestore:', e);
    }
  }

  public async syncFamilyCurrency(currencySymbol: string): Promise<void> {
    if (!db || !this.isCurrentUserParent) return;
    const email =
      portfolioEngine.getFamilyData().parentEmail ||
      auth?.currentUser?.email ||
      null;
    const famId =
      this.currentFamilyId ||
      (email ? `fam_${email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}` : null);
    if (!famId) return;
    try {
      const familyDocRef = doc(db, 'families', famId);
      await setDoc(
        familyDocRef,
        { currencySymbol, lastSync: new Date().toISOString() },
        { merge: true }
      );
    } catch (e) {
      console.warn('Failed to sync currency to Firestore:', e);
    }
  }

  public async syncEntireFamily(family: FamilyData): Promise<void> {
    if (!db || !this.currentFamilyId) return;
    try {
      if (this.isCurrentUserParent) {
        const familyDocRef = doc(db, 'families', this.currentFamilyId);
        await setDoc(
          familyDocRef,
          {
            currencySymbol: family.currencySymbol || '$',
            recurringDeposits: family.recurringDeposits || {},
            lastSync: new Date().toISOString(),
          },
          { merge: true }
        );
        for (const p of family.profiles) {
          await this.syncChildUpdate(p);
        }
        for (const lot of family.buyLots) {
          await this.syncBuyLot(lot);
        }
        for (const tx of family.transactions) {
          if (!this.knownTxIds.has(tx.id)) {
            await this.syncTransaction(tx);
          }
        }
      } else if (this.currentChildId) {
        // Child session: only sync own profile, own lots, and newly created BUY/SELL transactions
        const ownProfile = family.profiles.find((p) => p.id === this.currentChildId);
        if (ownProfile) {
          await this.syncChildUpdate(ownProfile);
        }
        for (const lot of family.buyLots) {
          if (lot.childId === this.currentChildId) {
            await this.syncBuyLot(lot);
          }
        }
        for (const tx of family.transactions) {
          if (
            tx.childId === this.currentChildId &&
            !this.knownTxIds.has(tx.id) &&
            (tx.type === 'BUY_STOCK' || tx.type === 'SELL_STOCK')
          ) {
            await this.syncTransaction(tx);
          }
        }
      }
    } catch (e) {
      console.warn('Failed family sync:', e);
    }
  }
}

export const firestoreSyncService = new FirestoreSyncService();
