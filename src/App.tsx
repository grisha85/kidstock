import React, { useState, useEffect } from 'react';
import { portfolioEngine } from './services/portfolioEngine';
import { marketService } from './services/marketService';
import { firebaseAuthService, AuthSessionUser } from './services/firebaseAuthService';
import { firestoreSyncService } from './services/firestoreSyncService';
import { trackEvent } from './config/firebase';
import { FamilyData, ChildProfile, AggregatedHolding, AccountStatus } from './types';

import { Header } from './components/Header';
import { KidDashboard } from './components/KidDashboard';
import { StockDetailModal } from './components/StockDetailModal';
import { TransactionHistoryModal } from './components/TransactionHistoryModal';
import { ParentPortal } from './components/ParentPortal';
import { GoogleSignInGate } from './components/GoogleSignInGate';
import { KidExplainerModal } from './components/KidExplainerModal';
import { KidLiveTour } from './components/KidLiveTour';
import { PostTradeCelebrationModal, TradeLessonInfo } from './components/PostTradeCelebrationModal';

export const App: React.FC = () => {
  // Auth state: Google user or guest
  const [currentUser, setCurrentUser] = useState<AuthSessionUser | null>(firebaseAuthService.getUser());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(firebaseAuthService.isAuthenticated());
  const [isParentUser, setIsParentUser] = useState<boolean>(() => {
    const u = firebaseAuthService.getUser();
    return u?.isDemo ? Boolean(u.isParent) : false;
  });
  const [isSignInModalOpen, setIsSignInModalOpen] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Core Family Data State (Auto-persists in LocalStorage and syncs with Google Sheet)
  const [familyData, setFamilyData] = useState<FamilyData>(portfolioEngine.getFamilyData());
  const [currentChildId, setCurrentChildId] = useState<string>(familyData.profiles[0]?.id || '');

  // Modals
  const [selectedStockTicker, setSelectedStockTicker] = useState<string | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);
  const [isParentPortalOpen, setIsParentPortalOpen] = useState<boolean>(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState<boolean>(false);
  const [isLiveTourActive, setIsLiveTourActive] = useState<boolean>(false);
  const [completedTrade, setCompletedTrade] = useState<TradeLessonInfo | null>(null);

  const markTourDoneForCurrentChild = () => {
    if (currentChild) {
      portfolioEngine.markChildTourCompleted(currentChild.id);
      void firestoreSyncService.syncChildTourCompleted(currentChild.id);
    }
  };

  const handleOpenTutorial = () => {
    markTourDoneForCurrentChild();
    setIsHowItWorksOpen(true);
    trackEvent('open_tutorial');
  };

  const handleStartTour = () => {
    markTourDoneForCurrentChild();
    setIsLiveTourActive(true);
    trackEvent('start_tour');
  };

  const handleDismissTour = () => {
    markTourDoneForCurrentChild();
  };

  // Subscribe to live portfolio, auth changes, and market tick updates
  useEffect(() => {
    marketService.setDemoMode(Boolean(firebaseAuthService.getUser()?.isDemo));
    const unsubAuth = firebaseAuthService.subscribe((user) => {
      setCurrentUser(user);
      setIsAuthenticated(firebaseAuthService.isAuthenticated());
      if (user?.isDemo) {
        marketService.setDemoMode(true);
        const parentDemo = Boolean(user.isParent);
        setIsParentUser(parentDemo);
        portfolioEngine.setParentAuthorized(parentDemo);
        trackEvent('login', { role: parentDemo ? 'parent' : 'child', demo: true });
        if (!parentDemo) {
          setIsParentPortalOpen(false);
        }
        if (portfolioEngine.getFamilyData().profiles.length === 0) {
          portfolioEngine.loadFamilyData({
            currencySymbol: '$',
            profiles: [
              {
                id: 'demo_child_1',
                name: 'Leo',
                googleEmail: 'leo@example.com',
                avatar: 'identicon',
                color: '#3B82F6',
                cashBalance: 50,
                totalDeposited: 50,
                totalWithdrawn: 0,
                createdAt: new Date().toISOString(),
              },
            ],
            buyLots: [],
            transactions: [],
            lastSync: new Date().toISOString(),
          });
        }
      } else if (user?.email) {
        marketService.setDemoMode(false);
        setSyncError(null);
        void firestoreSyncService.initForUser(user.email).then((res) => {
          setIsParentUser(res.isParent);
          portfolioEngine.setParentAuthorized(res.isParent);
          setSyncError(res.error || null);
          if (!res.error) {
            trackEvent('login', { role: res.isParent ? 'parent' : 'child', demo: false });
          }
          if (res.childProfile) {
            setCurrentChildId(res.childProfile.id);
            setIsParentPortalOpen(false);
          }
        });
      }
      setFamilyData(portfolioEngine.getFamilyData());
    });

    const unsubPortfolio = portfolioEngine.subscribe((newData: FamilyData, meta) => {
      setFamilyData(newData);
      if (meta?.source !== 'remote' && firestoreSyncService.isConnected()) {
        void firestoreSyncService.syncEntireFamily(newData);
      }
    });

    const unsubMarket = marketService.subscribe(() => {
      // Re-trigger subtle UI state update on market ticks
      setFamilyData((prev) => ({ ...prev }));
    });

    return () => {
      unsubAuth();
      unsubPortfolio();
      unsubMarket();
    };
  }, []);

  const currentChild: ChildProfile | null =
    familyData.profiles.find((p) => p.id === currentChildId) || familyData.profiles[0] || null;

  const holdings: AggregatedHolding[] = currentChild
    ? portfolioEngine.getAggregatedHoldings(currentChild.id)
    : [];

  const childTransactions = currentChild
    ? portfolioEngine.getTransactions(currentChild.id)
    : [];

  const accountStatus: AccountStatus = currentChild
    ? portfolioEngine.getAccountStatus(currentChild.id)
    : {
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

  // If not authenticated with Google or as guest, show the Google SSO gate on entry
  if (!isAuthenticated) {
    return (
      <GoogleSignInGate
        currentUser={currentUser}
        onSignedIn={() => {
          setIsAuthenticated(true);
          setCurrentUser(firebaseAuthService.getUser());
          setFamilyData(portfolioEngine.getFamilyData());
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Header: Profile Switcher, Language (EN/HE), Sound FX, Google Account & Parent Broker Button */}
      <Header
        currentChild={currentChild}
        profiles={familyData.profiles}
        onSelectChild={(id) => setCurrentChildId(id)}
        onOpenParentPortal={() => {
          if (isParentUser) {
            setIsParentPortalOpen(true);
            trackEvent('open_parent_portal');
          }
        }}
        isParentUser={isParentUser}
        isParentMode={isParentPortalOpen && isParentUser}
        onExitParentMode={() => setIsParentPortalOpen(false)}
        currentUser={currentUser}
        onOpenSignIn={() => setIsSignInModalOpen(true)}
        onSignOut={() => {
          firestoreSyncService.stopListening();
          portfolioEngine.reset();
          marketService.setDemoMode(false);
          firebaseAuthService.signOut();
          setIsSignInModalOpen(false);
          setIsParentPortalOpen(false);
          setCurrentChildId('');
        }}
        onOpenHowItWorks={handleOpenTutorial}
      />

      {/* ONE UNIFIED PAGE FOR THE KID */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {currentChild ? (
          <KidDashboard
            child={currentChild}
            accountStatus={accountStatus}
            holdings={holdings}
            transactions={childTransactions}
            levelRewardAmount={familyData.levelRewardAmount ?? 0}
            onCompleteMilestoneLevel={(level) => {
              const res = portfolioEngine.completeMilestoneLevel(currentChild.id, level);
              if (res.completed) {
                trackEvent('complete_milestone_level', {
                  level,
                  rewardCredited: res.rewardCredited,
                });
              }
            }}
            onSelectStock={(ticker) => setSelectedStockTicker(ticker)}
            onOpenHistory={() => setIsHistoryModalOpen(true)}
            showTourBanner={!currentChild.hasCompletedTour}
            onStartTour={handleStartTour}
            onDismissTour={handleDismissTour}
          />
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center max-w-lg mx-auto mt-10 shadow-xs space-y-4">
            <h2 className="text-xl font-black text-slate-900">
              {syncError
                ? 'Could Not Load Portfolio'
                : isParentUser
                  ? 'No Child Profiles Yet'
                  : 'Loading Portfolio...'}
            </h2>
            <p className="text-sm text-slate-500">
              {syncError
                ? syncError
                : isParentUser
                  ? 'Open the Parent Portal to add your first child and link their Gmail account.'
                  : 'Connecting to your family portfolio in Firebase...'}
            </p>
            {syncError && currentUser?.email && (
              <button
                onClick={() => {
                  setSyncError(null);
                  void firestoreSyncService.initForUser(currentUser.email!).then((res) => {
                    setIsParentUser(res.isParent);
                    portfolioEngine.setParentAuthorized(res.isParent);
                    setSyncError(res.error || null);
                    if (res.childProfile) {
                      setCurrentChildId(res.childProfile.id);
                    }
                  });
                }}
                className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md transition-colors"
              >
                Retry Connection
              </button>
            )}
            {isParentUser && !syncError && (
              <button
                onClick={() => setIsParentPortalOpen(true)}
                className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md transition-colors"
              >
                Open Parent Portal
              </button>
            )}
          </div>
        )}
      </main>

      {/* MODAL 1: Simplified Buy/Sell Modal */}
      {selectedStockTicker && currentChild && (
        <StockDetailModal
          ticker={selectedStockTicker}
          child={currentChild}
          holdings={holdings}
          currentLevel={(() => {
            const done = new Set(currentChild.completedMilestoneLevels ?? []);
            for (let lvl = 1; lvl <= 5; lvl++) {
              if (!done.has(lvl)) return lvl;
            }
            return 5;
          })()}
          onClose={() => setSelectedStockTicker(null)}
          onTradeComplete={(trade) => {
            setFamilyData(portfolioEngine.getFamilyData());
            if (trade) {
              setCompletedTrade(trade);
              trackEvent(trade.action === 'buy' ? 'buy_stock' : 'sell_stock', {
                stock: trade.stockName,
                amount: Math.round(trade.amount * 100) / 100,
              });
            }
          }}
        />
      )}

      {/* POST-TRADE CELEBRATION & MARKET LESSON MODAL */}
      {completedTrade && (
        <PostTradeCelebrationModal
          trade={completedTrade}
          onClose={() => setCompletedTrade(null)}
        />
      )}

      {/* MODAL 2: Full Transaction History Ledger */}
      {isHistoryModalOpen && (
        <TransactionHistoryModal
          child={currentChild || undefined}
          onClose={() => setIsHistoryModalOpen(false)}
        />
      )}

      {/* MODAL 3: Parent Portal (Direct Access) */}
      {isParentPortalOpen && (
        <ParentPortal
          familyData={familyData}
          onClose={() => setIsParentPortalOpen(false)}
          onDataUpdated={() => {
            setFamilyData(portfolioEngine.getFamilyData());
          }}
        />
      )}

      {/* MODAL 4: Google SSO Account Switcher / Connection Modal */}
      {isSignInModalOpen && (
        <GoogleSignInGate
          currentUser={currentUser}
          onSignedIn={() => {
            setIsAuthenticated(true);
            setCurrentUser(firebaseAuthService.getUser());
            setIsSignInModalOpen(false);
            setFamilyData(portfolioEngine.getFamilyData());
          }}
          onClose={() => setIsSignInModalOpen(false)}
        />
      )}

      {/* MODAL 5: Kid Explanation Hub (Tour / Stories / Market Guide) */}
      {isHowItWorksOpen && (
        <KidExplainerModal
          onClose={() => setIsHowItWorksOpen(false)}
          onStartLiveTour={() => {
            setIsHowItWorksOpen(false);
            setIsLiveTourActive(true);
          }}
        />
      )}

      {/* OVERLAY: In-Page Live Spotlight Tour */}
      {isLiveTourActive && (
        <KidLiveTour
          onClose={() => {
            setIsLiveTourActive(false);
            markTourDoneForCurrentChild();
          }}
          onComplete={() => {
            markTourDoneForCurrentChild();
          }}
        />
      )}
    </div>
  );
};
