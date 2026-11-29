import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db, auth, isFirebaseConfigured } from '../config/firebase';
import { FamilyData, ChildProfile, BuyLot, TransactionRecord } from '../types';
import { portfolioEngine } from './portfolioEngine';

function stripUndefined<T extends Record<string, any>>(obj: T): T {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out as T;
}

function buildMemberEmails(parentEmail: string | undefined, profiles: ChildProfile[]): string[] {
  const set = new Set<string>();
  if (parentEmail) set.add(parentEmail.toLowerCase().trim());
  for (const p of profiles) {
    if (p.googleEmail) set.add(p.googleEmail.toLowerCase().trim());
  }
  return Array.from(set);
}

class FirestoreSyncService {
  private activeUnsubscribers: Unsubscribe[] = [];
  private currentFamilyId: string | null = null;
  private isCurrentUserParent = false;
  private currentChildId: string | null = null;
  private knownTxIds: Set<string> = new Set();
  private lastKnownMemberEmailsKey: string | null = null;
  private activeUserEmail: string | null = null;
  private initPromise: Promise<{ isParent: boolean; childProfile?: ChildProfile; error?: string }> | null = null;
  private syncQueue: Promise<void> = Promise.resolve();

  public isConnected(): boolean {
    return isFirebaseConfigured() && Boolean(db);
  }

  /**
   * Initializes real-time listener for the user's family (single-flight per email)
   */
  public initForUser(userEmail: string): Promise<{ isParent: boolean; childProfile?: ChildProfile; error?: string }> {
    const cleanEmail = userEmail.toLowerCase().trim();
    if (this.initPromise && this.activeUserEmail === cleanEmail) {
      return this.initPromise;
    }

    this.activeUserEmail = cleanEmail;
    const promise = this.performInitForUser(cleanEmail).finally(() => {
      if (this.initPromise === promise) {
        this.initPromise = null;
      }
    });
    this.initPromise = promise;
    return promise;
  }

  private async performInitForUser(
    cleanEmail: string
  ): Promise<{ isParent: boolean; childProfile?: ChildProfile; error?: string }> {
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

    this.clearListeners();

    try {
      const familiesRef = collection(db, 'families');
      const candidateDocs: any[] = [];
      let memberQueryError: unknown = null;

      try {
        const memberQuery = query(familiesRef, where('memberEmails', 'array-contains', cleanEmail));
        const matchedSnap = await getDocs(memberQuery);
        candidateDocs.push(...matchedSnap.docs);
      } catch (qErr) {
        memberQueryError = qErr;
        console.warn('memberEmails query failed, trying legacy family lookup:', qErr);
      }

      // O(1) fallback for legacy parent family docs that don't yet have memberEmails
      if (candidateDocs.length === 0) {
        const legacyFamilyId = `fam_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
        try {
          const legacySnap = await getDoc(doc(db, 'families', legacyFamilyId));
          if (legacySnap.exists()) {
            candidateDocs.push(legacySnap);
          }
        } catch {
          // Ignore if legacy doc does not exist or permission denied
        }
      }

      // If memberQuery failed with a permission error and no legacy parent doc matched, surface the error
      if (candidateDocs.length === 0 && memberQueryError) {
        throw memberQueryError;
      }

      // 1. FIRST check if user is a registered Child in another parent's family
      for (const famDoc of candidateDocs) {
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
            portfolioEngine.loadFamilyData({
              ...portfolioEngine.getFamilyData(),
              parentEmail: famData.parentEmail,
              currencySymbol: famCurrency,
              profiles: [childData],
            });

            this.startListening(famDoc.id, cleanEmail, childData.id);
            return { isParent: false, childProfile: childData };
          }
        } catch (innerErr) {
          console.warn(`Skipped family ${famDoc.id} during child lookup:`, innerErr);
        }
      }

      // 2. SECOND check if user is a Parent of an existing family
      const matchedParentDoc = candidateDocs.find((d) => {
        const famData = d.data() as Partial<FamilyData>;
        return famData.parentEmail?.toLowerCase() === cleanEmail;
      });

      if (matchedParentDoc) {
        const famData = matchedParentDoc.data() as Partial<FamilyData> & { memberEmails?: string[] };
        this.currentFamilyId = matchedParentDoc.id;
        this.isCurrentUserParent = true;
        this.currentChildId = null;
        this.lastKnownMemberEmailsKey = Array.isArray(famData.memberEmails)
          ? [...famData.memberEmails].sort().join(',')
          : '';

        const famCurrency = famData.currencySymbol || '$';
        portfolioEngine.loadFamilyData({
          ...portfolioEngine.getFamilyData(),
          parentEmail: cleanEmail,
          currencySymbol: famCurrency,
          ...(famData.recurringDeposits ? { recurringDeposits: famData.recurringDeposits } : {}),
        });

        this.startListening(matchedParentDoc.id);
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
    } catch (err: any) {
      console.error('Firestore initForUser error:', err);
      return { isParent: false, error: err?.message || 'Failed to connect to Firebase.' };
    }
  }

  private async createInitialFamily(familyId: string, parentEmail: string) {
    if (!db) return;
    const initialLocal = portfolioEngine.getFamilyData();
    const memberEmails = buildMemberEmails(parentEmail, initialLocal.profiles);
    const batch = writeBatch(db);

    const familyDocRef = doc(db, 'families', familyId);
    batch.set(familyDocRef, {
      familyId,
      parentEmail,
      parentName: parentEmail.split('@')[0],
      memberEmails,
      currencySymbol: initialLocal.currencySymbol || '$',
      createdAt: new Date().toISOString(),
      lastSync: new Date().toISOString(),
    });

    for (const p of initialLocal.profiles) {
      const childDocRef = doc(db, 'families', familyId, 'children', p.id);
      batch.set(childDocRef, stripUndefined(p));
    }

    await batch.commit();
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
        if (profiles.length > 0 || !snapshot.metadata.fromCache) {
          const current = portfolioEngine.getFamilyData();
          portfolioEngine.loadFamilyData({ ...current, profiles });

          // Auto-backfill memberEmails on legacy family docs once parent loads children
          if (this.isCurrentUserParent && !snapshot.metadata.fromCache && db) {
            const expectedMembers = buildMemberEmails(current.parentEmail || this.activeUserEmail || undefined, profiles);
            const expectedKey = [...expectedMembers].sort().join(',');
            if (expectedMembers.length > 0 && expectedKey !== this.lastKnownMemberEmailsKey) {
              this.lastKnownMemberEmailsKey = expectedKey;
              void setDoc(
                doc(db, 'families', familyId),
                { memberEmails: expectedMembers, lastSync: new Date().toISOString() },
                { merge: true }
              ).catch((e) => console.warn('Failed to backfill memberEmails:', e));
            }
          }
        }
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

  private clearListeners() {
    this.activeUnsubscribers.forEach((u) => u());
    this.activeUnsubscribers = [];
    this.knownTxIds.clear();
  }

  public stopListening() {
    this.clearListeners();
    this.currentFamilyId = null;
    this.isCurrentUserParent = false;
    this.currentChildId = null;
    this.lastKnownMemberEmailsKey = null;
    this.activeUserEmail = null;
    this.initPromise = null;
  }

  public async deleteChild(childId: string): Promise<void> {
    if (!db || !this.currentFamilyId || !this.isCurrentUserParent) return;
    const firestoreDb = db;
    const famId = this.currentFamilyId;

    this.syncQueue = this.syncQueue.then(async () => {
      try {
        const batch = writeBatch(firestoreDb);
        batch.delete(doc(firestoreDb, 'families', famId, 'children', childId));

        // Clean up orphaned buyLots and transactions for this child
        const [lotsSnap, txSnap] = await Promise.all([
          getDocs(query(collection(firestoreDb, 'families', famId, 'buyLots'), where('childId', '==', childId))),
          getDocs(query(collection(firestoreDb, 'families', famId, 'transactions'), where('childId', '==', childId))),
        ]);

        lotsSnap.docs.forEach((d) => batch.delete(d.ref));
        txSnap.docs.forEach((d) => batch.delete(d.ref));

        const current = portfolioEngine.getFamilyData();
        const nextRecurring = { ...(current.recurringDeposits || {}) };
        delete nextRecurring[childId];

        batch.set(
          doc(firestoreDb, 'families', famId),
          {
            memberEmails: buildMemberEmails(current.parentEmail, current.profiles),
            recurringDeposits: nextRecurring,
            lastSync: new Date().toISOString(),
          },
          { merge: true }
        );

        await batch.commit();
      } catch (e) {
        console.warn('Failed to delete child and related docs from Firestore:', e);
      }
    });

    return this.syncQueue;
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

  public async syncChildTourCompleted(childId: string): Promise<void> {
    if (!db || !this.currentFamilyId) return;
    try {
      await updateDoc(doc(db, 'families', this.currentFamilyId, 'children', childId), {
        hasCompletedTour: true,
      });
    } catch (e) {
      console.warn('Failed to persist hasCompletedTour to Firestore:', e);
    }
  }

  public async syncRepricedLot(lot: BuyLot, tx?: TransactionRecord): Promise<void> {
    if (!db || !this.currentFamilyId || !this.isCurrentUserParent) return;
    const firestoreDb = db;
    const famId = this.currentFamilyId;

    this.syncQueue = this.syncQueue.then(async () => {
      try {
        const batch = writeBatch(firestoreDb);
        batch.set(doc(firestoreDb, 'families', famId, 'buyLots', lot.id), stripUndefined(lot));
        if (tx) {
          batch.set(doc(firestoreDb, 'families', famId, 'transactions', tx.id), stripUndefined(tx));
          this.knownTxIds.add(tx.id);
        }
        await batch.commit();
      } catch (e) {
        console.warn('Failed to sync repriced lot to Firestore:', e);
      }
    });

    return this.syncQueue;
  }

  public async syncCancelledLot(
    lotId: string,
    txId: string | undefined,
    updatedChild: ChildProfile
  ): Promise<void> {
    if (!db || !this.currentFamilyId || !this.isCurrentUserParent) return;
    const firestoreDb = db;
    const famId = this.currentFamilyId;

    this.syncQueue = this.syncQueue.then(async () => {
      try {
        const batch = writeBatch(firestoreDb);
        batch.delete(doc(firestoreDb, 'families', famId, 'buyLots', lotId));
        if (txId) {
          batch.delete(doc(firestoreDb, 'families', famId, 'transactions', txId));
          this.knownTxIds.delete(txId);
        }
        const normalizedChild = updatedChild.googleEmail
          ? { ...updatedChild, googleEmail: updatedChild.googleEmail.toLowerCase().trim() }
          : updatedChild;
        batch.set(
          doc(firestoreDb, 'families', famId, 'children', updatedChild.id),
          stripUndefined(normalizedChild),
          { merge: true }
        );
        await batch.commit();
      } catch (e) {
        console.warn('Failed to sync cancelled lot to Firestore:', e);
      }
    });

    return this.syncQueue;
  }

  public syncEntireFamily(family: FamilyData): Promise<void> {
    if (!db || !this.currentFamilyId) return Promise.resolve();
    const firestoreDb = db;
    const famId = this.currentFamilyId;

    this.syncQueue = this.syncQueue.then(async () => {
      try {
        const batch = writeBatch(firestoreDb);
        const newlySyncedTxIds: string[] = [];

        if (this.isCurrentUserParent) {
          const familyDocRef = doc(firestoreDb, 'families', famId);
          batch.set(
            familyDocRef,
            {
              currencySymbol: family.currencySymbol || '$',
              recurringDeposits: family.recurringDeposits || {},
              memberEmails: buildMemberEmails(family.parentEmail, family.profiles),
              lastSync: new Date().toISOString(),
            },
            { merge: true }
          );

          for (const p of family.profiles) {
            const normalizedProfile = p.googleEmail
              ? { ...p, googleEmail: p.googleEmail.toLowerCase().trim() }
              : p;
            batch.set(
              doc(firestoreDb, 'families', famId, 'children', p.id),
              stripUndefined(normalizedProfile),
              { merge: true }
            );
          }

          for (const lot of family.buyLots) {
            batch.set(doc(firestoreDb, 'families', famId, 'buyLots', lot.id), stripUndefined(lot));
          }

          for (const tx of family.transactions) {
            if (!this.knownTxIds.has(tx.id)) {
              batch.set(
                doc(firestoreDb, 'families', famId, 'transactions', tx.id),
                stripUndefined(tx)
              );
              newlySyncedTxIds.push(tx.id);
            }
          }
        } else if (this.currentChildId) {
          // Child session: only update cashBalance / hasCompletedTour on own profile, own lots, and newly created BUY/SELL transactions
          const ownProfile = family.profiles.find((p) => p.id === this.currentChildId);
          if (ownProfile) {
            batch.update(
              doc(firestoreDb, 'families', famId, 'children', ownProfile.id),
              stripUndefined({
                cashBalance: ownProfile.cashBalance,
                hasCompletedTour: ownProfile.hasCompletedTour,
              })
            );
          }

          for (const lot of family.buyLots) {
            if (lot.childId === this.currentChildId) {
              batch.set(doc(firestoreDb, 'families', famId, 'buyLots', lot.id), stripUndefined(lot));
            }
          }

          for (const tx of family.transactions) {
            if (
              tx.childId === this.currentChildId &&
              !this.knownTxIds.has(tx.id) &&
              (tx.type === 'BUY_STOCK' || tx.type === 'SELL_STOCK')
            ) {
              batch.set(
                doc(firestoreDb, 'families', famId, 'transactions', tx.id),
                stripUndefined(tx)
              );
              newlySyncedTxIds.push(tx.id);
            }
          }
        }

        await batch.commit();
        for (const id of newlySyncedTxIds) {
          this.knownTxIds.add(id);
        }
      } catch (e) {
        console.warn('Failed atomic family sync:', e);
      }
    });

    return this.syncQueue;
  }
}

export const firestoreSyncService = new FirestoreSyncService();
