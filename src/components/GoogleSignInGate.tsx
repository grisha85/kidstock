import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { firebaseAuthService, AuthSessionUser } from '../services/firebaseAuthService';
import { firestoreSyncService } from '../services/firestoreSyncService';
import { soundService } from '../services/soundService';
import { isFirebaseConfigured } from '../config/firebase';
import { ShieldCheck, LogOut, CheckCircle2 } from 'lucide-react';

interface GoogleSignInGateProps {
  onSignedIn: () => void;
  onClose?: () => void;
  currentUser?: AuthSessionUser | null;
}

export const GoogleSignInGate: React.FC<GoogleSignInGateProps> = ({
  onSignedIn,
  currentUser,
}) => {
  const { language, setLanguage } = useLanguage();
  const isHe = language === 'he';

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const logoSrc = `${import.meta.env.BASE_URL}favicon.png`;

  const handleGoogleSignIn = async () => {
    soundService.playClick();
    setIsLoading(true);
    setErrorMsg(null);

    const res = await firebaseAuthService.signInWithGoogle();
    if (res.success) {
      const user = firebaseAuthService.getUser();
      if (user?.email) {
        await firestoreSyncService.initForUser(user.email);
      }
      soundService.playSuccess();
      onSignedIn();
    } else {
      soundService.playError();
      setErrorMsg(res.error || (isHe ? 'ההתחברות נכשלה' : 'Sign-in failed'));
    }
    setIsLoading(false);
  };

  const handleDemoSignIn = (role: 'parent' | 'child') => {
    soundService.playClick();
    if (role === 'parent') {
      firebaseAuthService.enterAsDemoParent('parent@example.com');
    } else {
      firebaseAuthService.enterAsDemoChild('Leo', 'leo@example.com');
    }
    soundService.playSuccess();
    onSignedIn();
  };

  const handleSignOut = async () => {
    soundService.playClick();
    await firebaseAuthService.signOut();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Language switch */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-extrabold text-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>{isFirebaseConfigured() ? 'Firebase Cloud' : (isHe ? 'מצב הדגמה מקומי' : 'Local Demo Sandbox')}</span>
          </div>

          <button
            onClick={() => setLanguage(language === 'en' ? 'he' : 'en')}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
          >
            {language === 'en' ? 'עברית' : 'English'}
          </button>
        </div>

        {/* Logo & Headline */}
        <div className="text-center space-y-2 mb-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center p-2 shadow-xs">
            <img src={logoSrc} alt="KidStock" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">
            KidStock
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            {isHe
              ? 'מסחר חינוכי במניות לילדים עם ההורים כברוקר'
              : 'Educational Stock Market for Kids with Parents as Broker'}
          </p>
        </div>

        {/* Error message if any */}
        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Already Signed In state */}
        {currentUser ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold block opacity-75">
                  {isHe ? 'מחובר כעת:' : 'Currently signed in:'}
                </span>
                <span className="font-extrabold text-sm block">
                  {currentUser.email}
                </span>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>

            <button
              onClick={onSignedIn}
              className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md transition-all hover:scale-[1.01]"
            >
              {isHe ? 'המשך ללוח המניות' : 'Continue to Dashboard'}
            </button>

            <button
              onClick={handleSignOut}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-rose-600 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isHe ? 'התנתק מחשבון זה' : 'Sign Out'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Primary Google Login Button */}
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-500 hover:bg-slate-50 text-slate-800 font-extrabold text-sm flex items-center justify-center gap-3 shadow-xs transition-all hover:scale-[1.01] disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{isHe ? 'התחברות באמצעות Google' : 'Sign in with Google'}</span>
            </button>

            {/* Role explanation */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed space-y-1">
              <span className="font-extrabold text-slate-800 block">
                {isHe ? 'כיצד פועלת ההתחברות ללא קודי PIN?' : 'How authentication works without PINs:'}
              </span>
              <p>
                {isHe
                  ? '• הורה: מתחבר עם חשבון Google שלו ומקבל שליטה מלאה כברוקר משפחתי.'
                  : '• Parent: Signs in with their Google account to act as Family Broker.'}
              </p>
              <p>
                {isHe
                  ? '• ילדים: מתחברים עם חשבון Google שההורה הגדיר, ונכנסים ישירות לתיק האישי שלהם בלבד.'
                  : '• Kids: Sign in with the Google email registered by their parent to access only their portfolio.'}
              </p>
            </div>

            {/* Quick Demo Access Buttons */}
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              <button
                onClick={() => handleDemoSignIn('parent')}
                className="flex-1 py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
              >
                {isHe ? 'כניסת הורה (דמו)' : 'Parent Demo'}
              </button>
              <button
                onClick={() => handleDemoSignIn('child')}
                className="flex-1 py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
              >
                {isHe ? 'כניסת ילד (דמו)' : 'Kid Demo'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
