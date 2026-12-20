/**
 * Firebase initialization — reads all config from environment variables.
 * Never hard-code credentials here. See .env.example for the required keys.
 *
 * Vite exposes env vars prefixed with VITE_ at build time via import.meta.env.
 */
import { initializeApp, getApps, getApp } from '@firebase/app';
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  PhoneAuthProvider,
  signInWithCredential,
  updateProfile,
  signOut,
  onAuthStateChanged,
} from '@firebase/auth';

// ── Validate that all required env vars are present ──────────────────────────
const REQUIRED_ENV_VARS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
];

export const isFirebaseConfigured = REQUIRED_ENV_VARS.every(
  (key) => import.meta.env[key] && import.meta.env[key] !== `your_${key.replace('VITE_FIREBASE_', '').toLowerCase()}_here`
);

// ── Firebase config from environment variables ────────────────────────────────
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// ── Initialize Firebase (avoid duplicate app instances during HMR) ────────────
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

export {
  auth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  PhoneAuthProvider,
  signInWithCredential,
  updateProfile,
  signOut,
  onAuthStateChanged,
};

export default app;
