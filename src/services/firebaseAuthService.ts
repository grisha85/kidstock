import {
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../config/firebase';

export interface AuthSessionUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  isParent: boolean;
  linkedChildId?: string;
  isDemo?: boolean;
}

type AuthCallback = (user: AuthSessionUser | null) => void;

class FirebaseAuthService {
  private currentUser: AuthSessionUser | null = null;
  private subscribers: Set<AuthCallback> = new Set();
  private initialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;

    if (isFirebaseConfigured() && auth) {
      onAuthStateChanged(auth, (fbUser: FirebaseUser | null) => {
        if (fbUser && fbUser.email) {
          const updatedUser: AuthSessionUser = {
            uid: fbUser.uid,
            email: fbUser.email.toLowerCase(),
            displayName: fbUser.displayName || fbUser.email.split('@')[0],
            photoURL: fbUser.photoURL || undefined,
            isParent: false, // resolved dynamically against active familyData
            isDemo: false,
          };
          this.currentUser = updatedUser;
        } else if (!this.currentUser?.isDemo) {
          this.currentUser = null;
        }
        this.notify();
      });
    }
  }

  public subscribe(cb: AuthCallback): () => void {
    this.subscribers.add(cb);
    cb(this.currentUser);
    return () => this.subscribers.delete(cb);
  }

  private notify() {
    this.subscribers.forEach((cb) => cb(this.currentUser));
  }

  public getUser(): AuthSessionUser | null {
    return this.currentUser;
  }

  public isAuthenticated(): boolean {
    return Boolean(this.currentUser);
  }

  public async signInWithGoogle(): Promise<{ success: boolean; error?: string }> {
    if (!isFirebaseConfigured() || !auth || !googleProvider) {
      // Offline / Demo mode Google login simulation
      return this.enterAsDemoParent();
    }

    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user && res.user.email) {
        this.currentUser = {
          uid: res.user.uid,
          email: res.user.email.toLowerCase(),
          displayName: res.user.displayName || res.user.email.split('@')[0],
          photoURL: res.user.photoURL || undefined,
          isParent: false,
          isDemo: false,
        };
        this.notify();
        return { success: true };
      }
      return { success: false, error: 'No email returned from Google' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Google sign-in failed' };
    }
  }

  public enterAsDemoParent(email = 'parent@example.com'): { success: boolean } {
    this.currentUser = {
      uid: 'demo_parent_uid',
      email: email.toLowerCase(),
      displayName: 'Parent Broker (Demo)',
      isParent: true,
      isDemo: true,
    };
    this.notify();
    return { success: true };
  }

  public enterAsDemoChild(childName: string, email = 'child@example.com'): { success: boolean } {
    this.currentUser = {
      uid: 'demo_child_uid',
      email: email.toLowerCase(),
      displayName: childName,
      isParent: false,
      isDemo: true,
    };
    this.notify();
    return { success: true };
  }

  public async signOut(): Promise<void> {
    if (isFirebaseConfigured() && auth) {
      try {
        await fbSignOut(auth);
      } catch (e) {
        console.warn('Error signing out of Firebase:', e);
      }
    }
    this.currentUser = null;
    this.notify();
  }
}

export const firebaseAuthService = new FirebaseAuthService();
