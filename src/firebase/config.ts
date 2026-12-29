import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  type Auth,
} from 'firebase/auth';
import {
  enableNetwork,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';

export const FIREBASE_PROJECT_ID =
  import.meta.env.VITE_FIREBASE_PROJECT_ID || 'gen-lang-client-0944267758';
export const FIREBASE_DATABASE_ID =
  import.meta.env.VITE_FIREBASE_DATABASE_ID ||
  'ai-studio-android-tictacto-1419c7f9-0c80-4ee9-afa2-358371160bb0';

export const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDFemRisZXAo9iOnyjNO1yiMAZE-MU0C7M',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'gen-lang-client-0944267758.firebaseapp.com',
  projectId: FIREBASE_PROJECT_ID,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'gen-lang-client-0944267758.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '772974425783',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || '1:772974425783:android:5e569fbd6f0dcd857aff32',
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  return appInstance;
}

export function getFirebaseAuth(): Auth {
  if (!authInstance) {
    authInstance = getAuth(getFirebaseApp());
    setPersistence(authInstance, browserLocalPersistence).catch(() => {
      // Ignore persistence failures inside restricted sandboxes/iframes
    });
  }
  return authInstance;
}

export function getFirebaseDb(): Firestore {
  if (!dbInstance) {
    const app = getFirebaseApp();
    try {
      dbInstance = initializeFirestore(
        app,
        {
          // Auto-detect buffering proxies/iframes while keeping streaming on healthy networks
          experimentalAutoDetectLongPolling: true,
          experimentalLongPollingOptions: { timeoutSeconds: 25 },
          ignoreUndefinedProperties: true,
        },
        FIREBASE_DATABASE_ID
      );
    } catch {
      dbInstance = getFirestore(app, FIREBASE_DATABASE_ID);
    }
  }
  return dbInstance;
}

export async function reconnectFirebaseDb(): Promise<void> {
  if (!dbInstance) return;
  try {
    await enableNetwork(dbInstance);
  } catch {
    // Ignore transient errors while network is still recovering
  }
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
