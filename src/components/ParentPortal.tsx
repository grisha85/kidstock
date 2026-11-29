import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { FamilyData } from '../types';
import { portfolioEngine } from '../services/portfolioEngine';
import { firestoreSyncService } from '../services/firestoreSyncService';
import { marketService } from '../services/marketService';
import { soundService } from '../services/soundService';
import { formatCurrency, getActiveCurrencySymbol } from '../utils/formatters';
import {
  Unlock,
  PlusCircle,
  MinusCircle,
  UserPlus,
  Users,
  History,
  Settings,
  Download,
  Upload,
  CheckCircle,
  AlertCircle,
  Wallet,
  Trash2,
} from 'lucide-react';
import { StockLogo } from './StockLogo';
import { UserAvatar } from './UserAvatar';

interface ParentPortalProps {
  familyData: FamilyData;
  initialChildId?: string;
  onClose: () => void;
  onDataUpdated: () => void;
}

export const ParentPortal: React.FC<ParentPortalProps> = ({
  familyData,
  initialChildId,
  onClose,
  onDataUpdated,
}) => {
  const { t, language } = useLanguage();
  const isHe = language === 'he';

  const [activeTab, setActiveTab] = useState<'vault' | 'kids' | 'ledger' | 'settings'>(
    'vault'
  );

  // Vault form state (defaults to currently active child in Header/Dashboard)
  const [selectedChildId, setSelectedChildId] = useState<string>(
    initialChildId || familyData.profiles[0]?.id || ''
  );

  useEffect(() => {
    if (familyData.profiles.length > 0 && !familyData.profiles.some((p) => p.id === selectedChildId)) {
      setSelectedChildId(familyData.profiles[0].id);
    } else if (familyData.profiles.length === 0 && selectedChildId !== '') {
      setSelectedChildId('');
    }
  }, [familyData.profiles, selectedChildId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (activeTab === 'ledger') {
      const tickers = familyData.buyLots
        .filter((l) => l.remainingShares > 0)
        .map((l) => l.ticker);
      if (tickers.length > 0) {
        void marketService.refreshTickers(tickers);
      }
    }
  }, [activeTab, familyData.buyLots]);
  const [vaultAction, setVaultAction] = useState<'deposit' | 'withdraw'>('deposit');
  const [vaultAmount, setVaultAmount] = useState<string>('20.00');
  const [vaultNote, setVaultNote] = useState<string>('Allowance from Parent');

  // Monthly Auto-Deposit state per selected child
  const existingRecurring = familyData.recurringDeposits?.[selectedChildId];
  const [recurringEnabled, setRecurringEnabled] = useState<boolean>(
    Boolean(existingRecurring?.enabled)
  );
  const [recurringAmount, setRecurringAmount] = useState<string>(
    existingRecurring?.amount ? existingRecurring.amount.toFixed(2) : '20.00'
  );
  const [recurringDay, setRecurringDay] = useState<number>(
    existingRecurring?.dayOfMonth || 1
  );

  useEffect(() => {
    const cfg = familyData.recurringDeposits?.[selectedChildId];
    setRecurringEnabled(Boolean(cfg?.enabled));
    setRecurringAmount(cfg?.amount ? cfg.amount.toFixed(2) : '20.00');
    setRecurringDay(cfg?.dayOfMonth || 1);
  }, [selectedChildId, familyData.recurringDeposits]);
  const [vaultFeedback, setVaultFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Add child form state
  const [showAddKidModal, setShowAddKidModal] = useState(false);
  const [newKidName, setNewKidName] = useState('');
  const [newKidEmail, setNewKidEmail] = useState('');
  const [newKidCash, setNewKidCash] = useState('20.00');

  // Backup restore input ref
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showBanner = (text: string, type: 'success' | 'error' = 'success') => {
    setVaultFeedback({ type, text });
    window.setTimeout(() => setVaultFeedback(null), 4000);
  };

  const selectedChild = familyData.profiles.find((p) => p.id === selectedChildId);

  const handleVaultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(vaultAmount);
    if (isNaN(amt) || amt <= 0 || !selectedChildId) return;

    if (vaultAction === 'deposit') {
      portfolioEngine.depositCash(selectedChildId, amt, vaultNote);
      soundService.playCashRegister();
      showBanner(`Deposited ${formatCurrency(amt)} for ${selectedChild?.name || 'child'}.`);
      onDataUpdated();
    } else {
      if (selectedChild && amt > selectedChild.cashBalance) {
        showBanner("Withdrawal exceeds child's available cash balance.", 'error');
        return;
      }
      const ok = portfolioEngine.withdrawCash(selectedChildId, amt, vaultNote);
      if (ok) {
        soundService.playCashRegister();
        showBanner(
          `Withdrew ${formatCurrency(amt)} from ${selectedChild?.name || 'child'}'s cash vault.`
        );
        onDataUpdated();
      }
    }
  };

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = newKidEmail.trim().toLowerCase();
    if (!newKidName.trim() || !trimmedEmail) {
      showBanner(
        isHe
          ? 'חובה להזין שם וכתובת Gmail עבור הילד/ה.'
          : 'Child name and Gmail address are required.',
        'error'
      );
      return;
    }

    const initialCash = parseFloat(newKidCash) || 0;
    const created = portfolioEngine.addChild(
      newKidName.trim(),
      'identicon',
      '#3B82F6',
      trimmedEmail,
      initialCash
    );

    soundService.playTradeSuccess();
    setShowAddKidModal(false);
    setNewKidName('');
    setNewKidEmail('');
    setNewKidCash('20.00');
    showBanner(
      isHe
        ? `הפרופיל של ${created.name} נוצר בהצלחה.`
        : `Added profile for ${created.name}.`
    );
    onDataUpdated();
  };

  const handleDownloadBackup = () => {
    soundService.playClick();
    const json = portfolioEngine.exportFamilyJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kidstock_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRestoreBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const content = await file.text();
      const ok = portfolioEngine.importFamilyJson(content);
      if (ok) {
        soundService.playTradeSuccess();
        onDataUpdated();
        showBanner(
          isHe
            ? 'גיבוי המשפחה שוחזר בהצלחה!'
            : 'Family portfolio backup restored successfully.'
        );
      } else {
        showBanner(
          isHe
            ? 'קובץ הגיבוי אינו תקין או פגום.'
            : 'Invalid backup file: failed schema integrity check.',
          'error'
        );
      }
    } catch {
      showBanner(
        isHe ? 'קריאת קובץ הגיבוי נכשלה.' : 'Failed to read backup JSON file.',
        'error'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 relative my-auto animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-900 text-white rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-xs">
              <Unlock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-white">{t.parent.title}</h3>
              <p className="text-xs text-slate-400">{t.parent.subtitle}</p>
            </div>
          </div>

          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
          >
            {t.nav.exitParent}
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2 bg-slate-100 border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('vault')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'vault'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>{t.parent.tabVault}</span>
          </button>

          <button
            onClick={() => setActiveTab('kids')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'kids'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{isHe ? 'ניהול חשבונות' : 'Manage Accounts'}</span>
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'ledger'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <History className="w-4 h-4" />
            <span>{t.parent.tabLedger}</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'settings'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>{t.parent.tabSettings}</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="overflow-y-auto flex-1 p-6">
          {vaultFeedback && (
            <div
              className={`mb-6 p-4 rounded-2xl text-sm font-bold flex items-center gap-2 animate-in fade-in border ${
                vaultFeedback.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {vaultFeedback.type === 'error' ? (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              ) : (
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              )}
              <span>{vaultFeedback.text}</span>
            </div>
          )}

          {/* TAB 1: CASH VAULT */}
          {activeTab === 'vault' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="font-bold text-sm text-slate-700">{t.parent.selectChild}</span>
                <select
                  value={selectedChildId}
                  onChange={(e) => setSelectedChildId(e.target.value)}
                  className="bg-white border border-slate-300 rounded-xl px-4 py-2 text-sm font-bold text-slate-800 shadow-xs focus:outline-hidden focus:border-amber-500"
                >
                  {familyData.profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({isHe ? 'מזומן:' : 'Cash:'} {formatCurrency(p.cashBalance)})
                    </option>
                  ))}
                </select>
              </div>

              {selectedChild && (
                <div
                  className={`rounded-3xl p-6 border shadow-xs transition-colors ${
                    vaultAction === 'deposit'
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : 'bg-amber-50/60 border-amber-200'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2 font-extrabold text-base mb-1 ${
                      vaultAction === 'deposit' ? 'text-emerald-800' : 'text-amber-800'
                    }`}
                  >
                    {vaultAction === 'deposit' ? (
                      <PlusCircle className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <MinusCircle className="w-5 h-5 text-amber-600" />
                    )}
                    <span>
                      {vaultAction === 'deposit' ? t.parent.depositCash : t.parent.withdrawCash}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mb-4">
                    {vaultAction === 'deposit' ? t.parent.depositDesc : t.parent.withdrawDesc}
                  </p>

                  <form onSubmit={handleVaultSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">
                          {isHe ? 'סוג פעולה:' : 'Action:'}
                        </label>
                        <select
                          value={vaultAction}
                          onChange={(e) => {
                            const next = e.target.value as 'deposit' | 'withdraw';
                            setVaultAction(next);
                            if (next === 'deposit' && vaultNote === 'Physical cash out for store') {
                              setVaultNote('Allowance from Parent');
                            } else if (next === 'withdraw' && vaultNote === 'Allowance from Parent') {
                              setVaultNote('Physical cash out for store');
                            }
                          }}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-hidden"
                        >
                          <option value="deposit">
                            {isHe ? 'הפקדת מזומן (+)' : 'Deposit Cash (+)'}
                          </option>
                          <option value="withdraw">
                            {isHe ? 'משיכת מזומן (-)' : 'Withdraw Cash (-)'}
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">
                          {isHe
                            ? `סכום (${getActiveCurrencySymbol()}):`
                            : `Amount (${getActiveCurrencySymbol()}):`}
                          {vaultAction === 'withdraw' && (
                            <span className="ml-1 text-amber-700">
                              (Max: {formatCurrency(selectedChild.cashBalance)})
                            </span>
                          )}
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          max={vaultAction === 'withdraw' ? selectedChild.cashBalance : undefined}
                          value={vaultAmount}
                          onChange={(e) => setVaultAmount(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-hidden"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">
                          {t.parent.noteLabel}
                        </label>
                        <input
                          type="text"
                          value={vaultNote}
                          onChange={(e) => setVaultNote(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className={`w-full py-3 rounded-xl text-white font-extrabold text-sm shadow-md transition-all ${
                        vaultAction === 'deposit'
                          ? 'bg-emerald-600 hover:bg-emerald-700'
                          : 'bg-amber-600 hover:bg-amber-700'
                      }`}
                    >
                      {vaultAction === 'deposit'
                        ? `${t.parent.depositBtn} (+${formatCurrency(parseFloat(vaultAmount || '0'))})`
                        : `${t.parent.withdrawBtn} (-${formatCurrency(parseFloat(vaultAmount || '0'))})`}
                    </button>
                  </form>
                </div>
              )}

              {/* Monthly Auto-Deposit Card for Selected Child */}
              {selectedChild && (
                <div className="p-6 rounded-3xl bg-blue-50/70 border border-blue-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-extrabold text-blue-900 text-base">
                        {isHe ? 'הפקדה חודשית אוטומטית (דמי כיס קבועים)' : 'Monthly Auto-Deposit (Recurring Allowance)'}
                      </h4>
                      <p className="text-xs text-blue-700/80">
                        {isHe
                          ? `הוסף כסף אוטומטית לחשבון של ${selectedChild.name} בכל חודש ביום שתבחר (1–28).`
                          : `Automatically credit ${selectedChild.name}'s vault every month on a chosen day (1–28).`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setRecurringEnabled(!recurringEnabled)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-colors ${
                        recurringEnabled
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-600 border-slate-300'
                      }`}
                    >
                      {recurringEnabled
                        ? isHe ? 'פעיל' : 'Enabled'
                        : isHe ? 'כבוי' : 'Off'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        {isHe ? `סכום (${getActiveCurrencySymbol()}):` : `Amount (${getActiveCurrencySymbol()}):`}
                      </label>
                      <input
                        type="number"
                        step="0.50"
                        min="0.50"
                        value={recurringAmount}
                        onChange={(e) => setRecurringAmount(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        {isHe ? 'יום בחודש (1–28):' : 'Day of Month (1–28):'}
                      </label>
                      <select
                        value={recurringDay}
                        onChange={(e) => setRecurringDay(Number(e.target.value))}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900"
                      >
                        {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                          <option key={day} value={day}>
                            {isHe ? `יום ${day}` : `Day ${day}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const amt = parseFloat(recurringAmount);
                        if (recurringEnabled && (!Number.isFinite(amt) || amt <= 0)) {
                          showBanner(
                            isHe ? 'נא להזין סכום תקין גדול מ-0.' : 'Please enter a valid amount > 0.',
                            'error'
                          );
                          return;
                        }
                        const ok = portfolioEngine.setChildRecurringDeposit(selectedChild.id, {
                          enabled: recurringEnabled,
                          amount: Number.isFinite(amt) ? amt : 0,
                          dayOfMonth: recurringDay,
                        });
                        if (ok) {
                          soundService.playTradeSuccess();
                          portfolioEngine.processRecurringDeposits();
                          showBanner(
                            recurringEnabled
                              ? isHe
                                ? `הפקדה קבועה של ${formatCurrency(amt)} נשמרה ליום ${recurringDay} בכל חודש.`
                                : `Saved auto-deposit of ${formatCurrency(amt)} on day ${recurringDay} each month.`
                              : isHe
                                ? `ההפקדה הקבועה עבור ${selectedChild.name} כובתה.`
                                : `Disabled auto-deposit for ${selectedChild.name}.`
                          );
                          onDataUpdated();
                        }
                      }}
                      className="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-sm transition-colors"
                    >
                      {isHe ? 'שמור הגדרה' : 'Save Auto-Deposit'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CHILD ACCOUNTS & PER-KID PIN SECURITY */}
          {activeTab === 'kids' && (
            <div className="space-y-6">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-lg">
                    {t.parent.kidsTitle}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {isHe
                      ? 'קשר לכל ילד את כתובת ה-Gmail האישית שלו לגישה מאובטחת לתיק ההשקעות'
                      : 'Link each child to their personal Gmail account for secure portfolio access'}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddKidModal(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{t.parent.addKidBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {familyData.profiles.map((p) => {
                  return (
                    <div
                      key={p.id}
                      className="p-5 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <UserAvatar
                            seed={p.googleEmail || p.id}
                            name={p.name}
                            size="lg"
                          />
                          <div>
                            <div className="font-extrabold text-base text-slate-900">
                              {p.name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {p.googleEmail ||
                                (isHe ? 'חולק חשבון Google משפחתי' : 'Shared Family Google Account')}
                            </div>
                            <div className="text-xs font-bold text-emerald-600 mt-1">
                              {formatCurrency(p.cashBalance)} {isHe ? 'מזומן בקופה' : 'Cash in Vault'}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const msg = isHe
                              ? `למחוק את הפרופיל של ${p.name}? כל הנתונים והעסקאות של פרופיל זה יימחקו.`
                              : `Delete ${p.name}'s profile? All holdings and history for this child will be removed.`;
                            if (!window.confirm(msg)) return;
                            soundService.playClick();
                            if (portfolioEngine.deleteChild(p.id)) {
                              void firestoreSyncService.deleteChild(p.id);
                              showBanner(
                                isHe ? `הפרופיל של ${p.name} נמחק.` : `Deleted profile for ${p.name}.`
                              );
                              onDataUpdated();
                            }
                          }}
                          title={isHe ? 'מחק פרופיל ילד' : 'Delete child profile'}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {showAddKidModal && (
                <div className="p-6 rounded-3xl bg-blue-50/70 border border-blue-200 space-y-4">
                  <h5 className="font-extrabold text-blue-900 text-base">
                    {t.parent.addKidBtn}
                  </h5>

                  <form
                    onSubmit={(e) => void handleAddChild(e)}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        {t.parent.childName}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Leo, Maya, Noah"
                        value={newKidName}
                        onChange={(e) => setNewKidName(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        {isHe ? 'אווטאר' : 'Avatar'}
                      </label>
                      <div className="flex items-center">
                        <UserAvatar
                          seed={newKidEmail || 'kidstock'}
                          name={newKidName}
                          size="lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        {t.parent.startingCash}
                      </label>
                      <input
                        type="number"
                        step="5"
                        min="0"
                        value={newKidCash}
                        onChange={(e) => setNewKidCash(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        {isHe ? 'חשבון Gmail של הילד/ה *' : "Child's Gmail Account *"}
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. child@gmail.com"
                        value={newKidEmail}
                        onChange={(e) => setNewKidEmail(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                      />
                    </div>

                    <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddKidModal(false)}
                        className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-300"
                      >
                        {isHe ? 'ביטול' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-md hover:bg-blue-700"
                      >
                        {isHe ? 'שמור והוסף ילד/ה' : 'Save & Add Child'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FAMILY MASTER LEDGER */}
          {activeTab === 'ledger' && (
            <div className="space-y-6">
              {/* Active Buy Lots Management (Reprice stale lots or Cancel & Refund) */}
              {familyData.buyLots.some((l) => l.remainingShares > 0) && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">
                      {isHe ? 'מנות קנייה פעילות (תיקון מחיר / ביטול עסקה)' : 'Active Buy Lots (Sync Price / Cancel & Refund)'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {isHe
                        ? 'סנכרן מנת קנייה למחיר השוק הנוכחי (לתיקון פערי מחיר ישנים) או בטל רכישה והחזר מזומן לילד.'
                        : 'Sync any buy lot to the live market price (fixes stale-price buys) or cancel the lot and refund cash.'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    {familyData.buyLots
                      .filter((l) => l.remainingShares > 0)
                      .map((lot) => {
                        const lotChild = familyData.profiles.find((p) => p.id === lot.childId);
                        const liveStock = marketService.getStock(lot.ticker);
                        const livePrice = liveStock?.currentPrice || 0;
                        const priceDiffers = livePrice > 0 && Math.abs(livePrice - lot.buyPrice) > 0.01;

                        return (
                          <div
                            key={lot.id}
                            className="p-3 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <StockLogo ticker={lot.ticker} name={lot.ticker} size="sm" />
                              <div>
                                <span className="font-extrabold text-slate-900">
                                  {lotChild?.name || lot.childId} · {lot.ticker}
                                </span>
                                <span className="block text-slate-500">
                                  {isHe ? 'השקעה:' : 'Invested:'} <strong>{formatCurrency(lot.totalCost)}</strong> ·{' '}
                                  {isHe ? 'נקנה ב-' : 'Buy @'} <strong>{formatCurrency(lot.buyPrice)}</strong>
                                  {livePrice > 0 && (
                                    <>
                                      {' '}· {isHe ? 'מחיר שוק:' : 'Live:'}{' '}
                                      <strong className="text-blue-700">{formatCurrency(livePrice)}</strong>
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {priceDiffers && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await marketService.fetchStockDetails(lot.ticker);
                                    const res = portfolioEngine.repriceBuyLotToLive(lot.id);
                                    if (res.success && res.updatedLot) {
                                      soundService.playSuccess();
                                      await firestoreSyncService.syncRepricedLot(res.updatedLot, res.updatedTx);
                                      onDataUpdated();
                                      showBanner(
                                        isHe
                                          ? `מחיר הקנייה של ${lot.ticker} עודכן למחיר השוק (${formatCurrency(res.updatedLot.buyPrice)})`
                                          : `Synced ${lot.ticker} buy price to live market (${formatCurrency(res.updatedLot.buyPrice)}).`
                                      );
                                    } else {
                                      showBanner(res.error || 'Failed to sync price.', 'error');
                                    }
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors"
                                >
                                  {isHe ? 'סנכרן למחיר שוק' : 'Sync to Live Price'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = portfolioEngine.cancelBuyLotAndRefund(lot.id);
                                  if (res.success && res.deletedLotId && res.updatedChild) {
                                    soundService.playClick();
                                    await firestoreSyncService.syncCancelledLot(
                                      res.deletedLotId,
                                      res.deletedTxId,
                                      res.updatedChild
                                    );
                                    onDataUpdated();
                                    showBanner(
                                      isHe
                                        ? `הרכישה של ${lot.ticker} בוטלה ו-${formatCurrency(lot.totalCost)} הוחזרו למזומן.`
                                        : `Cancelled ${lot.ticker} lot and refunded ${formatCurrency(lot.totalCost)} to cash.`
                                    );
                                  } else {
                                    showBanner(res.error || 'Failed to cancel lot.', 'error');
                                  }
                                }}
                                className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold transition-colors"
                              >
                                {isHe ? 'בטל והחזר מזומן' : 'Cancel & Refund'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-slate-900 text-base">
                  All Family Transactions ({familyData.transactions.length})
                </h4>
                <button
                  onClick={() => {
                    const csv = portfolioEngine.exportTransactionsCsv();
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `family-ledger-${new Date().toISOString().split('T')[0]}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Download Master CSV</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[11px]">
                    <tr>
                      <th className="p-3">Date</th>
                      <th className="p-3">Child</th>
                      <th className="p-3">Action</th>
                      <th className="p-3">Asset</th>
                      <th className="p-3">Details</th>
                      <th className="p-3 text-right">Amount</th>
                      <th className="p-3 text-right">Post Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {portfolioEngine.getTransactions().map((tx) => {
                      const child = familyData.profiles.find((p) => p.id === tx.childId);
                      const isCredit = tx.totalAmount >= 0;

                      return (
                        <tr key={tx.id} className="hover:bg-slate-50">
                          <td className="p-3 text-slate-500 whitespace-nowrap">
                            {new Date(tx.timestamp).toLocaleDateString()}
                          </td>
                          <td className="p-3 font-bold text-slate-900">
                            {child?.name || tx.childId}
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                              {tx.type}
                            </span>
                          </td>
                          <td className="p-3 font-bold">
                            {tx.ticker ? (
                              <div className="flex items-center gap-1.5">
                                <StockLogo ticker={tx.ticker} name={tx.ticker} size="sm" />
                                <span>{tx.ticker}</span>
                              </div>
                            ) : (
                              <span className="text-slate-500">CASH</span>
                            )}
                          </td>
                          <td className="p-3 text-slate-600 max-w-xs truncate">{tx.note}</td>
                          <td className="p-3 text-right font-extrabold">
                            <span className={isCredit ? 'text-emerald-600' : 'text-slate-900'}>
                              {isCredit ? '+' : ''}{formatCurrency(tx.totalAmount)}
                            </span>
                          </td>
                          <td className="p-3 text-right font-bold text-slate-800">
                            {formatCurrency(tx.postBalance)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: SETTINGS, PARENT PIN & BACKUP/RESTORE */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Currency Selector */}
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
                <h4 className="font-extrabold text-slate-900 text-base">
                  {isHe ? 'מטבע תצוגה ומסחר' : 'Display & Trading Currency'}
                </h4>
                <p className="text-xs text-slate-500">
                  {isHe
                    ? 'בחר את המטבע שבו יוצגו כל היתרות והעסקאות (ללא המרת שערי חליפין).'
                    : 'Choose the currency symbol used across all balances and trades (no exchange rate conversion).'}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { symbol: '$', label: '$ USD' },
                    { symbol: '₪', label: '₪ ILS' },
                    { symbol: '€', label: '€ EUR' },
                    { symbol: '£', label: '£ GBP' },
                  ].map((c) => {
                    const active = (familyData.currencySymbol || '$') === c.symbol;
                    return (
                      <button
                        key={c.symbol}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          portfolioEngine.updateFamilySettings({ currencySymbol: c.symbol });
                          void firestoreSyncService.syncFamilyCurrency(c.symbol);
                          showBanner(
                            isHe
                              ? `המטבע עודכן ל-${c.label}`
                              : `Currency updated to ${c.label}`
                          );
                          onDataUpdated();
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                          active
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Family Broker Role Overview */}
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200">
                <h4 className="font-extrabold text-slate-900 text-base mb-1">
                  {isHe ? 'פורטל הורה כברוקר משפחתי' : 'Family Broker Overview'}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  In KidStock, parents act as the broker. You hold real physical cash, credit
                  virtual cash into your children&apos;s piggy banks when they earn allowance,
                  and pay them out when they sell stocks or request a withdrawal.
                </p>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-white p-3 rounded-xl border border-slate-200">
                  <span>Active Family Profiles:</span>
                  <span className="text-blue-600 font-extrabold">
                    {familyData.profiles.length} registered
                  </span>
                </div>
              </div>

              {/* Data Backup & Restore */}
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
                <h4 className="font-extrabold text-slate-900 text-base">
                  {isHe ? 'גיבוי ושחזור נתונים (JSON)' : 'Data Backup & Restore'}
                </h4>
                <p className="text-xs text-slate-500">
                  {isHe
                    ? 'הורד קובץ גיבוי מלא של כל חשבונות המשפחה, או שחזר נתונים מקובץ גיבוי קודם.'
                    : "Download a complete JSON snapshot of all family accounts, stock lots, and ledger history, or restore from an existing backup file."}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-md transition-colors"
                  >
                    <Download className="w-4 h-4 text-emerald-400" />
                    <span>{t.parent.exportBackup}</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => void handleRestoreBackupFile(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      fileInputRef.current?.click();
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold shadow-2xs transition-colors"
                  >
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span>{isHe ? 'שחזר מקובץ גיבוי JSON' : 'Restore JSON Backup'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
