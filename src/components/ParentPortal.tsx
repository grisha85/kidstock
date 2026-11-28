import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { FamilyData } from '../types';
import { portfolioEngine } from '../services/portfolioEngine';
import { firestoreSyncService } from '../services/firestoreSyncService';
import { googleDriveFolderService } from '../services/googleDriveFolderService';
import { soundService } from '../services/soundService';
import { formatCurrency, getActiveCurrencySymbol } from '../utils/formatters';
import {
  Unlock,
  PlusCircle,
  MinusCircle,
  UserPlus,
  Users,
  History,
  FileSpreadsheet,
  Settings,
  Download,
  Upload,
  CheckCircle,
  FolderCheck,
  ExternalLink,
  ShieldCheck,
  LogOut,
  FolderLock,
  AlertCircle,
  Wallet,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { StockLogo } from './StockLogo';
import { DirectoryApprovalModal } from './DirectoryApprovalModal';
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

  const [activeTab, setActiveTab] = useState<'vault' | 'kids' | 'ledger' | 'sync' | 'settings'>(
    'vault'
  );

  // Vault form state (defaults to currently active child in Header/Dashboard)
  const [selectedChildId, setSelectedChildId] = useState<string>(
    initialChildId || familyData.profiles[0]?.id || ''
  );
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

  // Google Drive Automated Directory Sync State
  const [driveConnection, setDriveConnection] = useState(
    googleDriveFolderService.getConnectionInfo()
  );
  const [clientIdInput, setClientIdInput] = useState(googleDriveFolderService.getClientId());
  const [showConfigClientId, setShowConfigClientId] = useState(false);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [driveSyncMsg, setDriveSyncMsg] = useState<string | null>(null);
  const [isDriveSyncing, setIsDriveSyncing] = useState(false);

  const showBanner = (text: string, type: 'success' | 'error' = 'success') => {
    setVaultFeedback({ type, text });
    window.setTimeout(() => setVaultFeedback(null), 4000);
  };

  const handleConnectGoogleDrive = async () => {
    if (!googleDriveFolderService.hasDirectoryApproval()) {
      setIsApprovalModalOpen(true);
      return;
    }

    setIsDriveSyncing(true);
    setDriveSyncMsg(
      isHe
        ? 'מתחבר ל-Google Drive ומאתחל תיקייה פרטית...'
        : 'Connecting to Google Drive & initializing folder...'
    );
    const res = await googleDriveFolderService.requestOneClickAuth(
      clientIdInput.trim() || undefined
    );
    if (res.success) {
      soundService.playTradeSuccess();
      setDriveSyncMsg(res.message);
      setDriveConnection(googleDriveFolderService.getConnectionInfo());
      onDataUpdated();
    } else {
      setDriveSyncMsg(res.message);
      setDriveConnection(googleDriveFolderService.getConnectionInfo());
    }
    setIsDriveSyncing(false);
  };

  const handleManualPush = async () => {
    setIsDriveSyncing(true);
    setDriveSyncMsg(isHe ? 'מסנכרן נתונים ל-Google Drive...' : 'Pushing portfolio to Drive...');
    const res = await googleDriveFolderService.pushToDrive();
    setDriveSyncMsg(res.message);
    setDriveConnection(googleDriveFolderService.getConnectionInfo());
    if (res.success) {
      soundService.playTradeSuccess();
    }
    setIsDriveSyncing(false);
  };

  const handleManualPull = async () => {
    setIsDriveSyncing(true);
    setDriveSyncMsg(isHe ? 'מושך נתונים עדכניים מ-Drive...' : 'Pulling latest data from Drive...');
    const res = await googleDriveFolderService.pullFromDrive();
    setDriveSyncMsg(res.message);
    setDriveConnection(googleDriveFolderService.getConnectionInfo());
    if (res.success) {
      soundService.playTradeSuccess();
      onDataUpdated();
    }
    setIsDriveSyncing(false);
  };

  const handleDriveDisconnect = () => {
    soundService.playClick();
    googleDriveFolderService.disconnect();
    setDriveConnection(googleDriveFolderService.getConnectionInfo());
    setDriveSyncMsg(isHe ? 'החיבור ל-Google Drive נותק.' : 'Disconnected Google Drive.');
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

  const safeFolderUrl = googleDriveFolderService.getFolderUrl();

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
            <div className="space-y-4">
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
                              {isCredit ? '+' : ''}${tx.totalAmount.toFixed(2)}
                            </span>
                          </td>
                          <td className="p-3 text-right font-bold text-slate-800">
                            ${tx.postBalance.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: AUTOMATIC GOOGLE DRIVE & PER-KID SHEETS SYNC */}
          {activeTab === 'sync' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-xs shrink-0">
                    <FolderLock className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-base">
                      {isHe
                        ? 'סנכרון אוטומטי עם Google Drive וגיליונות אישיים לכל ילד'
                        : 'Google Drive & Per-Child Spreadsheets Sync'}
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {isHe
                        ? 'משתמש בהרשאת drive.file המבודדת אך ורק לתיקייה הפרטית שלכם ב-Drive, ללא גישה לשום קובץ אחר.'
                        : 'Uses the isolated Google OAuth drive.file scope so KidStock can only access the dedicated folder it creates.'}
                    </p>
                  </div>
                </div>

                {driveConnection.isConnected ? (
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-xs font-black text-slate-800">
                          {isHe ? 'מחובר ומסונכרן עם Google Drive' : 'Google Drive OAuth Active'}
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-600 bg-slate-50 px-2.5 py-0.5 rounded-lg border border-slate-200">
                        {driveConnection.userEmail || 'Google Account'}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        <FolderLock className="w-4 h-4 text-blue-600 shrink-0" />
                        <div>
                          <strong className="text-slate-800">
                            {isHe ? 'תיקייה מורשית:' : 'Approved Folder:'}
                          </strong>{' '}
                          <span className="font-mono text-blue-600 font-bold">
                            Google Drive / {driveConnection.folderName}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {safeFolderUrl && safeFolderUrl.startsWith('https://') && (
                          <a
                            href={safeFolderUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>{isHe ? 'פתח תיקייה' : 'Open Folder'}</span>
                          </a>
                        )}
                        <button
                          onClick={() => setIsApprovalModalOpen(true)}
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 underline"
                        >
                          {isHe ? 'הרשאות' : 'Permissions'}
                        </button>
                      </div>
                    </div>

                    {/* Per-Kid Google Spreadsheets List */}
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                        <span>
                          {isHe
                            ? 'גיליונות Google אישיים לכל ילד/ה:'
                            : 'Individual Google Spreadsheets per Child:'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2">
                        {familyData.profiles.map((p) => {
                          const sheetInfo = googleDriveFolderService.getKidSheetInfo(p.id);
                          const validSheetUrl =
                            sheetInfo?.spreadsheetUrl &&
                            sheetInfo.spreadsheetUrl.startsWith('https://')
                              ? sheetInfo.spreadsheetUrl
                              : null;

                          return (
                            <div
                              key={p.id}
                              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-lg">{p.avatar}</span>
                                <div className="truncate">
                                  <div className="font-bold text-slate-900 truncate">
                                    {p.name} - KidStock Portfolio
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    Overview, Holdings & Ledger
                                  </div>
                                </div>
                              </div>
                              {validSheetUrl ? (
                                <a
                                  href={validSheetUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px] border border-emerald-200 flex items-center gap-1 transition-colors shrink-0"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>{isHe ? 'פתח גיליון' : 'Open Sheet'}</span>
                                </a>
                              ) : (
                                <span className="text-[11px] text-slate-400 font-medium">
                                  {isHe ? 'יסונכרן בשמירה' : 'Syncs on push'}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Manual Sync Controls & Disconnect */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isDriveSyncing}
                          onClick={() => void handleManualPush()}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors disabled:opacity-50"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${isDriveSyncing ? 'animate-spin' : ''}`}
                          />
                          <span>{isHe ? 'סנכרן עכשיו' : 'Sync All Now'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isDriveSyncing}
                          onClick={() => void handleManualPull()}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-200 transition-colors disabled:opacity-50"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isHe ? 'משוך מהענן' : 'Pull Latest'}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleDriveDisconnect}
                        className="py-1.5 px-3 rounded-xl bg-white hover:bg-rose-50 text-rose-700 font-bold border border-rose-200 transition-colors flex items-center gap-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{isHe ? 'התנתק' : 'Disconnect'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {driveConnection.userEmail && (
                      <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                        {isHe
                          ? `חשבון שמור (${driveConnection.userEmail}). לחץ למטה כדי לחדש את חיבור ה-OAuth לסנכרון הגיליונות.`
                          : `Saved account (${driveConnection.userEmail}). Click below to renew your active OAuth session for Drive & Sheets sync.`}
                      </div>
                    )}

                    <button
                      onClick={() => void handleConnectGoogleDrive()}
                      disabled={isDriveSyncing}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2.5 hover:scale-[1.01]"
                    >
                      <FolderCheck className="w-5 h-5 text-amber-300" />
                      <span>
                        {isDriveSyncing
                          ? isHe
                            ? 'מתחבר ל-Google Drive...'
                            : 'Connecting to Google Drive...'
                          : isHe
                            ? 'התחבר עם Google OAuth וסנכרן גיליונות'
                            : 'Connect Google Account & Sync Spreadsheets'}
                      </span>
                    </button>

                    <div className="flex items-start gap-2 p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-950 font-medium">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <p>
                        <strong>
                          {isHe ? 'הגנת פרטיות קפדנית:' : 'Strict Privacy Scope:'}
                        </strong>{' '}
                        {isHe
                          ? 'האפליקציה משתמשת בהרשאת drive.file המגבילה גישה אך ורק לתיקיית KidStock שיצרה ולאסימון זמני בלבד (sessionStorage).'
                          : 'KidStock requests only the isolated "drive.file" scope and stores OAuth tokens strictly in ephemeral sessionStorage.'}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => setShowConfigClientId(!showConfigClientId)}
                        className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>
                          {isHe
                            ? 'הגדרת Google OAuth Client ID'
                            : 'Google OAuth Client ID Configuration'}
                        </span>
                      </button>

                      {showConfigClientId && (
                        <div className="mt-2.5 p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2">
                          <label className="text-xs font-bold text-slate-700 block">
                            Google OAuth 2.0 Web Client ID:
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="123456789-abcdef.apps.googleusercontent.com"
                              value={clientIdInput}
                              onChange={(e) => setClientIdInput(e.target.value)}
                              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 focus:outline-hidden focus:border-blue-500"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                googleDriveFolderService.setClientId(clientIdInput);
                                soundService.playTradeSuccess();
                                setDriveSyncMsg('Client ID saved.');
                              }}
                              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-colors shrink-0"
                            >
                              Save
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Create a Web Application OAuth Client ID in{' '}
                            <a
                              href="https://console.cloud.google.com/apis/credentials"
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 underline font-bold"
                            >
                              Google Cloud Console
                            </a>
                            .
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {driveSyncMsg && (
                  <p className="text-xs font-bold text-slate-700 p-2.5 rounded-xl bg-slate-100 border border-slate-200">
                    {driveSyncMsg}
                  </p>
                )}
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
                          localStorage.setItem('kidstock_currency_symbol', c.symbol);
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

      <DirectoryApprovalModal
        isOpen={isApprovalModalOpen}
        onClose={() => setIsApprovalModalOpen(false)}
        onApproved={() => {
          setIsApprovalModalOpen(false);
          void handleConnectGoogleDrive();
        }}
      />
    </div>
  );
};
