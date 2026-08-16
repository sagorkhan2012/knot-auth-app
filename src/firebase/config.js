import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Real Firebase Project Credentials
export const defaultFirebaseConfig = {
  apiKey: "AIzaSyBr_rJ8jB2KYJt0yR_JhYxu2kE2wWD7Dg4",
  authDomain: "knot-exam-project.firebaseapp.com",
  projectId: "knot-exam-project",
  storageBucket: "knot-exam-project.firebasestorage.app",
  messagingSenderId: "139670282627",
  appId: "1:139670282627:web:ed5e894b5b0b97b8c316b6"
};

export const getFirebaseConfig = () => {
  try {
    const saved = localStorage.getItem('knot_firebase_custom_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.apiKey && parsed.projectId) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error loading custom config:', err);
  }

  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || defaultFirebaseConfig.apiKey,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || defaultFirebaseConfig.authDomain,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || defaultFirebaseConfig.projectId,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || defaultFirebaseConfig.storageBucket,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || defaultFirebaseConfig.messagingSenderId,
    appId: import.meta.env.VITE_FIREBASE_APP_ID || defaultFirebaseConfig.appId
  };
};

export const hasValidConfig = () => true;

const firebaseConfig = getFirebaseConfig();

let app;
let auth;
let googleProvider;

try {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
} catch (error) {
  console.error('Firebase initialization error:', error);
}

export { app, auth, googleProvider };
